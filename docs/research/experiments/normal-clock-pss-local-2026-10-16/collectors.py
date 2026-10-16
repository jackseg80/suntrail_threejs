"""Inert, injected-reader preparation. No ADB, device access, forced GC or native claim."""

from fractions import Fraction
from copy import deepcopy
from pathlib import Path
import hashlib
import importlib.util
import json
import re

ROOT = Path(__file__).resolve().parent
PACKAGE = "com.suntrail.threejs.diagnostic"
NS = 1_000_000_000


def integer(value):
    if isinstance(value, bool) or not isinstance(value, (int, str)):
        raise ValueError("Exact integer required")
    if isinstance(value, str) and not re.fullmatch(r"[0-9]+", value):
        raise ValueError("Unsigned integer text required")
    number = int(value)
    if not 0 <= number < 2**63:
        raise ValueError("Integer outside supported range")
    return number


def text(value):
    if not isinstance(value, str) or not value.strip():
        raise ValueError("Nonempty identity required")
    return value


def alignment_helper():
    pin = json.loads((ROOT / "alignment-pin.json").read_text(encoding="utf-8"))
    source = ROOT.parent / pin["file"]
    if hashlib.sha256(source.read_bytes()).hexdigest() != pin["sha256"]:
        raise ValueError("Alignment helper changed")
    spec = importlib.util.spec_from_file_location("clock_pss_alignment", source)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


class CollectionRefused(ValueError):
    def __init__(self, message, partial):
        super().__init__(message)
        self.partial = partial


class ClockAnchors:
    """Two samples per domain/phase, bracketing reads and preserving first failure."""

    def __init__(self, read_browser, read_boot, now_ns, *, host_clock_id, epoch, boot_id):
        self.readers = {"browser": read_browser, "boot": read_boot}
        self.now_ns = now_ns
        self.host_clock_id, self.epoch, self.boot_id = map(text, (host_clock_id, epoch, boot_id))
        self.records, self.phases, self.failed = [], [], False

    def take(self, phase):
        if self.failed or phase not in ("before", "after") or self.phases != ([] if phase == "before" else ["before"]):
            self.failed = True
            raise CollectionRefused("Consumed/failed/out-of-order clock phase", deepcopy(self.records))
        try:
            module = alignment_helper()
            for kind in ("browser", "boot", "browser", "boot"):
                start = integer(self.now_ns())
                record = dict(kind=kind, phase=phase, hostClockId=self.host_clock_id,
                              hostStartNs=str(start), hostEndNs=None, value=None)
                self.records.append(record)
                value = self.readers[kind]()
                end = integer(self.now_ns())
                record.update(hostEndNs=str(end), value=deepcopy(value))
                previous = integer(self.records[-2]["hostEndNs"]) if len(self.records) > 1 else 0
                if start < previous or end < start or end - start > 250_000_000:
                    raise ValueError("Backward/reordered/over-250ms host bracket")
                if kind == "browser":
                    if value["epoch"] != self.epoch or value["clock"] != "performance.now":
                        raise ValueError("Browser document/domain changed")
                    module.browser_bounds(value["nowMs"], 1)
                else:
                    if value["bootId"] != self.boot_id:
                        raise ValueError("Boot identity changed")
                    module.uptime_bounds(value["raw"])
            self.phases.append(phase)
            return deepcopy(self.records[-4:])
        except Exception as error:
            self.failed = True
            raise CollectionRefused(str(error), deepcopy(self.records)) from error

    def finish(self, window, policy):
        if self.failed or self.phases != ["before", "after"]:
            self.failed = True
            raise CollectionRefused("Both clock phases required", deepcopy(self.records))
        try:
            if any(window[key] != value for key, value in (
                ("hostClockId", self.host_clock_id), ("epoch", self.epoch), ("bootId", self.boot_id)
            )):
                raise ValueError("Window identity differs from captured identities")
            proof = alignment_helper().align(self.records, window, policy)
            return dict(anchors=deepcopy(self.records), alignment=proof,
                        physicalPrecisionAndDriftMeasured=False, nativeAlignmentQualified=False,
                        nativeExecutionReady=False, directDeviceIO=False,
                        callbackExecutionEnvironmentVerified=False, phoneAccess=None)
        except Exception as error:
            self.failed = True
            raise CollectionRefused(str(error), deepcopy(self.records)) from error


