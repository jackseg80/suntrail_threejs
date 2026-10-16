"""Explicit read-only ADB adapter; import and local qualification never contact a device."""

from pathlib import Path
import hashlib
import json
import os
import re
import subprocess
import threading
import time

ROOT = Path(__file__).resolve().parent
PACKAGE = "com.suntrail.threejs.diagnostic"
NS = 1_000_000_000


def sha(raw):
    return hashlib.sha256(raw).hexdigest()


def positive(value):
    if isinstance(value, bool) or not isinstance(value, int) or not 0 < value < 2**31:
        raise ValueError("Positive bounded integer required")
    return value


class Evidence:
    """Exclusive files, flush/fsync, cumulative cap; errors permanently prevent success."""

    def __init__(self, folder):
        self.folder = Path(folder)
        self.folder.mkdir(exist_ok=False)
        self.used, self.sequence, self.failed = 0, 0, False

    def blob(self, name, raw):
        if self.failed:
            raise RuntimeError("Evidence sink already failed")
        if not re.fullmatch(r"[a-zA-Z0-9_.-]+", name) or self.used + len(raw) > 16 * 1024 * 1024:
            self.failed = True
            raise ValueError("Invalid evidence name or cumulative 16MiB limit")
        try:
            with (self.folder / name).open("xb") as stream:
                stream.write(raw)
                stream.flush()
                os.fsync(stream.fileno())
            self.used += len(raw)
            return dict(file=name, bytes=len(raw), sha256=sha(raw))
        except Exception:
            self.failed = True
            raise

    def json(self, name, data):
        try:
            return self.blob(name, (json.dumps(data, indent=2, allow_nan=False) + "\n").encode("utf-8"))
        except Exception:
            self.failed = True
            raise

    def event(self, data):
        self.sequence += 1
        if self.sequence > 1200:
            self.failed = True
            raise ValueError("Evidence event count exceeded")
        return self.json(f"event-{self.sequence:04d}.json", data)

    def publish(self, name, data):
        """Publish only after the pending file is flushed; retain it as failure evidence."""
        try:
            receipt = self.json(name + ".pending", data)
            if os.name != "nt":
                raise RuntimeError("Windows no-overwrite rename required")
            os.rename(self.folder / receipt["file"], self.folder / name)
            return dict(receipt, file=name)
        except Exception:
            self.failed = True
            raise


def command(kind, pid=None):
    fixed = {
        "boot": (["cat", "/proc/sys/kernel/random/boot_id"], 256),
        "uptime": (["cat", "/proc/uptime"], 256),
        "processes": (["ps", "-A", "-o", "PID,UID,NAME"], 1024 * 1024),
        "services": (["dumpsys", "activity", "services", PACKAGE], 1024 * 1024),
    }
    if kind in fixed:
        if pid is not None:
            raise ValueError("Unexpected PID")
        return fixed[kind]
    number = str(positive(pid))
    if kind in ("stat", "status", "cmdline"):
        return ["cat", "/proc/" + number + "/" + kind], 16384
    if kind == "meminfo":
        return ["dumpsys", "meminfo", number], 65536
    raise ValueError("Unsupported read-only operation")


