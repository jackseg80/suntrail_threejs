"""Bounded local subprocess and parser integration tests; never uses SDK ADB."""

from copy import deepcopy
from pathlib import Path
import importlib.util
import json
import shutil
import sys
import tempfile
import time
import unittest
from unittest.mock import patch
import adapter as a

BOOT = "12345678-1234-1234-1234-123456789abc"
RENDERER = "com.google.android.webview:sandboxed_process0:org.chromium.content.app.SandboxedProcessService0:0"
PS = f"PID UID NAME\n12 10469 {a.PACKAGE}\n13 99126 {RENDERER}\n"
SERVICES = f"""  * ServiceRecord{{abc u0 {a.PACKAGE}/org.chromium.content.app.SandboxedProcessService0:0}}
    app=ProcessRecord{{abc 13:{RENDERER}/u0a469i126}}
    * Client AppBindRecord{{abc ProcessRecord{{abc 12:{a.PACKAGE}/u0a469}}}}
"""


def stat(pid, ticks):
    return f"{pid} (name ) with spaces) S " + " ".join(["0"] * 18 + [str(ticks)] + ["0"] * 5)


def responses():
    data = {"cat /proc/sys/kernel/random/boot_id": BOOT + "\n", "cat /proc/uptime": "100.00 20.00\n",
            "ps -A -o PID,UID,NAME": PS, "dumpsys activity services " + a.PACKAGE: SERVICES}
    for pid, uid, name, ticks in [(12, 10469, a.PACKAGE, 100), (13, 99126, RENDERER, 200)]:
        data[f"cat /proc/{pid}/stat"] = stat(pid, ticks)
        data[f"cat /proc/{pid}/status"] = f"Pid:\t{pid}\nUid:\t{uid}\t{uid}\t{uid}\t{uid}\n"
        data[f"cat /proc/{pid}/cmdline"] = name + "\x00"
        data[f"dumpsys meminfo {pid}"] = f"** MEMINFO in pid {pid} [{name}] **\nTOTAL 100 0 0\n TOTAL PSS: 100  TOTAL RSS: 200\n"
    return data


class CannedTransport:
    def __init__(self, data=None):
        self.data, self.failed, self.calls = responses() if data is None else data, False, []
        self.deadline = time.perf_counter_ns() + 60 * a.NS

    def read(self, kind, pid=None, deadline_ns=None):
        if self.failed:
            raise RuntimeError("No retries")
        self.calls.append((kind, pid))
        args, _ = a.command(kind, pid)
        return self.data[" ".join(args)]


