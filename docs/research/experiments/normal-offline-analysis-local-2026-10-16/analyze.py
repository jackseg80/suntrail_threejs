"""Read-only trace analysis. Never installs, collects, or authorizes native results."""

from pathlib import Path
import csv
import hashlib
import importlib.util
import io
import json
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parent
BASE = ROOT.parent
PACKAGE = "com.suntrail.threejs.diagnostic"
MAX_ROWS = 20000
MAX_OUTPUT_BYTES = 8 * 1024 * 1024
MAX_TRACE_BYTES = 128 * 1024 * 1024
PROCESSOR = BASE / "solar-envelope-measurement-a53-2026-10-09/trace_processor_shell.exe"
PROCESSOR_SHA = "adfa6bad3d72be3ba9b83fa2b17b69fa13b3ab1cad0f42e52b86188bd5f0f997"

QUERIES = {
    "errors": "SELECT name,idx,value,severity FROM stats WHERE value!=0 AND "
    "(severity IN ('error','fatal','data_loss') OR name LIKE '%overrun%' "
    "OR name LIKE '%discard%' OR name LIKE '%lost%') LIMIT 20001",
    "bounds": "SELECT start_ts,end_ts FROM trace_bounds LIMIT 2",
    "clocks": "SELECT snapshot_id,ts,clock_id,clock_name,clock_value FROM clock_snapshot "
    "WHERE clock_id IN (3,6) OR clock_name='BOOTTIME' ORDER BY snapshot_id,clock_id LIMIT 1025",
    "processes": "SELECT upid,pid,uid,name,start_ts,end_ts FROM process "
    "WHERE name='com.suntrail.threejs.diagnostic' LIMIT 20001",
    "frames": "SELECT p.pid,p.uid,p.name,a.layer_name,a.surface_frame_token,"
    "a.display_frame_token,a.ts,a.dur,a.present_type,sf.ts AS sf_ts,"
    "sf.dur AS sf_dur,sf.ts+sf.dur AS sf_present_ts "
    "FROM actual_frame_timeline_slice a JOIN process p USING(upid) "
    "LEFT JOIN actual_frame_timeline_slice sf ON sf.display_frame_token=a.display_frame_token "
    "AND sf.surface_frame_token=0 AND sf.upid IN "
    "(SELECT upid FROM process WHERE name='/system/bin/surfaceflinger') "
    "WHERE p.name='com.suntrail.threejs.diagnostic' ORDER BY a.ts,a.id LIMIT 20001",
}
HEADERS = {
    "errors": ["name", "idx", "value", "severity"],
    "bounds": ["start_ts", "end_ts"],
    "clocks": ["snapshot_id", "ts", "clock_id", "clock_name", "clock_value"],
    "processes": ["upid", "pid", "uid", "name", "start_ts", "end_ts"],
    "frames": ["pid", "uid", "name", "layer_name", "surface_frame_token", "display_frame_token",
               "ts", "dur", "present_type", "sf_ts", "sf_dur", "sf_present_ts"],
}


def digest(file):
    with Path(file).open("rb") as source:
        return hashlib.file_digest(source, "sha256").hexdigest()


def load_helpers():
    pins = json.loads((ROOT / "helper-pins.json").read_text(encoding="utf-8"))
    for pin in pins:
        if digest(BASE / pin["file"]) != pin["sha256"]:
            raise ValueError("Changed accounting helper: " + pin["file"])
    modules = []
    for name, file in (
        ("offline_alignment", "normal-window-local-2026-10-12/alignment.py"),
        ("offline_frame_window", "normal-window-local-2026-10-12/frame_window.py"),
    ):
        spec = importlib.util.spec_from_file_location(name, BASE / file)
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        modules.append(module)
    return *modules, pins


def integer(value):
    if isinstance(value, bool) or not isinstance(value, (str, int)):
        raise ValueError("Exact integer required")
    if isinstance(value, str) and not re.fullmatch(r"-?[0-9]+", value):
        raise ValueError("Exact integer text required")
    return int(value)


def null(value):
    return value is None or value == "[NULL]"


