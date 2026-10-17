from decimal import Decimal
import copy
import unittest
from analyze import analyze, marker_query, micros_to_ns, MAX_EVENTS

LABEL = "suntrail-capture-local-unit"


def fixture():
    events = [dict(name=LABEL + suffix, ph="I", s="t", cat="blink.user_timing", pid=3, tid=7, ts=ts, tts=tts) for suffix, ts, tts in [("-start", 100, 10), ("-end", 120, 22)]]
    return dict(traceEvents=events), dict(label=LABEL, completion=dict(dataLossOccurred=False, traceFormat="json", streamCompression="none"))


class MarkerTests(unittest.TestCase):
    def test_recorded_deltas_are_not_exact_internal_snapshot_cost(self):
        trace, receipt = fixture()
        result = analyze(trace, receipt)
        self.assertEqual([result["recordedWallDeltaNs"], result["recordedThreadClockDeltaNs"], result["recordedRemainderNs"]], [20000, 12000, 8000])
        self.assertIsNone(result["internalSnapshotCpuNs"])
        for field in ["nativeCostAdmitted", "nativeExecutionReady", "physicalClockBoundsQualified", "instrumentationCostQualified", "schedulerCauseAttributed"]:
            self.assertIs(result[field], False)

    def test_one_or_both_missing_thread_clocks_mean_unknown_not_zero(self):
        for indices in [(0,), (1,), (0, 1)]:
            trace, receipt = fixture()
            for index in indices:
                del trace["traceEvents"][index]["tts"]
            result = analyze(trace, receipt)
            self.assertIsNone(result["recordedThreadClockDeltaNs"])
            self.assertIsNone(result["recordedRemainderNs"])

    def test_duplicate_or_missing_markers_refuse(self):
        for mode in ["missing", "duplicate"]:
            trace, receipt = fixture()
            if mode == "missing":
                trace["traceEvents"].pop()
            else:
                trace["traceEvents"].append(copy.deepcopy(trace["traceEvents"][0]))
            with self.assertRaises(ValueError):
                analyze(trace, receipt)

    def test_wrong_thread_phase_scope_or_category_refuse(self):
        for field, value in [("pid", 4), ("tid", 8), ("ph", "R"), ("s", "p"), ("cat", "other"), ("tid", True)]:
            trace, receipt = fixture(); trace["traceEvents"][1][field] = value
            with self.assertRaises(ValueError):
                analyze(trace, receipt)

    def test_loss_missing_loss_flag_and_wrong_stream_format_refuse(self):
        for field, value in [("dataLossOccurred", True), ("dataLossOccurred", None), ("traceFormat", "proto"), ("streamCompression", "gzip")]:
            trace, receipt = fixture(); receipt["completion"][field] = value
            with self.assertRaises(ValueError):
                analyze(trace, receipt)

    def test_exact_microseconds_include_fractional_nanoseconds_and_big_integers(self):
        self.assertEqual(micros_to_ns(Decimal("9007199254740.999")), 9007199254740999)
        self.assertEqual(micros_to_ns(Decimal("1.001")), 1001)
        for value in [1.0, True, "1", -1, Decimal("0.0001"), Decimal("NaN")]:
            with self.assertRaises(ValueError):
                micros_to_ns(value)

    def test_wall_or_thread_clock_regression_and_overwide_bracket_refuse(self):
        for field, value in [("ts", 99), ("ts", 100_101), ("tts", 9), ("tts", 40)]:
            trace, receipt = fixture(); trace["traceEvents"][1][field] = value
            with self.assertRaises(ValueError):
                analyze(trace, receipt)

    def test_event_limit_and_inputs_are_not_mutated(self):
        trace, receipt = fixture(); before = copy.deepcopy((trace, receipt))
        analyze(trace, receipt)
        self.assertEqual((trace, receipt), before)
        trace["traceEvents"] = [{}] * (MAX_EVENTS + 1)
        with self.assertRaises(ValueError):
            analyze(trace, receipt)

    def test_queries_reject_labels_that_could_change_sql(self):
        self.assertIn("LIMIT 3", marker_query(LABEL))
        for value in ["x' OR 1=1", None, "suntrail-capture-local-" + "a" * 49]:
            with self.assertRaises(ValueError):
                marker_query(value)

    def test_zero_recorded_delta_never_becomes_zero_internal_cost(self):
        trace, receipt = fixture(); trace["traceEvents"][1]["tts"] = 10
        result = analyze(trace, receipt)
        self.assertEqual(result["recordedThreadClockDeltaNs"], 0)
        self.assertTrue(result["recordedZeroIsNotZeroCpuProof"])
        self.assertIsNone(result["internalSnapshotCpuNs"])

    def test_missing_or_wrongly_typed_container_fields_refuse(self):
        for trace, receipt in [([], {}), ({}, {}), ({}, dict(label=LABEL, completion=[]))]:
            with self.assertRaises(ValueError):
                analyze(trace, receipt)


if __name__ == "__main__":
    unittest.main(verbosity=2)
