"""Pure conditional accounting, no device, file access or clock conversion."""

MAX_ROWS = 10_000
MAX_NS = (1 << 63) - 1


def integer(value, positive=False):
    if type(value) is not int or value < (1 if positive else 0) or value > MAX_NS:
        raise ValueError("Bounded exact integer required")
    return value


def window_bounds(bounds):
    if type(bounds) is not dict or set(bounds) != {"startMinNs", "startMaxNs", "endMinNs", "endMaxNs", "clockDomain"}:
        raise ValueError("Exact trace-domain window required")
    if bounds["clockDomain"] != "trace_processor":
        raise ValueError("Clock conversion is outside this helper")
    a, b, c, d = (integer(bounds[key]) for key in ("startMinNs", "startMaxNs", "endMinNs", "endMaxNs"))
    if not a <= b <= c <= d or not 0 < d - a <= 100_000_000:
        raise ValueError("Invalid or wider than 100ms window")
    return a, b, c, d


def slices_query(utid, bounds):
    target = integer(utid, positive=True)
    a, _, _, d = window_bounds(bounds)
    # The extra row is deliberate: the consumer must refuse an overflow.
    return ("SELECT id,utid,ts,dur,cpu FROM sched WHERE utid=" + str(target)
            + " AND ts<" + str(d) + " AND (dur<0 OR ts+dur>" + str(a)
            + ") ORDER BY ts,id LIMIT 10001")


def account(bounds, utid, rows):
    a, b, c, d = window_bounds(bounds)
    target = integer(utid, positive=True)
    if type(rows) is not list or len(rows) > MAX_ROWS:
        raise ValueError("Scheduling row budget exceeded")
    ids, end, low, high = set(), None, 0, 0
    for row in rows:
        if type(row) is not dict or set(row) != {"id", "utid", "ts", "dur", "cpu"}:
            raise ValueError("Exact scheduling fields required")
        sid, selected, ts, dur, cpu = (integer(row[key]) for key in ("id", "utid", "ts", "dur", "cpu"))
        if selected != target or sid in ids or cpu > 4095 or ts + dur > MAX_NS:
            raise ValueError("Wrong thread, duplicate id or invalid CPU/time")
        if end is not None and ts < end:
            raise ValueError("Overlapping or unordered slices for a single thread")
        ids.add(sid)
        end = ts + dur
        low += max(0, min(end, c) - max(ts, b))
        high += max(0, min(end, d) - max(ts, a))
    wall_low, wall_high = c - b, d - a
    if not 0 <= low <= high <= wall_high:
        raise ValueError("Impossible CPU accounting")
    return dict(
        schema=1, selectedUtid=target, rows=len(rows), clockDomain="trace_processor",
        wallNsBounds=[wall_low, wall_high], runningNsBounds=[low, high],
        unexplainedRemainderNsBounds=[max(0, wall_low - high), max(0, wall_high - low)],
        emptyInputMeans="No execution rows supplied; not proof of no CPU execution",
        interpretation="Conditional bounds on supplied slices only; remainder cause unknown",
        traceCompletenessQualified=False, threadIdentityIndependentlyQualified=False,
        physicalClockBoundsQualified=False, schedulerDelayAttributed=False,
        nativeExecutionReady=False, nativeCostAdmitted=False,
        performanceQualified=False, memoryComparisonAdmitted=False, phoneAccess=False,
    )