class ReadOnlyTransport:
    """Direct child with bounded pipes/time. No shell, install, forward or server control."""

    def __init__(self, evidence, *, mode, serial, simulation_prefix=None, session_seconds=60):
        if mode not in ("simulation", "device") or not re.fullmatch(r"[A-Za-z0-9_.:-]{1,80}", serial):
            raise ValueError("Explicit mode and safe serial required")
        if isinstance(session_seconds, bool) or not 0 < session_seconds <= 70:
            raise ValueError("Session budget must be within 70 seconds")
        if mode == "device":
            if simulation_prefix is not None:
                raise ValueError("Simulation prefix forbidden in device mode")
            pin = json.loads((ROOT / "adb-pin.json").read_text(encoding="utf-8"))
            self.prefix = [pin["path"]]
            if sha(Path(self.prefix[0]).read_bytes()) != pin["sha256"]:
                raise ValueError("Pinned SDK ADB required")
        else:
            if not simulation_prefix or len(simulation_prefix) != 2:
                raise ValueError("Explicit interpreter + local simulator required")
            self.prefix = list(map(str, simulation_prefix))
        self.executable_hash = sha(Path(self.prefix[0]).read_bytes())
        self.simulator_hash = sha(Path(self.prefix[1]).read_bytes()) if mode == "simulation" else None
        self.mode, self.serial, self.evidence = mode, serial, evidence
        self.deadline = time.perf_counter_ns() + int(session_seconds * NS)
        self.failed, self.calls = False, 0

    def read(self, kind, pid=None, *, deadline_ns=None):
        if self.failed:
            raise RuntimeError("Transport failed; no retry")
        args, cap = command(kind, pid)
        end_by = min(self.deadline, time.perf_counter_ns() + NS, deadline_ns if deadline_ns is not None else self.deadline)
        if time.perf_counter_ns() >= end_by:
            self.failed = True
            raise TimeoutError("No time left for read")
        self.calls += 1
        label = f"command-{self.calls:04d}"
        argv = self.prefix + ["-s", self.serial, "exec-out"] + args
        intent = dict(kind=kind, pid=pid, mode=self.mode, argv=argv, deadlineHostNs=str(end_by),
                      executableSHA256=self.executable_hash, simulatorSHA256=self.simulator_hash,
                      stdoutCapBytes=cap, stderrCapBytes=8192)
        try:
            self.evidence.json(label + "-intent.json", intent)
        except Exception:
            self.failed = True
            raise
        buffers = [bytearray(), bytearray()]
        overflow, reader_errors = threading.Event(), []
        child, workers, reason = None, [], None
        started = time.perf_counter_ns()

        def pump(pipe, index, limit):
            try:
                while True:
                    chunk = pipe.read1(4096)
                    if not chunk:
                        break
                    available = limit - len(buffers[index])
                    buffers[index].extend(chunk[:max(0, available)])
                    if len(chunk) > available:
                        overflow.set()
                        break
            except Exception as error:
                reader_errors.append(repr(error))
                overflow.set()

        try:
            if sha(Path(self.prefix[0]).read_bytes()) != self.executable_hash or (
                self.mode == "simulation" and sha(Path(self.prefix[1]).read_bytes()) != self.simulator_hash
            ):
                raise ValueError("Transport executable/simulator changed")
            if time.perf_counter_ns() >= end_by:
                raise TimeoutError("Read budget consumed before process start")
            child = subprocess.Popen(argv, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE,
                                     stderr=subprocess.PIPE, shell=False,
                                     creationflags=subprocess.CREATE_NO_WINDOW if os.name == "nt" else 0)
            for index, pipe in enumerate((child.stdout, child.stderr)):
                worker = threading.Thread(target=pump, args=(pipe, index, cap if index == 0 else 8192), daemon=True)
                worker.start()
                workers.append(worker)
            while child.poll() is None:
                if overflow.is_set():
                    raise ValueError("Read output exceeded cap or pipe reader failed")
                remaining = (end_by - time.perf_counter_ns()) / NS
                if remaining <= 0:
                    raise TimeoutError("Read deadline exceeded")
                try:
                    child.wait(timeout=min(0.01, remaining))
                except subprocess.TimeoutExpired:
                    pass
            for worker in workers:
                worker.join(timeout=max(0, (end_by - time.perf_counter_ns()) / NS))
            if any(worker.is_alive() for worker in workers):
                raise TimeoutError("Read pipe deadline exceeded")
            if overflow.is_set() or reader_errors:
                raise ValueError("Read output exceeded cap or pipe reader failed")
            if time.perf_counter_ns() > end_by:
                raise TimeoutError("Read completed beyond deadline")
            if child.returncode != 0:
                raise ValueError("Read returned nonzero status")
            result = bytes(buffers[0]).decode("utf-8", errors="strict")
        except BaseException as error:
            reason = error
            self.failed = True
        finally:
            if child is not None:
                try:
                    if child.poll() is None:
                        child.kill()
                        child.wait(timeout=1)
                except Exception as error:
                    reason = BaseExceptionGroup("Read and child cleanup failed", [reason, error]) if reason else error
                    self.failed = True
                for worker in workers:
                    worker.join(timeout=1)
                if all(not worker.is_alive() for worker in workers):
                    for pipe in (child.stdout, child.stderr):
                        pipe.close()
                else:
                    reason = reason or TimeoutError("Pipe reader termination unproved")
                    self.failed = True
            ended = time.perf_counter_ns()
            try:
                stdout = self.evidence.blob(label + "-stdout.bin", bytes(buffers[0]))
                stderr = self.evidence.blob(label + "-stderr.bin", bytes(buffers[1]))
                self.evidence.json(label + "-receipt.json", dict(
                    **intent, startHostNs=str(started), endHostNs=str(ended), elapsedNs=str(ended - started),
                    returnCode=child.returncode if child is not None else None,
                    status="refused" if reason else "read", error=repr(reason) if reason else None,
                    stdout=stdout, stderr=stderr, outputComplete=reason is None,
                    directChildStopped=child is None or child.poll() is not None,
                    allPipeReadersStopped=all(not worker.is_alive() for worker in workers),
                    deviceAccessAttempted=self.mode == "device", nativeExecutionReady=False,
                ))
            except Exception as error:
                self.failed = True
                if reason:
                    raise BaseExceptionGroup("Read failed and evidence could not be preserved", [reason, error]) from error
                raise
        if reason is not None:
            raise reason
        return result