def check_request(request):
    if type(request.get("schema")) is not int or request["schema"] != 1:
        raise ValueError("Offline request schema 1 required")
    if request.get("evidenceKind") not in {"synthetic-fixture", "saved-trace-replay"}:
        raise ValueError("Explicit offline evidence kind required")
    origin = request["declaredOrigin"]
    if origin["variant"] not in {"reference", "candidate"}:
        raise ValueError("Unknown declared variant")
    for field, length in (("sourceRevision", 40), ("APK_SHA256", 64)):
        if not isinstance(origin[field], str) or not re.fullmatch(
            "[0-9a-f]{" + str(length) + "}", origin[field]
        ):
            raise ValueError("Invalid declared provenance: " + field)
    if not isinstance(origin["campaignId"], str) or not origin["campaignId"].strip():
        raise ValueError("Declared campaign identity required")
    trace = request["trace"]
    if not isinstance(trace["sha256"], str) or not re.fullmatch("[0-9a-f]{64}", trace["sha256"]):
        raise ValueError("Trace SHA-256 required")
    for key in ("bootId", "epoch", "hostClockId"):
        if not isinstance(request["window"][key], str) or not request["window"][key].strip():
            raise ValueError("Nonempty window identity required: " + key)
    identity = request["identity"]
    if integer(identity["pid"]) <= 0 or integer(identity["uid"]) <= 0 or identity["name"] != PACKAGE:
        raise ValueError("Diagnostic process identity required")
    if not isinstance(identity["layer"], str) or (
        PACKAGE + "/com.suntrail.threejs.MainActivity"
    ) not in identity["layer"]:
        raise ValueError("Diagnostic activity layer required")


def clock_proof(rows, bounds, alignment):
    if not 4 <= len(rows) <= 1024 or len(bounds) != 1:
        raise ValueError("Clock snapshots and unique trace bounds required")
    low, high = (integer(bounds[0][key]) for key in ("start_ts", "end_ts"))
    outer = alignment["possibleOuterNs"]
    if not 0 <= low <= outer[0] < outer[1] <= high < 2**63:
        raise ValueError("Complete possible window must be inside the trace")
    snapshots = {}
    for row in rows:
        sid, clock = integer(row["snapshot_id"]), integer(row["clock_id"])
        ts, value = integer(row["ts"]), integer(row["clock_value"])
        if sid < 0 or clock not in (3, 6) or not 0 <= ts < 2**63 or not 0 <= value < 2**63:
            raise ValueError("Invalid trace clock")
        if row["clock_name"] != {3: "MONOTONIC", 6: "BOOTTIME"}[clock]:
            raise ValueError("Trace clock identity mismatch")
        sample = snapshots.setdefault(sid, {})
        if clock in sample:
            raise ValueError("Duplicate trace clock sample")
        sample[clock] = (ts, value)
    offsets, boot_times = set(), []
    for sample in snapshots.values():
        if set(sample) != {3, 6} or sample[3][0] != sample[6][0] or sample[6][0] != sample[6][1]:
            raise ValueError("Exact paired BOOTTIME trace domain required")
        offsets.add(sample[6][1] - sample[3][1])
        boot_times.append(sample[6][1])
    if len(offsets) != 1 or len(set(boot_times)) < 2:
        raise ValueError("Suspend/clock-offset variation or missing evidence")
    if min(boot_times) > outer[0] or max(boot_times) < outer[1]:
        raise ValueError("Trace snapshots must bracket the possible window")
    return dict(
        clockName="BOOTTIME", clockId=6, snapshotCount=len(snapshots),
        maxTraceClockDifferenceNs=0, suspendObserved=False,
        suspendEvidenceScope="No offset variation in the supplied paired snapshots",
        physicalPrecisionAndDriftMeasured=False, nativeAlignmentQualified=False,
    )


def analyze(request, query):
    """Pure orchestration over query results; all native admissions remain false."""
    check_request(request)
    alignment_module, frame_module, pins = load_helpers()
    alignment = alignment_module.align(request["anchors"], request["window"], request["policy"])
    errors = query("errors", QUERIES["errors"])
    if errors:
        raise ValueError("Trace contains errors/loss/discards")
    clock = clock_proof(query("clocks", QUERIES["clocks"]), query("bounds", QUERIES["bounds"]), alignment)
    processes = query("processes", QUERIES["processes"])
    if len(processes) != 1:
        raise ValueError("Unique Diagnostic process instance required")
    process, identity = processes[0], request["identity"]
    if any(integer(process[key]) != integer(identity[key]) for key in ("pid", "uid")) or process["name"] != PACKAGE:
        raise ValueError("Trace process does not match declared identity")
    if integer(process["upid"]) <= 0:
        raise ValueError("Invalid process instance")
    outer = alignment["possibleOuterNs"]
    if not null(process["start_ts"]) and not 0 <= integer(process["start_ts"]) <= outer[0]:
        raise ValueError("Invalid process start or process starts inside the possible window")
    if not null(process["end_ts"]) and not outer[1] <= integer(process["end_ts"]) < 2**63:
        raise ValueError("Invalid process end or process ends inside the possible window")
    rows = query("frames", QUERIES["frames"])
    if not 0 < len(rows) <= MAX_ROWS:
        raise ValueError("Missing or over-budget frame rows")
    for row in rows:
        fields = ["ts", "dur", "surface_frame_token"]
        if row["present_type"] != "Dropped Frame":
            fields += ["display_frame_token", "sf_ts", "sf_dur", "sf_present_ts"]
        if any(not 0 <= integer(row[key]) < 2**63 for key in fields):
            raise ValueError("Frame integer outside trace range")
        if integer(row["ts"]) + integer(row["dur"]) >= 2**63:
            raise ValueError("App frame completion outside trace range")
    presentations = frame_module.account_bounds(rows, identity, alignment, clock, errors)
    return dict(
        schema=1, status="analyzed-under-declared-clock-contract",
        evidenceKind=request["evidenceKind"], declaredOrigin=request["declaredOrigin"],
        declaredOriginIndependentlyVerified=False, identity=identity,
        processLifetimeEvidence={key: process[key] for key in ("upid", "start_ts", "end_ts")},
        processLifetimeFullyObserved=not null(process["start_ts"]) and not null(process["end_ts"]),
        policy=request["policy"], alignment=alignment, traceClock=clock,
        presentations=presentations, helperSources=pins,
        p95Scope="Separate inner/outer descriptive p95 values; not bounds on the true-window p95",
        nativeExecutionReady=False, nativeAlignmentQualified=False,
        methodAdmitted=False, performanceQualified=False, memoryComparisonAdmitted=False,
        FPSGain=None, GPUTime=None, phoneAccess=False,
    )