def bounded_meminfo(raw):
    if not isinstance(raw, str) or not 0 < len(raw) <= 65536 or len(raw.encode("utf-8")) > 65536:
        raise ValueError("Missing or over-64KiB meminfo text")


def parse_meminfo(raw, identity):
    bounded_meminfo(raw)
    headers = re.findall(r"^\s*\*\* MEMINFO in pid (\d+) \[([^\]\r\n]+)\] \*\*\s*$", raw, re.M)
    if len(headers) != 1 or integer(headers[0][0]) != integer(identity["pid"]) or headers[0][1] != identity["name"]:
        raise ValueError("Missing/ambiguous/mismatched meminfo identity")
    summary = re.findall(r"\bTOTAL PSS:\s*([0-9]+)(?=\s|$)", raw)
    table = re.findall(r"^\s*TOTAL\s+([0-9]+)(?:\s|$)", raw, re.M)
    if len(summary) != 1 or len(table) > 1:
        raise ValueError("Unique explicit TOTAL PSS required")
    pss = integer(summary[0])
    if pss <= 0 or table and integer(table[0]) != pss:
        raise ValueError("Zero/conflicting PSS totals")
    return dict(pid=integer(identity["pid"]), name=identity["name"], pssKiB=pss,
                rawSHA256=hashlib.sha256(raw.encode("utf-8")).hexdigest(), rawBytes=len(raw.encode("utf-8")))


def membership(snapshot):
    """Structural identity only; reader-supplied ownership is not independently proved."""
    boot = text(snapshot["bootId"])
    processes = snapshot["processes"]
    if not isinstance(processes, list) or not 2 <= len(processes) <= 16:
        raise ValueError("Main plus at least one declared renderer required; maximum 16")
    normalized = []
    for row in processes:
        pid, uid, start = (integer(row[key]) for key in ("pid", "uid", "startTicks"))
        role, name = text(row["role"]), text(row["name"])
        if min(pid, uid, start) <= 0 or role not in ("main", "renderer"):
            raise ValueError("Invalid process instance/role")
        if role == "main" and name != PACKAGE or role == "renderer" and not name.startswith("com.google.android.webview:sandboxed_process"):
            raise ValueError("Unsupported process name/role")
        normalized.append((pid, uid, start, role, name))
    if len({p[0] for p in normalized}) != len(normalized) or sum(p[3] == "main" for p in normalized) != 1:
        raise ValueError("Duplicate PID or ambiguous main process")
    return boot, tuple(sorted(normalized))


def plateau(rounds):
    """Exact <=1% range, on every member as well as their selected-process sum."""
    if len(rounds) < 6:
        return None
    for count in range(6, len(rounds) + 1):
        tail = rounds[-count:]
        if integer(tail[-1]["startNs"]) - integer(tail[0]["startNs"]) < 5 * NS:
            continue
        groups = [[r["selectedProcessSumPssKiB"] for r in tail]]
        groups += [[r["samples"][index]["pssKiB"] for r in tail] for index in range(len(tail[0]["samples"]))]
        medians = []
        for values in groups:
            ordered = sorted(values)
            middle = len(ordered) // 2
            median = Fraction(ordered[middle]) if len(ordered) % 2 else Fraction(ordered[middle - 1] + ordered[middle], 2)
            if median <= 0 or (max(values) - min(values)) * 100 > median:
                break
            medians.append(str(median))
        else:
            return dict(sampleCount=count, spanStartNs=tail[0]["startNs"], spanEndNs=tail[-1]["startNs"],
                        mediansKiBExact=medians, firstRound=len(rounds) - count, perProcessAndSumRangeWithinOnePercent=True)
    return None