class AdapterTests(unittest.TestCase):
    def make(self, folder, mode="SIMULATED"):
        root = Path(folder)
        script = root / "fake_adb.py"
        shutil.copyfile(a.ROOT / "fake_adb.py", script)
        (root / "responses.json").write_text(json.dumps(responses()), encoding="utf-8")
        sink = a.Evidence(root / "evidence")
        return a.ReadOnlyTransport(sink, mode="simulation", serial=mode, simulation_prefix=[sys.executable, script]), sink

    def test_actual_local_subprocess_read_and_raw_hashes_exclusive(self):
        with tempfile.TemporaryDirectory(dir=a.ROOT) as folder:
            transport, sink = self.make(folder)
            raw = transport.read("boot")
            self.assertEqual(raw.strip(), BOOT)
            receipt = json.loads((sink.folder / "command-0001-receipt.json").read_text())
            self.assertEqual(receipt["status"], "read")
            self.assertFalse(receipt["deviceAccessAttempted"])
            self.assertTrue(receipt["directChildStopped"] and receipt["allPipeReadersStopped"])
            blob = sink.folder / receipt["stdout"]["file"]
            self.assertEqual(a.sha(blob.read_bytes()), receipt["stdout"]["sha256"])
            with self.assertRaises(FileExistsError):
                a.Evidence(sink.folder)
            sink.publish("kept.json", {"original": True})
            with self.assertRaises(FileExistsError):
                sink.publish("kept.json", {"replacement": True})
            self.assertEqual(json.loads((sink.folder / "kept.json").read_text()), {"original": True})
            self.assertTrue((sink.folder / "kept.json.pending").exists())

    def test_timeout_terminates_owned_child_and_preserves_partial_no_retry(self):
        with tempfile.TemporaryDirectory(dir=a.ROOT) as folder:
            transport, sink = self.make(folder, "TIMEOUT")
            began = time.perf_counter()
            with self.assertRaises(TimeoutError):
                transport.read("boot", deadline_ns=time.perf_counter_ns() + 300_000_000)
            self.assertLess(time.perf_counter() - began, 5)
            receipt = json.loads((sink.folder / "command-0001-receipt.json").read_text())
            self.assertEqual(receipt["status"], "refused")
            self.assertTrue(receipt["directChildStopped"] and receipt["allPipeReadersStopped"])
            self.assertFalse(receipt["outputComplete"])
            with self.assertRaises(RuntimeError):
                transport.read("boot")

    def test_overflow_nonzero_and_invalid_utf8_are_refused_with_receipts(self):
        for mode in ["OVERFLOW", "ERROR", "BADUTF8"]:
            with self.subTest(mode=mode), tempfile.TemporaryDirectory(dir=a.ROOT) as folder:
                transport, sink = self.make(folder, mode)
                with self.assertRaises((ValueError, UnicodeDecodeError)):
                    transport.read("boot")
                receipt = json.loads((sink.folder / "command-0001-receipt.json").read_text())
                self.assertEqual(receipt["status"], "refused")
                self.assertLessEqual(receipt["stdout"]["bytes"], 256)
                self.assertTrue(receipt["directChildStopped"] and receipt["allPipeReadersStopped"])

    def test_command_allowlist_rejects_shell_injection_and_writes(self):
        for kind, pid in [("install", None), ("shell", None), ("meminfo", "12;rm"), ("stat", True), ("boot", 12), ("cmdline", -1)]:
            with self.assertRaises(ValueError):
                a.command(kind, pid)
        with tempfile.TemporaryDirectory(dir=a.ROOT) as folder:
            sink = a.Evidence(Path(folder) / "evidence")
            with self.assertRaises(ValueError):
                a.ReadOnlyTransport(sink, mode="simulation", serial="serial;bad", simulation_prefix=[sys.executable, __file__])

    def test_sink_failure_prevents_process_start_and_preserves_both_errors(self):
        with tempfile.TemporaryDirectory(dir=a.ROOT) as folder:
            transport, sink = self.make(folder)
            with patch.object(sink, "json", side_effect=OSError("disk failed")), patch.object(a.subprocess, "Popen", side_effect=AssertionError("Must not launch")):
                with self.assertRaises(OSError):
                    transport.read("boot")
            self.assertTrue(transport.failed)
        with tempfile.TemporaryDirectory(dir=a.ROOT) as folder:
            transport, sink = self.make(folder, "ERROR")
            original = sink.blob
            def save(name, raw):
                if name.endswith("stdout.bin"):
                    raise OSError("disk failed")
                return original(name, raw)
            with patch.object(sink, "blob", side_effect=save):
                with self.assertRaises(ExceptionGroup) as caught:
                    transport.read("boot")
            self.assertEqual(len(caught.exception.exceptions), 2)
            self.assertTrue(transport.failed)

    def test_changed_simulator_and_expired_deadline_do_not_launch(self):
        with tempfile.TemporaryDirectory(dir=a.ROOT) as folder:
            transport, sink = self.make(folder)
            Path(transport.prefix[1]).write_text("changed", encoding="utf-8")
            with patch.object(a.subprocess, "Popen", side_effect=AssertionError("Must not launch")):
                with self.assertRaises(ValueError):
                    transport.read("boot")
            self.assertTrue(transport.failed)
        with tempfile.TemporaryDirectory(dir=a.ROOT) as folder:
            transport, sink = self.make(folder)
            with patch.object(a.subprocess, "Popen", side_effect=AssertionError("Must not launch")):
                with self.assertRaises(TimeoutError):
                    transport.read("boot", deadline_ns=1)

    def test_numeric_processes_and_binding_ownership_reject_ambiguity(self):
        selected = a.discover(PS, SERVICES, 10469)
        self.assertEqual([p["pid"] for p in selected], [12, 13])
        for ps, services in [(PS + f"14 10469 {a.PACKAGE}\n", SERVICES), (PS, ""), (PS, SERVICES + SERVICES), (PS, SERVICES.replace("Client AppBindRecord", "Unknown")), (PS, SERVICES.replace("u0a469}", "u0a470}")), (PS, SERVICES.replace(f"12:{a.PACKAGE}", f"99:{a.PACKAGE}")), (PS.replace("99126", "10469"), SERVICES), (PS.replace("PID UID", "PID USER"), SERVICES)]:
            with self.assertRaises(ValueError):
                a.discover(ps, services, 10469)

    def test_stat_handles_parentheses_status_and_full_cmdline_are_checked(self):
        self.assertEqual(a.start_ticks(stat(12, 100), 12), 100)
        for raw in [stat(13, 100), "12 (truncated) S 0", stat(12, 0)]:
            with self.assertRaises(ValueError):
                a.start_ticks(raw, 12)
        a.check_status("Pid: 12\nUid: 10469 10469 10469 10469\n", 12, 10469)
        with self.assertRaises(ValueError):
            a.check_status("Pid: 12\nUid: 10469 10469 0 10469\n", 12, 10469)

    def test_complete_membership_checks_start_ticks_and_reads_again(self):
        transport = CannedTransport()
        snapshot = a.AndroidReaders(transport, 10469).members()
        self.assertEqual([p["startTicks"] for p in snapshot["processes"]], [100, 200])
        self.assertFalse(snapshot["independentPSSAttributionQualified"])
        self.assertEqual(transport.calls.count(("stat", 12)), 2)
        self.assertEqual(transport.calls.count(("processes", None)), 2)
        self.assertEqual(transport.calls.count(("boot", None)), 2)
        for key, raw in [("cat /proc/12/cmdline", "unrelated\x00"), ("cat /proc/12/status", "Pid: 12\nUid: 1 1 1 1\n"), ("cat /proc/12/stat", "Permission denied")]:
            data = responses()
            data[key] = raw
            changed = CannedTransport(data)
            with self.assertRaises(ValueError):
                a.AndroidReaders(changed, 10469).members()
            self.assertTrue(changed.failed)

    def test_meminfo_restricted_to_membership_in_same_session(self):
        transport = CannedTransport()
        reader = a.AndroidReaders(transport, 10469)
        with self.assertRaises(ValueError):
            reader.meminfo(12)
        transport = CannedTransport()
        reader = a.AndroidReaders(transport, 10469)
        reader.members()
        self.assertIn("TOTAL PSS", reader.meminfo(12))
        with self.assertRaises(ValueError):
            reader.meminfo(999)

    def test_pid_reuse_boot_or_membership_change_refused(self):
        for changed_kind in ["stat", "boot", "services"]:
            transport = CannedTransport()
            original = transport.read
            counts = {}
            def read(kind, pid=None, deadline_ns=None):
                counts[kind] = counts.get(kind, 0) + 1
                raw = original(kind, pid, deadline_ns=deadline_ns)
                if counts[kind] == 2 and kind == changed_kind:
                    return stat(12, 999) if kind == "stat" else ("new-boot" if kind == "boot" else "")
                return raw
            transport.read = read
            with self.subTest(kind=changed_kind), self.assertRaises(ValueError):
                a.AndroidReaders(transport, 10469).members()
            self.assertTrue(transport.failed)

    def test_boot_three_reads_and_import_no_process_start(self):
        transport = CannedTransport()
        boot = a.AndroidReaders(transport, 10469).boot()
        self.assertEqual(boot["bootId"], BOOT)
        self.assertEqual(transport.calls, [("boot", None), ("uptime", None), ("boot", None)])
        with patch.object(a.subprocess, "Popen", side_effect=AssertionError("No process on import")):
            spec = importlib.util.spec_from_file_location("inert_adapter", a.ROOT / "adapter.py")
            module = importlib.util.module_from_spec(spec)
            spec.loader.exec_module(module)


if __name__ == "__main__":
    unittest.main()