def process_table(raw):
    lines = raw.strip().splitlines()
    if not lines or lines[0].split() != ["PID", "UID", "NAME"]:
        raise ValueError("Exact numeric process table header required")
    result = {}
    for line in lines[1:]:
        match = re.fullmatch(r"\s*([0-9]+)\s+([0-9]+)\s+(\S+)\s*", line)
        if not match or int(match[1]) in result:
            raise ValueError("Ambiguous process table row")
        result[int(match[1])] = dict(uid=int(match[2]), name=match[3])
    return result


def discover(raw_ps, raw_services, app_uid):
    rows = process_table(raw_ps)
    mains = [pid for pid, row in rows.items() if row == dict(uid=app_uid, name=PACKAGE)]
    if len(mains) != 1 or app_uid % 100000 < 10000:
        raise ValueError("Unique expected Diagnostic UID/main process required")
    main = mains[0]
    owner = f"u{app_uid // 100000}a{app_uid % 100000 - 10000}"
    selected = [dict(pid=main, uid=app_uid, role="main", name=PACKAGE)]
    blocks = re.split(r"^\s*\* ServiceRecord", raw_services, flags=re.M)[1:]
    for block in blocks:
        if "org.chromium.content.app.SandboxedProcessService" not in block.splitlines()[0]:
            continue
        if PACKAGE + "/org.chromium.content.app.SandboxedProcessService" not in block.splitlines()[0]:
            raise ValueError("Unresolved foreign sandbox binding")
        process = re.findall(r"app=ProcessRecord\{\w+\s+(\d+):(com\.google\.android\.webview:sandboxed_process\S+?)/(\S+)\}", block)
        clients = re.findall(r"Client AppBindRecord\{\w+ ProcessRecord\{\w+\s+(\d+):([^/\s]+)/([^}\s]+)\}\}", block)
        if len(process) != 1 or clients != [(str(main), PACKAGE, owner)]:
            raise ValueError("Unresolved or shared renderer client binding")
        pid, name, _ = process[0]
        pid = positive(int(pid))
        if pid not in rows or rows[pid]["name"] != name or rows[pid]["uid"] == app_uid:
            raise ValueError("Renderer PID/UID/name mismatch")
        selected.append(dict(pid=pid, uid=rows[pid]["uid"], role="renderer", name=name))
    if not 2 <= len(selected) <= 16 or len({row["pid"] for row in selected}) != len(selected):
        raise ValueError("Renderer missing, duplicated or over budget")
    return sorted(selected, key=lambda row: row["pid"])


