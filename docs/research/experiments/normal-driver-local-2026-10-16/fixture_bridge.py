"""Explicit synthetic bridge only. No ADB, trace processor, or old pilot execution."""

from pathlib import Path
import hashlib
import importlib.util
import json
import sys

ROOT = Path(__file__).resolve().parent
BASE = ROOT.parent


def load(name, relative):
    source = BASE / relative
    spec = importlib.util.spec_from_file_location(name, source)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def analyze_fixture(payload):
    analyzer = load("driver_offline_analyzer", "normal-offline-analysis-local-2026-10-16/analyze.py")
    request = dict(schema=1, evidenceKind="synthetic-fixture",
                   declaredOrigin=dict(campaignId="driver-local-synthetic-only", variant="reference", sourceRevision="a" * 40, APK_SHA256="b" * 64),
                   trace=dict(file="synthetic-query-data-not-a-trace", sha256="c" * 64),
                   identity=dict(pid=12, uid=34, name=analyzer.PACKAGE, layer="TX - " + analyzer.PACKAGE + "/com.suntrail.threejs.MainActivity$_12#1"),
                   **payload)
    alignment, _, _ = analyzer.load_helpers()
    proof = alignment.align(request["anchors"], request["window"], request["policy"])
    a, b = proof["interiorNs"]
    c, d = proof["possibleOuterNs"]
    def row(token, start, end, display=None):
        return dict(pid=12, uid=34, name=analyzer.PACKAGE, layer_name=request["identity"]["layer"],
                    surface_frame_token=token, display_frame_token=display or token,
                    ts=start, dur=1000, sf_ts=end - 1000, sf_dur=1000, sf_present_ts=end,
                    present_type="On-time Present")
    rows = [row(1, c, a + 1000), row(2, a + 1000, a + 1_000_000),
            row(3, a + 2000, a + 1_000_000, 2), row(4, b - 2000, b - 1000),
            row(5, (a + b) // 2, (a + b) // 2 + 2000), row(6, d - 2000, d)]
    rows[4].update(present_type="Dropped Frame", display_frame_token=None, sf_ts=None, sf_dur=None, sf_present_ts=None)
    clocks = []
    for sid, stamp in enumerate((c - 1_000_000_000, d + 1_000_000_000)):
        for cid, name, value in [(3, "MONOTONIC", stamp - 50_000_000_000), (6, "BOOTTIME", stamp)]:
            clocks.append(dict(snapshot_id=sid, ts=stamp, clock_id=cid, clock_name=name, clock_value=value))
    data = dict(errors=[], clocks=clocks, bounds=[dict(start_ts=c - 2_000_000_000, end_ts=d + 2_000_000_000)],
                processes=[dict(upid=1, pid=12, uid=34, name=analyzer.PACKAGE, start_ts=c - 2_000_000_000, end_ts=d + 2_000_000_000)], frames=rows)
    result = analyzer.analyze(request, lambda label, sql: data[label])
    result["traceParsed"] = False
    result["queryRowsGeneratedFromSyntheticEnvelopes"] = True
    return result


def memory_fixture(folder):
    prior = BASE / "normal-readonly-adapter-local-2026-10-16"
    sys.path.insert(0, str(prior))
    session = load("driver_pss_session", "normal-readonly-adapter-local-2026-10-16/session.py")
    fixture = load("driver_android_fixture", "normal-readonly-adapter-local-2026-10-16/test_adapter.py")
    transport = fixture.CannedTransport()
    transport.mode, transport.serial = "simulation", "SIMULATED"
    transport.evidence = session.adapter.Evidence(folder)
    ticks = [0]
    def wait(due):
        ticks[0] = due
    return session.sample_selected_processes(transport, 10469, now_ns=lambda: ticks[0], wait_until_ns=wait)


def main():
    if len(sys.argv) != 4 or sys.argv[1] not in ("analyze-synthetic", "memory-synthetic"):
        raise SystemExit("Explicit local synthetic operation required")
    for pin in json.loads((ROOT / "python-pins.json").read_text(encoding="utf-8")):
        if hashlib.sha256((BASE / pin["file"]).read_bytes()).hexdigest() != pin["sha256"]:
            raise ValueError("Changed pinned Python dependency")
    source, target = Path(sys.argv[2]).resolve(), Path(sys.argv[3]).resolve()
    runs = (ROOT / "runs").resolve()
    if not source.is_relative_to(runs) or not target.is_relative_to(runs):
        raise ValueError("Owned new driver run files required")
    if source.stat().st_size > 1024 * 1024:
        raise ValueError("Bridge input budget exceeded")
    payload = json.loads(source.read_text(encoding="utf-8"))
    if sys.argv[1] == "analyze-synthetic":
        if set(payload) != {"anchors", "window", "policy"}:
            raise ValueError("Exact synthetic measurement payload required")
        result = analyze_fixture(payload)
    else:
        if payload != {"kind": "synthetic-memory-only"}:
            raise ValueError("Synthetic memory payload required")
        result = memory_fixture(target.parent / "memory-evidence")
    with target.open("x", encoding="utf-8") as output:
        json.dump(result, output, indent=2, allow_nan=False)
        output.write("\n")
    print(json.dumps(dict(completed=True, syntheticOnly=True, nativeExecutionReady=False)))


if __name__ == "__main__":
    main()
