"""Explicit PSS session wiring. No main entry point and no device access on import."""

from pathlib import Path
import importlib.util
import json
import time
import adapter

ROOT = Path(__file__).resolve().parent


def collectors():
    pins = json.loads((ROOT / "collector-pins.json").read_text(encoding="utf-8"))
    for pin in pins:
        if adapter.sha((ROOT.parent / pin["file"]).read_bytes()) != pin["sha256"]:
            raise ValueError("Collection helper changed")
    source = ROOT.parent / "normal-clock-pss-local-2026-10-16/collectors.py"
    spec = importlib.util.spec_from_file_location("pinned_pss_collectors", source)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def sample_selected_processes(transport, expected_app_uid, *, now_ns=None, wait_until_ns=None):
    """Future driver call only. All native/cost/attribution admissions remain false."""
    if transport.mode == "device" and (now_ns is not None or wait_until_ns is not None):
        raise ValueError("Injected clocks/waits forbidden in device mode")
    now = now_ns or time.perf_counter_ns

    def wait(due):
        time.sleep(max(0, (due - time.perf_counter_ns()) / adapter.NS))

    sleeper = wait_until_ns or wait
    sink = transport.evidence
    readers = adapter.AndroidReaders(transport, expected_app_uid)
    try:
        sink.json("session-intent.json", dict(
            mode=transport.mode, expectedAppUID=expected_app_uid, declaredSerial=transport.serial,
            samplingCostQualified=False, nativeExecutionReady=False,
        ))
        helper = collectors()
        result = helper.collect_pss(readers.members, readers.meminfo, now, sleeper, sink.event)
        report = dict(status="selected-process-series-recorded", result=result,
                      deviceAccessAttempted=transport.mode == "device" and transport.calls > 0,
                      nativeExecutionReady=False, samplingCostQualified=False,
                      independentPSSAttributionQualified=False, memoryComparisonAdmitted=False,
                      performanceQualified=False)
        sink.publish("session-result.json", report)
        return report
    except BaseException as error:
        transport.failed = True
        report = dict(status="refused", errorType=type(error).__name__, error=str(error),
                      partial=getattr(error, "partial", None),
                      deviceAccessAttempted=transport.mode == "device" and transport.calls > 0,
                      nativeExecutionReady=False, samplingCostQualified=False,
                      memoryComparisonAdmitted=False, performanceQualified=False)
        try:
            sink.json("session-refusal.json", report)
        except Exception as preservation_error:
            raise BaseExceptionGroup("Session failed and refusal could not be preserved", [error, preservation_error]) from preservation_error
        raise