def start_ticks(raw, pid):
    end = raw.rfind(") ")
    if not raw.startswith(str(pid) + " (") or end < 0:
        raise ValueError("Invalid /proc stat identity")
    fields = raw[end + 2:].split()
    if len(fields) < 20 or len(fields[0]) != 1 or not re.fullmatch(r"[0-9]+", fields[19]):
        raise ValueError("Invalid /proc stat start time")
    ticks = int(fields[19])
    if not 0 < ticks < 2**63:
        raise ValueError("Invalid process start ticks")
    return ticks


def check_status(raw, pid, uid):
    pids = re.findall(r"^Pid:\s*([0-9]+)\s*$", raw, re.M)
    uids = re.findall(r"^Uid:\s*([0-9]+)\s+([0-9]+)\s+([0-9]+)\s+([0-9]+)\s*$", raw, re.M)
    if pids != [str(pid)] or len(uids) != 1 or any(int(value) != uid for value in uids[0]):
        raise ValueError("Process status PID/UID mismatch")


class AndroidReaders:
    """Concrete read commands; browser clock and native preflight are separate prerequisites."""

    def __init__(self, transport, expected_app_uid):
        self.transport, self.uid = transport, positive(expected_app_uid)
        self.selected = None

    def boot(self):
        deadline = min(self.transport.deadline, time.perf_counter_ns() + 250_000_000)
        first = self.transport.read("boot", deadline_ns=deadline).strip()
        raw = self.transport.read("uptime", deadline_ns=deadline)
        last = self.transport.read("boot", deadline_ns=deadline).strip()
        if first != last or not re.fullmatch(r"[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}", first):
            self.transport.failed = True
            raise ValueError("Boot identity invalid or changed")
        return dict(bootId=first, raw=raw)

    def members(self):
        deadline = min(self.transport.deadline, time.perf_counter_ns() + NS)
        read = lambda kind, pid=None: self.transport.read(kind, pid, deadline_ns=deadline)
        try:
            boot = read("boot").strip()
            if not re.fullmatch(r"[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}", boot):
                raise ValueError("Invalid boot identity")
            before = discover(read("processes"), read("services"), self.uid)
            processes = []
            for identity in before:
                pid = identity["pid"]
                ticks = start_ticks(read("stat", pid), pid)
                check_status(read("status", pid), pid, identity["uid"])
                cmdline = read("cmdline", pid).split("\x00")
                if cmdline[0] != identity["name"] or any(cmdline[1:]):
                    raise ValueError("Process cmdline mismatch")
                if start_ticks(read("stat", pid), pid) != ticks:
                    raise ValueError("PID reused during metadata capture")
                processes.append(dict(**identity, startTicks=ticks))
            after = discover(read("processes"), read("services"), self.uid)
            if before != after or read("boot").strip() != boot:
                raise ValueError("Membership/boot changed during metadata capture")
            self.selected = {row["pid"]: row for row in processes}
            return dict(bootId=boot, processes=processes, bindingsObservedInSnapshot=True,
                        independentPSSAttributionQualified=False)
        except Exception:
            self.transport.failed = True
            raise

    def meminfo(self, pid):
        number = positive(pid)
        if not self.selected or number not in self.selected:
            self.transport.failed = True
            raise ValueError("Meminfo requires membership captured in this reader session")
        return self.transport.read("meminfo", number)
