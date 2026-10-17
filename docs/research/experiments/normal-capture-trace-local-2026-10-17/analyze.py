"""Conditional reading of declared Chrome JSON timestamps; not native admission."""
from decimal import Decimal
import re

MAX_EVENTS = 100_000


def label(value):
    if type(value) is not str or not re.fullmatch(r"suntrail-capture-local-[a-z0-9-]{1,48}", value):
        raise ValueError("Owned capture label required")
    return value


def micros_to_ns(value):
    if type(value) not in (int, Decimal):
        raise ValueError("Exact JSON microsecond timestamp required")
    number = Decimal(value) * 1000
    if not number.is_finite() or number != number.to_integral_value() or not 0 <= number <= (1 << 63) - 1:
        raise ValueError("Timestamp cannot be represented as integer nanoseconds")
    return int(number)


def identity(value):
    if type(value) is not int or not 0 < value < (1 << 31):
        raise ValueError("Positive bounded process/thread id required")
    return value


def analyze(trace, receipt):
    if type(trace) is not dict or type(receipt) is not dict:
        raise ValueError("Trace and receipt objects required")
    selected = label(receipt.get("label"))
    completion = receipt.get("completion")
    if type(completion) is not dict or completion.get("dataLossOccurred") is not False or completion.get("traceFormat") != "json" or completion.get("streamCompression") != "none":
        raise ValueError("Explicit loss-free uncompressed JSON completion required")
    events = trace.get("traceEvents")
    if type(events) is not list or len(events) > MAX_EVENTS or any(type(event) is not dict for event in events):
        raise ValueError("Bounded event objects required")
    markers = []
    for suffix in ("-start", "-end"):
        matching = [event for event in events if event.get("name") == selected + suffix]
        if len(matching) != 1:
            raise ValueError("Missing or duplicated exact capture marker")
        marker = matching[0]
        if marker.get("ph") != "I" or marker.get("s") != "t" or type(marker.get("cat")) is not str or "blink.user_timing" not in marker["cat"].split(","):
            raise ValueError("Qualified thread-scoped UserTiming instant required")
        markers.append(dict(
            name=marker["name"], pid=identity(marker.get("pid")), tid=identity(marker.get("tid")),
            tsNs=micros_to_ns(marker.get("ts")),
            threadTsNs=micros_to_ns(marker["tts"]) if marker.get("tts") is not None else None,
        ))
    start, end = markers
    if (start["pid"], start["tid"]) != (end["pid"], end["tid"]) or not start["tsNs"] < end["tsNs"]:
        raise ValueError("Markers do not delimit one ordered thread bracket")
    wall = end["tsNs"] - start["tsNs"]
    if wall > 100_000_000:
        raise ValueError("Marker bracket exceeds 100ms analysis scope")
    cpu = None
    if start["threadTsNs"] is not None and end["threadTsNs"] is not None:
        cpu = end["threadTsNs"] - start["threadTsNs"]
        if not 0 <= cpu <= wall:
            raise ValueError("Regressed or incompatible recorded thread clock")
    return dict(
        schema=1, markers=markers, recordedWallDeltaNs=wall, recordedThreadClockDeltaNs=cpu,
        recordedRemainderNs=wall - cpu if cpu is not None else None,
        threadClockStatus="recorded-delta-available" if cpu is not None else "unknown-missing-thread-clock",
        scope="Marker bracket includes wrapper/marker work; not exact snapshot CPU time",
        traceTimestampUnit="microseconds", outputTimestampUnit="nanoseconds",
        internalSnapshotCpuNs=None, physicalUncertaintyNs=None,
        recordedZeroIsNotZeroCpuProof=True,
        localMarkedCallThreadIdentified=True, schedulerCauseAttributed=False,
        physicalClockBoundsQualified=False, instrumentationCostQualified=False,
        androidThreadIdentityQualified=False, nativeCostAdmitted=False,
        nativeExecutionReady=False, performanceQualified=False, memoryComparisonAdmitted=False,
    )


def marker_query(selected):
    selected = label(selected)
    return ("SELECT s.name,s.ts,s.thread_ts,t.tid,p.pid FROM slice s "
            "LEFT JOIN thread_track tt ON s.track_id=tt.id "
            "LEFT JOIN thread t USING(utid) LEFT JOIN process p USING(upid) "
            "WHERE s.name IN ('" + selected + "-start','" + selected + "-end') ORDER BY s.ts LIMIT 3")
