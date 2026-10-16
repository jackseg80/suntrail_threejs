"""One local replay: saved parser compatibility plus synthetic preparation fixtures."""

import hashlib
import json
import collectors as c
from test_collectors import FakePss, clock_fixture, make_clock

OUTPUT = c.ROOT / "replay-final"


def save(name, data):
    with (OUTPUT / name).open("x", encoding="utf-8", newline="\n") as stream:
        json.dump(data, stream, indent=2, allow_nan=False)
        stream.write("\n")


def main():
    OUTPUT.mkdir(exist_ok=False)
    old = c.ROOT.parent / "solar-envelope-measurement-v2-a53-2026-10-09"
    files = [old / "memory-attribution.json"] + [old / "native-v1-grindelwald-a" / ("memory-settled-" + str(i) + ".json") for i in (1, 2)]
    pins = [dict(file=str(file.relative_to(c.ROOT.parent)), sha256=hashlib.sha256(file.read_bytes()).hexdigest()) for file in files]
    previous = json.loads(files[0].read_text(encoding="utf-8"))
    totals = []
    for source, saved in zip(files[1:], previous["samples"]):
        raw = json.loads(source.read_text(encoding="utf-8"))
        names = {int(saved["mainPid"]): c.PACKAGE, **{int(row["pid"]): row["name"] for row in saved["rendererBindings"]}}
        parsed = [c.parse_meminfo(row["raw"], dict(pid=row["pid"], name=names[int(row["pid"])])) for row in raw["samples"]]
        total = sum(row["pssKiB"] for row in parsed)
        assert total == saved["sumPssKiB"]
        totals.append(dict(source=source.name, samples=parsed, selectedProcessSumPssKiB=total))
    for file, pin in zip(files, pins):
        assert hashlib.sha256(file.read_bytes()).hexdigest() == pin["sha256"]
    save("archived-parser-replay.json", dict(
        sources=pins, parserResults=totals, onlyParserCompatibility=True,
        historicalAttributionReclassified=False, historicalPlateauAnalyzed=False,
        nativeExecutionReady=False, memoryComparisonAdmitted=False, phoneAccess=False,
    ))
    fake = FakePss()
    result = fake.collect()
    save("synthetic-pss.json", dict(evidenceKind="synthetic-callback-fixture", result=result, rawEvidenceEvents=fake.events))
    rows, window = clock_fixture()
    clock = make_clock(rows)
    clock.take("before")
    clock.take("after")
    policy = dict(browserPrecisionNs="2000000", maxRelativeDriftPpm="100")
    save("synthetic-clock.json", dict(evidenceKind="synthetic-callback-fixture", window=window, policy=policy, result=clock.finish(window, policy)))
    print(json.dumps(dict(archivedMeminfoTexts=sum(len(row["samples"]) for row in totals), syntheticPssRounds=len(result["rounds"]), syntheticClockAnchors=8, nativeExecutionReady=False)))


if __name__ == "__main__":
    main()