def read_json(path):
    def unique(pairs):
        result = {}
        for key, value in pairs:
            if key in result:
                raise ValueError("Duplicate JSON key: " + key)
            result[key] = value
        return result
    return json.loads(Path(path).read_text(encoding="utf-8"), object_pairs_hook=unique)


def write_json(path, value):
    with Path(path).open("x", encoding="utf-8", newline="\n") as stream:
        json.dump(value, stream, indent=2, allow_nan=False)
        stream.write("\n")


def execute(request_path, output_path):
    """Explicit offline invocation. Exclusive outputs preserve failures and old evidence."""
    output = Path(output_path)
    output.mkdir(parents=False, exist_ok=False)
    phase = "request"
    try:
        source = Path(request_path).resolve()
        source_hash = digest(source)
        request = read_json(source)
        check_request(request)
        phase = "provenance"
        trace = (source.parent / request["trace"]["file"]).resolve()
        if not 0 < trace.stat().st_size <= MAX_TRACE_BYTES or digest(trace) != request["trace"]["sha256"]:
            raise ValueError("Trace size/hash mismatch")
        if digest(PROCESSOR) != PROCESSOR_SHA:
            raise ValueError("Pinned offline trace processor required")
        write_json(output / "input-pins.json", dict(
            requestSHA256=source_hash, traceSHA256=digest(trace),
            traceBytes=trace.stat().st_size, processorSHA256=PROCESSOR_SHA,
        ))

        def query(label, sql):
            nonlocal phase
            phase = "query:" + label
            (output / (label + ".sql")).write_text(sql + "\n", encoding="utf-8")
            csv_path = output / (label + ".csv")
            with csv_path.open("xb") as stdout, (output / (label + ".log")).open("xb") as stderr:
                result = subprocess.run([str(PROCESSOR), "query", str(trace), sql],
                                        stdout=stdout, stderr=stderr, timeout=30)
            if result.returncode or csv_path.stat().st_size > MAX_OUTPUT_BYTES:
                raise ValueError("Failed or over-budget trace query: " + label)
            reader = csv.DictReader(io.StringIO(csv_path.read_text(encoding="utf-8")))
            if reader.fieldnames != HEADERS[label]:
                raise ValueError("Invalid query CSV header")
            rows = list(reader)
            if any(None in row or None in row.values() for row in rows):
                raise ValueError("Incomplete query CSV row")
            phase = "admission-after:" + label
            return rows

        result = analyze(request, query)
        if digest(trace) != request["trace"]["sha256"] or digest(source) != read_json(output / "input-pins.json")["requestSHA256"]:
            raise ValueError("Offline input changed during analysis")
        if digest(PROCESSOR) != PROCESSOR_SHA:
            raise ValueError("Offline trace processor changed during analysis")
        result["inputPins"] = read_json(output / "input-pins.json")
        result["querySHA256"] = {label: hashlib.sha256(sql.encode()).hexdigest() for label, sql in QUERIES.items()}
        write_json(output / "analysis.json", result)
        return result
    except Exception as error:
        write_json(output / "refusal.json", dict(
            status="refused", phase=phase, errorType=type(error).__name__, error=str(error),
            nativeExecutionReady=False, performanceQualified=False, memoryComparisonAdmitted=False,
        ))
        raise


if __name__ == "__main__":
    if len(sys.argv) != 3:
        raise SystemExit("Usage: python -B analyze.py request.json NEW_OUTPUT_DIRECTORY")
    report = execute(sys.argv[1], sys.argv[2])
    print(json.dumps({"status": report["status"], "nativeExecutionReady": False}))
