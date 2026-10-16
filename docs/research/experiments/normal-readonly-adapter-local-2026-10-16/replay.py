"""Consume local executable fixtures and archived parser inputs only, never SDK ADB."""

import json
import sys
import time
import adapter
import session
from test_adapter import CannedTransport, responses


def main():
    target = adapter.ROOT / "qualified-local"
    target.mkdir(exist_ok=False)
    (adapter.ROOT / "responses.json").write_text(json.dumps(responses(), indent=2) + "\n", encoding="utf-8")
    outcomes = []
    for name, serial in [("read", "SIMULATED"), ("timeout", "TIMEOUT"), ("overflow", "OVERFLOW"), ("nonzero", "ERROR")]:
        sink = adapter.Evidence(target / name)
        transport = adapter.ReadOnlyTransport(sink, mode="simulation", serial=serial,
                                             simulation_prefix=[sys.executable, adapter.ROOT / "fake_adb.py"])
        error = None
        try:
            transport.read("boot", deadline_ns=time.perf_counter_ns() + (300_000_000 if name == "timeout" else adapter.NS))
        except (ValueError, TimeoutError) as caught:
            error = type(caught).__name__
        receipt = json.loads((sink.folder / "command-0001-receipt.json").read_text(encoding="utf-8"))
        assert receipt["status"] == ("read" if name == "read" else "refused")
        assert receipt["directChildStopped"] and receipt["allPipeReadersStopped"]
        assert not receipt["deviceAccessAttempted"]
        outcomes.append(dict(case=name, errorType=error, status=receipt["status"],
                             stdoutBytes=receipt["stdout"]["bytes"], childAndPipeReadersStopped=True))
    sink = adapter.Evidence(target / "pss-synthetic")
    transport = CannedTransport()
    transport.evidence, transport.mode, transport.serial = sink, "simulation", "SIMULATED"
    ticks = [0]
    def wait(due):
        ticks[0] = due
    report = session.sample_selected_processes(transport, 10469, now_ns=lambda: ticks[0], wait_until_ns=wait)
    assert len(report["result"]["rounds"]) == 6
    old = adapter.ROOT.parent / "solar-envelope-measurement-v2-a53-2026-10-09"
    archive = old / "native-v1-grindelwald-a/memory-settled-1.json"
    raw = json.loads(archive.read_text(encoding="utf-8"))
    before = adapter.discover(raw["processesBefore"], raw["services"], 10469)
    after = adapter.discover(raw["processesAfter"], raw["servicesAfter"], 10469)
    assert before == after and [p["pid"] for p in before] == [21495, 21535]
    result = dict(
        evidenceKind="local-executable-simulation-and-archived-parser-inputs",
        transportOutcomes=outcomes, syntheticPSSRounds=6,
        archivedSource=dict(file=str(archive.relative_to(adapter.ROOT.parent)), sha256=adapter.sha(archive.read_bytes())),
        archivedSelectedProcesses=before, archivedBeforeAfterBindingsMatch=True,
        archivedStartTicksValidated=False, historicalResultReclassified=False,
        SDKAdbExecuted=False, phoneAccess=False, nativeExecutionReady=False,
        independentPSSAttributionQualified=False, samplingCostQualified=False,
        memoryComparisonAdmitted=False, performanceQualified=False,
    )
    with (adapter.ROOT / "qualification-local.json").open("x", encoding="utf-8") as output:
        json.dump(result, output, indent=2)
        output.write("\n")
    print(json.dumps(dict(localSubprocessCases=4, syntheticPSSRounds=6, archivedBindingSnapshots=2, SDKAdbExecuted=False)))


if __name__ == "__main__":
    main()
