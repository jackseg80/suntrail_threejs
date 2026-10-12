"""Pure accounting of attributed app frames; no ADB, trace collection or FPS inference."""
import math

PACKAGE = "com.suntrail.threejs.diagnostic"


def integer(value, name):
    if isinstance(value, bool):
        raise ValueError(name)
    if isinstance(value, int):
        return value
    if isinstance(value, str) and value.lstrip("-").isdigit():
        return int(value)
    raise ValueError(name)


def summarize(rows, identity, window, trace_errors=()):
    if trace_errors:
        raise ValueError("Trace contains errors/loss")
    pid, uid = integer(identity["pid"], "pid"), integer(identity["uid"], "uid")
    layer = identity["layer"]
    if pid <= 0 or uid <= 0 or identity["name"] != PACKAGE:
        raise ValueError("Wrong Diagnostic identity")
    if f"{PACKAGE}/com.suntrail.threejs.MainActivity" not in layer:
        raise ValueError("Wrong Diagnostic layer")
    start, end = (integer(window[key], key) for key in ("startNs", "endNs"))
    if not 0 <= start < end < 2**63:
        raise ValueError("Invalid half-open window")
    surface_tokens, displays, inside, dropped = set(), {}, {}, 0
    excluded_margins = 0
    for row in rows:
        if (integer(row["pid"], "row pid") != pid
                or integer(row["uid"], "row uid") != uid
                or row["name"] != PACKAGE or row["layer_name"] != layer):
            raise ValueError("Frame identity/layer drift")
        token = integer(row["surface_frame_token"], "surface token")
        if token <= 0 or token in surface_tokens:
            raise ValueError("Duplicate/invalid surface token")
        surface_tokens.add(token)
        ts, dur = integer(row["ts"], "app timestamp"), integer(row["dur"], "app duration")
        if ts < 0 or dur < 0:
            raise ValueError("Unterminated/invalid app frame")
        if row["present_type"] == "Dropped Frame":
            dropped += int(start <= ts < end)
            continue
        if row["present_type"] not in {"Early Present", "On-time Present", "Late Present"}:
            raise ValueError("Unknown presentation type")
        display = integer(row["display_frame_token"], "display token")
        sf_ts, sf_dur = integer(row["sf_ts"], "SF timestamp"), integer(row["sf_dur"], "SF duration")
        presented = integer(row["sf_present_ts"], "presented timestamp")
        if display <= 0 or sf_ts < 0 or sf_dur < 0 or presented != sf_ts + sf_dur:
            raise ValueError("Missing/invalid compositor link")
        if display in displays and displays[display] != presented:
            raise ValueError("Ambiguous display timestamp")
        displays[display] = presented
        # Exclude queued frames begun before the motion and both trace margins.
        if start <= ts and ts + dur <= presented < end:
            inside[display] = presented
        else:
            excluded_margins += 1
    if not inside:
        raise ValueError("No fully contained presented frame")
    times = sorted(inside.values())
    gaps = sorted((b-a)/1_000_000 for a, b in zip(times, times[1:]))
    p95 = gaps[math.ceil(.95*len(gaps))-1] if gaps else None
    return {"surfaceFramesSeen": len(surface_tokens), "presentedDisplayFrames": len(times),
            "droppedSurfaceFramesInside": dropped, "excludedSurfaceMargins": excluded_margins,
            "windowNs": {"start": start, "endExclusive": end}, "presentedIntervalP95ms": p95,
            "presentationRatePerSecond": None,
            "motionClockQualified": False, "performanceQualified": False,
            "scope": "Diagnostic layer, fully contained production/presentation; window alone proves neither motion-clock alignment nor WebGL content or GPU duration"}
