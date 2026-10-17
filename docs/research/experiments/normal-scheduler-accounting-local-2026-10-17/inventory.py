"""Read only the previously pinned trace; never records or accesses a phone."""

from pathlib import Path
import csv
import hashlib
import io
import json
import subprocess
from account import slices_query

ROOT = Path(__file__).resolve().parent
BASE = ROOT.parent
TRACE = BASE / "solar-envelope-measurement-v2-a53-2026-10-09/native-v1-grindelwald-a/frames.pftrace"
TRACE_SHA = "4ab66268b40c343a6c1980f9a61385c77df19077206d561d0caab88935a61d42"
PROCESSOR = BASE / "solar-envelope-measurement-a53-2026-10-09/trace_processor_shell.exe"
PROCESSOR_SHA = "adfa6bad3d72be3ba9b83fa2b17b69fa13b3ab1cad0f42e52b86188bd5f0f997"
QUERIES = {
    "inventory": "SELECT (SELECT count(*) FROM sched) AS sched_rows,"
                 "(SELECT count(*) FROM thread_state) AS thread_state_rows,"
                 "(SELECT count(*) FROM ftrace_event) AS ftrace_rows",
    "diagnostic_threads": "SELECT p.pid,p.uid,count(DISTINCT t.utid) AS thread_count,count(s.id) AS sched_rows "
                          "FROM thread t JOIN process p USING(upid) LEFT JOIN sched s USING(utid) "
                          "WHERE p.name='com.suntrail.threejs.diagnostic' "
                          "GROUP BY p.upid ORDER BY p.upid LIMIT 3",
    "bounded_query_schema": slices_query(1, dict(startMinNs=1, startMaxNs=2, endMinNs=8, endMaxNs=9, clockDomain="trace_processor")),
}


def digest(file):
    with file.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def main():
    if not 0 < TRACE.stat().st_size <= 128 * 1024 * 1024:
        raise ValueError("Historical trace size budget exceeded")
    if digest(TRACE) != TRACE_SHA or digest(PROCESSOR) != PROCESSOR_SHA:
        raise ValueError("Historical trace or processor pin mismatch")
    target = ROOT / "historical-inventory"
    target.mkdir(exist_ok=False)
    results = {}
    for label, sql in QUERIES.items():
        (target / (label + ".sql")).write_text(sql + "\n", encoding="utf-8")
        with (target / (label + ".csv")).open("xb") as stdout, (target / (label + ".log")).open("xb") as stderr:
            completed = subprocess.run([str(PROCESSOR), "query", str(TRACE), sql], stdout=stdout, stderr=stderr, timeout=15)
        if completed.returncode:
            raise ValueError("Pinned historical query failed: " + label)
        output = target / (label + ".csv")
        if output.stat().st_size > 65536:
            raise ValueError("Query output budget exceeded")
        rows = list(csv.DictReader(io.StringIO(output.read_text(encoding="utf-8"))))
        if len(rows) > 64:
            raise ValueError("Historical inventory row budget exceeded")
        results[label] = dict(rows=rows, csvSHA256=digest(output))
    if digest(TRACE) != TRACE_SHA or digest(PROCESSOR) != PROCESSOR_SHA:
        raise ValueError("Pinned inputs changed during queries")
    summary = dict(
        sourceTrace=str(TRACE.relative_to(BASE)), sourceTraceSHA256=TRACE_SHA,
        processorSHA256=PROCESSOR_SHA, queries=results,
        exampleQueryOnlyChecksSchema=True, actualCaptureWindowSelected=False,
        historicalResultReclassified=False, campaignRelaunched=False,
        traceCompletenessQualified=False, nativeCostAdmitted=False,
        performanceQualified=False, nativeExecutionReady=False, phoneAccess=False,
    )
    with (ROOT / "historical-inventory.json").open("x", encoding="utf-8") as output:
        json.dump(summary, output, indent=2)
        output.write("\n")
    print(json.dumps(dict(inventory=results["inventory"]["rows"], realCaptureWindowSelected=False, phoneAccess=False)))


if __name__ == "__main__":
    main()
