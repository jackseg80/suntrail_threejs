"""Query compatibility against an unchanged archived trace, no historical admission."""

from pathlib import Path
import csv
import io
import subprocess
import analyze

ROOT = analyze.ROOT
TRACE = analyze.BASE / "solar-envelope-measurement-v2-a53-2026-10-09/native-v1-grindelwald-a/frames.pftrace"


def main():
    target = ROOT / "historical-schema-smoke"
    target.mkdir(exist_ok=False)
    trace_hash = analyze.digest(TRACE)
    if analyze.digest(analyze.PROCESSOR) != analyze.PROCESSOR_SHA:
        raise ValueError("Processor hash mismatch")
    results = {}
    for label, sql in analyze.QUERIES.items():
        (target / (label + ".sql")).write_text(sql + "\n", encoding="utf-8")
        with (target / (label + ".csv")).open("xb") as stdout, (target / (label + ".log")).open("xb") as stderr:
            process = subprocess.run([str(analyze.PROCESSOR), "query", str(TRACE), sql], stdout=stdout, stderr=stderr, timeout=30)
        if process.returncode:
            raise ValueError("Historical schema query failed: " + label)
        raw = (target / (label + ".csv")).read_text(encoding="utf-8")
        rows = list(csv.DictReader(io.StringIO(raw)))
        results[label] = dict(rows=len(rows), csvSHA256=analyze.digest(target / (label + ".csv")))
    assert analyze.digest(TRACE) == trace_hash
    analyze.write_json(ROOT / "historical-schema-smoke.json", dict(
        sourceTrace=str(TRACE.relative_to(analyze.BASE)), sourceTraceSHA256=trace_hash,
        processorSHA256=analyze.PROCESSOR_SHA, queries=results,
        onlyQuerySchemaCompatibility=True, windowAnalyzed=False,
        historicalResultReclassified=False, campaignRelaunched=False,
        nativeExecutionReady=False, performanceQualified=False, memoryComparisonAdmitted=False,
    ))
    print({label: result["rows"] for label, result in results.items()})


if __name__ == "__main__":
    main()
