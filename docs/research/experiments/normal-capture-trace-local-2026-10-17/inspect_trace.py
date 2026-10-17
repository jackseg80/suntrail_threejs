from pathlib import Path
from decimal import Decimal
import csv
import hashlib
import io
import json
import subprocess
from analyze import analyze, marker_query

ROOT = Path(__file__).resolve().parent
PROCESSOR = ROOT.parent / "solar-envelope-measurement-a53-2026-10-09/trace_processor_shell.exe"
PROCESSOR_SHA = "adfa6bad3d72be3ba9b83fa2b17b69fa13b3ab1cad0f42e52b86188bd5f0f997"


def digest(file):
    with file.open("rb") as source:
        return hashlib.file_digest(source, "sha256").hexdigest()


def main():
    trace_file = ROOT / "capture.trace.json"
    receipt = json.loads((ROOT / "collection.json").read_text(encoding="utf-8"))
    if not 0 < trace_file.stat().st_size <= 4 * 1024 * 1024 or digest(trace_file) != receipt["traceSHA256"] or digest(PROCESSOR) != PROCESSOR_SHA:
        raise ValueError("Pinned bounded trace and processor required")
    trace = json.loads(trace_file.read_text(encoding="utf-8"), parse_float=Decimal)
    result = analyze(trace, receipt)
    query = marker_query(receipt["label"])
    (ROOT / "markers.sql").write_text(query + "\n", encoding="utf-8")
    with (ROOT / "markers.csv").open("xb") as stdout, (ROOT / "markers-query.log").open("xb") as stderr:
        done = subprocess.run([str(PROCESSOR), "query", str(trace_file), query], stdout=stdout, stderr=stderr, timeout=15)
    if done.returncode or (ROOT / "markers.csv").stat().st_size > 32768:
        raise ValueError("Marker query failed or exceeded budget")
    rows = list(csv.DictReader(io.StringIO((ROOT / "markers.csv").read_text(encoding="utf-8"))))
    if len(rows) != 2:
        raise ValueError("Processor did not identify exactly two markers")
    for marker, row in zip(result["markers"], rows):
        if row["name"] != marker["name"] or int(row["ts"]) != marker["tsNs"] or int(row["tid"]) != marker["tid"] or int(row["pid"]) != marker["pid"]:
            raise ValueError("Raw/processor marker identity or timestamp mismatch")
        cpu = None if row["thread_ts"] == "[NULL]" else int(row["thread_ts"])
        if cpu != marker["threadTsNs"]:
            raise ValueError("Raw/processor thread timestamp mismatch")
    if digest(trace_file) != receipt["traceSHA256"] or digest(PROCESSOR) != PROCESSOR_SHA:
        raise ValueError("Pinned inputs changed")
    result.update(traceSHA256=receipt["traceSHA256"], processorSHA256=PROCESSOR_SHA, rawAndProcessorMarkersAgree=True, processorRows=rows, phoneAccess=False)
    with (ROOT / "analysis.json").open("x", encoding="utf-8") as output:
        json.dump(result, output, indent=2); output.write("\n")
    print(json.dumps(dict(recordedBracketWallNs=result["recordedWallDeltaNs"], recordedBracketThreadClockNs=result["recordedThreadClockDeltaNs"], exactInternalCpuCost=None, rawAndProcessorAgree=True)))


if __name__ == "__main__":
    main()