def collect_pss(read_membership, read_meminfo, now_ns, wait_until_ns, emit):
    """Injected bounded preparation; raw evidence streams to emit, never ADB here.

    Callbacks must return or enforce their own I/O deadline. Synchronous Python
    cannot preempt a reader that never returns; elapsed checks happen on return.
    """
    rounds, start = [], integer(now_ns())
    expected, previous_end = None, start
    last_tick, progress = start, None

    def tick(limit):
        nonlocal last_tick
        value = integer(now_ns())
        if value < last_tick or value >= start + 60 * NS or value > limit:
            raise ValueError("Backward clock or callback exceeded cadence/deadline")
        last_tick = value
        return value

    try:
        for index in range(60):
            due = start + index * NS
            wait_until_ns(due)
            began = tick(due + NS)
            if began < due or began < previous_end or began - due > 100_000_000:
                raise ValueError("Early/backward/over-100ms-late sample start")
            before = read_membership()
            tick(due + NS)
            progress = dict(index=index, startNs=str(began), membershipBefore=deepcopy(before), samples=[])
            current = membership(before)
            if expected is not None and current != expected:
                raise ValueError("Boot/process instance or membership changed")
            expected = current
            emit(deepcopy(dict(kind="membership-before", index=index, snapshot=before)))
            samples = progress["samples"]
            tick(due + NS)
            for pid, uid, ticks, role, name in current[1]:
                low = tick(due + NS)
                raw = read_meminfo(pid)
                high = tick(due + NS)
                if low < began or high < low or high >= start + 60 * NS:
                    raise ValueError("Backward or over-deadline meminfo read")
                identity = dict(pid=pid, uid=uid, startTicks=ticks, role=role, name=name)
                bounded_meminfo(raw)
                emit(deepcopy(dict(kind="meminfo-raw", index=index, identity=identity, raw=raw,
                                   startNs=str(low), endNs=str(high))))
                tick(due + NS)
                sample = {**parse_meminfo(raw, identity), **identity, "startNs": str(low), "endNs": str(high)}
                emit(deepcopy(dict(kind="meminfo-parsed", index=index, sample=sample)))
                samples.append(sample)
                tick(due + NS)
            after = read_membership()
            tick(due + NS)
            progress["membershipAfter"] = deepcopy(after)
            emit(deepcopy(dict(kind="membership-after", index=index, snapshot=after)))
            if membership(after) != expected:
                raise ValueError("Membership changed during sequential sampling")
            end = tick(due + NS)
            if not began <= end < start + 60 * NS or end > due + NS:
                raise ValueError("Sample round exceeded its cadence/deadline")
            row = dict(index=index, startNs=str(began), endNs=str(end),
                       selectedProcessSumPssKiB=sum(s["pssKiB"] for s in samples), samples=samples)
            rounds.append(row)
            progress = None
            previous_end = end
            stable = plateau(rounds)
            if stable:
                return dict(status="stable-selected-process-series", rounds=rounds, plateau=stable,
                            maxObservedSelectedProcessSumPssKiB=max(r["selectedProcessSumPssKiB"] for r in rounds),
                            simultaneousPSS=False, appTotalPssQualified=False, membershipIndependentlyQualified=False,
                            preparationNeutralityQualified=False, samplingCostQualified=False,
                            peakPssQualified=False, nativeExecutionReady=False, memoryComparisonAdmitted=False,
                            directDeviceIO=False, callbackExecutionEnvironmentVerified=False, phoneAccess=None)
        raise ValueError("No qualifying plateau within 60-second/60-round budget")
    except Exception as error:
        raise CollectionRefused(str(error), deepcopy(dict(completedRounds=rounds, inProgress=progress))) from error
