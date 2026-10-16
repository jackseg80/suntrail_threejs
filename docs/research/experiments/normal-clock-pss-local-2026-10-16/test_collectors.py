"""Local deterministic tests; readers are synthetic, no phone or real waiting."""

from copy import deepcopy
import importlib.util
import unittest
from unittest.mock import patch
import collectors as c


def processes():
    return dict(bootId="boot", processes=[
        dict(pid=12, uid=10469, startTicks=100, role="main", name=c.PACKAGE),
        dict(pid=13, uid=99126, startTicks=200, role="renderer", name="com.google.android.webview:sandboxed_process0:service:0"),
    ])


def meminfo(pid, value, name=None):
    name = name or next(p["name"] for p in processes()["processes"] if p["pid"] == pid)
    return f"** MEMINFO in pid {pid} [{name}] **\n  TOTAL {value} 10 20\n TOTAL PSS: {value}  TOTAL RSS: 123456  TOTAL SWAP PSS: 30\n"


class FakePss:
    def __init__(self, values=None):
        self.time, self.round, self.events = 0, -1, []
        self.values = values or [(100000, 50000)] * 60
        self.snapshot = processes()
        self.read_cost, self.membership_cost, self.emit_cost = 5_000_000, 1_000_000, 1000

    def now(self):
        return self.time

    def wait(self, due):
        self.round += 1
        self.time = max(self.time, due)

    def members(self):
        self.time += self.membership_cost
        return deepcopy(self.snapshot)

    def read(self, pid):
        self.time += self.read_cost
        return meminfo(pid, self.values[self.round][0 if pid == 12 else 1])

    def emit(self, event):
        self.time += self.emit_cost
        self.events.append(deepcopy(event))

    def collect(self):
        return c.collect_pss(self.members, self.read, self.now, self.wait, self.emit)


def clock_fixture():
    rows = []
    for phase, base in [("before", 500_000_000), ("after", 31_500_000_000)]:
        for i in range(4):
            host = base + 1_000_000_000 + i * 20_000_000
            kind = "browser" if i % 2 == 0 else "boot"
            value = dict(epoch="epoch", clock="performance.now", nowMs=(host - 1_000_000_000) / 1_000_000) if kind == "browser" else dict(
                bootId="boot", raw=f'{(host + 99_000_000_000) // c.NS}.{((host + 99_000_000_000) // 10_000_000) % 100:02d} 2.00\n')
            rows.append(dict(kind=kind, phase=phase, low=host - 1_000_000, high=host + 1_000_000, value=value))
    window = dict(clock="performance.now", epoch="epoch", hostClockId="host", bootId="boot", startMs=1000,
                  endMs=31000, firstSubmissionMs=1001, lastSubmissionMs=30999, completed=True, faults=0,
                  submissionCount=100, hostBeginLowNs="1999000000", hostEndHighNs="32001000000")
    return rows, window


def make_clock(rows):
    ticks = iter(v for row in rows for v in (row["low"], row["high"]))
    browser = iter(row["value"] for row in rows if row["kind"] == "browser")
    boot = iter(row["value"] for row in rows if row["kind"] == "boot")
    return c.ClockAnchors(lambda: next(browser), lambda: next(boot), lambda: next(ticks), host_clock_id="host", epoch="epoch", boot_id="boot")


class ClockTests(unittest.TestCase):
    def test_collected_anchors_feed_real_alignment_with_no_physical_claim(self):
        rows, window = clock_fixture()
        clock = make_clock(rows)
        clock.take("before")
        clock.take("after")
        result = clock.finish(window, dict(browserPrecisionNs="2000000", maxRelativeDriftPpm="100"))
        self.assertEqual(len(result["anchors"]), 8)
        self.assertLessEqual(result["alignment"]["possibleOuterNs"][0], 101_000_000_000)
        self.assertGreaterEqual(result["alignment"]["possibleOuterNs"][1], 131_000_000_000)
        self.assertFalse(result["physicalPrecisionAndDriftMeasured"])
        self.assertFalse(result["nativeExecutionReady"])

    def test_returned_records_cannot_mutate_captured_evidence(self):
        rows, _ = clock_fixture()
        clock = make_clock(rows)
        returned = clock.take("before")
        returned[0]["value"]["epoch"] = "corrupt"
        rows[0]["value"]["epoch"] = "later-mutation"
        self.assertEqual(clock.records[0]["value"]["epoch"], "epoch")

    def test_wrong_epoch_boot_domain_bracket_or_quantization_stops_and_preserves(self):
        for kind, key, value in [("browser", "epoch", "other"), ("browser", "clock", "Date.now"), ("browser", "nowMs", float("nan")), ("boot", "bootId", "other"), ("boot", "raw", "1.001 2.00")]:
            rows, _ = clock_fixture()
            next(r for r in rows if r["kind"] == kind)["value"][key] = value
            clock = make_clock(rows)
            with self.subTest(key=key), self.assertRaises(c.CollectionRefused) as caught:
                clock.take("before")
            self.assertTrue(caught.exception.partial)
            with self.assertRaises(c.CollectionRefused):
                clock.take("before")
        for low, high in [(5, 4), (1, 250_000_002)]:
            rows, _ = clock_fixture()
            rows[0].update(low=low, high=high)
            with self.assertRaises(c.CollectionRefused):
                make_clock(rows).take("before")

    def test_missing_phases_and_read_error_do_not_invent_a_bracket(self):
        rows, window = clock_fixture()
        clock = make_clock(rows)
        with self.assertRaises(c.CollectionRefused):
            clock.take("after")
        clock = make_clock(rows)
        with self.assertRaises(c.CollectionRefused):
            clock.finish(window, {})
        with self.assertRaises(c.CollectionRefused):
            clock.take("before")
        clock = c.ClockAnchors(lambda: (_ for _ in ()).throw(OSError("read failed")), lambda: None, lambda: 4,
                               host_clock_id="host", epoch="epoch", boot_id="boot")
        with self.assertRaises(c.CollectionRefused) as caught:
            clock.take("before")
        self.assertIsNone(caught.exception.partial[0]["hostEndNs"])
        self.assertIsInstance(caught.exception.__cause__, OSError)

    def test_mismatched_window_identity_and_60seconds_refused(self):
        for field, value in [("bootId", "other"), ("hostClockId", "other"), ("epoch", "other"), ("endMs", 61000)]:
            rows, window = clock_fixture()
            clock = make_clock(rows)
            clock.take("before")
            clock.take("after")
            window[field] = value
            with self.assertRaises(c.CollectionRefused):
                clock.finish(window, dict(browserPrecisionNs="2000000", maxRelativeDriftPpm="100"))


class PssTests(unittest.TestCase):
    def test_six_stable_samples_stream_raw_and_never_claim_app_total_or_neutrality(self):
        fake = FakePss()
        result = fake.collect()
        self.assertEqual(result["plateau"]["sampleCount"], 6)
        self.assertEqual(len(result["rounds"]), 6)
        self.assertEqual(result["maxObservedSelectedProcessSumPssKiB"], 150000)
        self.assertEqual(len([e for e in fake.events if e["kind"] == "meminfo-raw"]), 12)
        for key in ["appTotalPssQualified", "simultaneousPSS", "membershipIndependentlyQualified", "preparationNeutralityQualified", "samplingCostQualified", "peakPssQualified", "nativeExecutionReady", "memoryComparisonAdmitted", "directDeviceIO", "callbackExecutionEnvironmentVerified"]:
            self.assertIs(result[key], False, key)
        self.assertIsNone(result["phoneAccess"])

    def test_pss_is_not_rss_or_swap_and_conflicting_malformed_totals_refused(self):
        identity = processes()["processes"][0]
        raw = meminfo(12, 12345)
        self.assertEqual(c.parse_meminfo(raw, identity)["pssKiB"], 12345)
        for changed in [raw.replace("TOTAL PSS:", "UNKNOWN:"), raw + raw, raw.replace("TOTAL PSS: 12345", "TOTAL PSS: 12346"), raw.replace("TOTAL PSS: 12345", "TOTAL PSS: 12345.5"), raw.replace("pid 12", "pid 13"), raw.replace(c.PACKAGE, "other"), meminfo(12, 0), "x" * 65537]:
            with self.subTest(raw=changed[:60]), self.assertRaises(ValueError):
                c.parse_meminfo(changed, identity)
        fake = FakePss()
        with self.assertRaises(c.CollectionRefused):
            c.collect_pss(fake.members, lambda pid: "X" * 65537, fake.now, fake.wait, fake.emit)
        self.assertFalse(any(e["kind"] == "meminfo-raw" for e in fake.events))

    def test_missing_renderer_duplicate_pid_unsupported_role_and_identity_refused(self):
        original = processes()
        variants = [{**original, "processes": original["processes"][:1]}, {**original, "processes": original["processes"] * 2}]
        for key, value in [("pid", True), ("uid", 0), ("startTicks", 0), ("role", "shared-gpu"), ("name", "unrelated")]:
            changed = deepcopy(original)
            changed["processes"][1][key] = value
            variants.append(changed)
        for snapshot in variants:
            with self.assertRaises(ValueError):
                c.membership(snapshot)

    def test_process_start_ticks_boot_or_membership_change_stops_without_zero_total(self):
        for change in ("boot", "pid-reuse", "missing-renderer"):
            fake = FakePss()
            original = fake.members
            count = 0
            def read():
                nonlocal count
                count += 1
                result = original()
                if count == 4:
                    if change == "boot":
                        result["bootId"] = "new"
                    elif change == "pid-reuse":
                        result["processes"][0]["startTicks"] += 1
                    else:
                        result["processes"].pop()
                return result
            with self.subTest(change=change), self.assertRaises(c.CollectionRefused) as caught:
                c.collect_pss(read, fake.read, fake.now, fake.wait, fake.emit)
            self.assertEqual(len(caught.exception.partial["completedRounds"]), 1)
            self.assertIsNotNone(caught.exception.partial["inProgress"])

    def test_cadence_overrun_lateness_early_wake_and_backwards_clock_refused(self):
        fake = FakePss()
        fake.read_cost = c.NS
        with self.assertRaises(c.CollectionRefused):
            fake.collect()
        for offset in (-1, 100_000_001):
            fake = FakePss()
            def wait(due):
                fake.round += 1
                fake.time = due + offset
            with self.assertRaises(c.CollectionRefused):
                c.collect_pss(fake.members, fake.read, fake.now, wait, fake.emit)
        fake = FakePss()
        def read(pid):
            raw = fake.read(pid)
            fake.time -= c.NS
            return raw
        with self.assertRaises(c.CollectionRefused):
            c.collect_pss(fake.members, read, fake.now, fake.wait, fake.emit)

    def test_no_plateau_stops_after_60_rounds_without_retry(self):
        fake = FakePss([(100000 + i * 10000, 50000) for i in range(60)])
        with self.assertRaises(c.CollectionRefused) as caught:
            fake.collect()
        self.assertEqual(len(caught.exception.partial["completedRounds"]), 60)
        self.assertLess(fake.time, 60 * c.NS)
        self.assertIn("No qualifying plateau", str(caught.exception))

    def test_each_process_range_prevents_compensating_changes_in_equal_sum(self):
        fake = FakePss([(100000 + (i % 2) * 10000, 50000 - (i % 2) * 10000) for i in range(60)])
        with self.assertRaises(c.CollectionRefused):
            fake.collect()

    def test_exact_one_percent_threshold_with_large_integer_pss(self):
        base = 10**16
        rounds = [dict(startNs=str(i * c.NS), selectedProcessSumPssKiB=base + (base // 100 if i == 5 else 0), samples=[dict(pssKiB=base + (base // 100 if i == 5 else 0))]) for i in range(6)]
        self.assertIsNotNone(c.plateau(rounds))
        rounds[-1]["samples"][0]["pssKiB"] += 1
        self.assertIsNone(c.plateau(rounds))
        self.assertIsNone(c.plateau(rounds[:5]))

    def test_bad_raw_sample_is_preserved_by_sink_and_reader_error_keeps_cause(self):
        fake = FakePss()
        def read(pid):
            return meminfo(pid, 100, name="wrong-name")
        with self.assertRaises(c.CollectionRefused):
            c.collect_pss(fake.members, read, fake.now, fake.wait, fake.emit)
        self.assertTrue(any(e["kind"] == "meminfo-raw" and "wrong-name" in e["raw"] for e in fake.events))
        def fail(pid):
            raise OSError("synthetic reader failed")
        with self.assertRaises(c.CollectionRefused) as caught:
            c.collect_pss(fake.members, fail, fake.now, fake.wait, fake.emit)
        self.assertIsInstance(caught.exception.__cause__, OSError)

    def test_sink_cannot_mutate_evidence_and_slow_sink_or_reader_stops_further_reads(self):
        fake = FakePss()
        def mutate(event):
            fake.emit(event)
            if event["kind"] == "meminfo-parsed":
                event["sample"]["pssKiB"] = 1
        result = c.collect_pss(fake.members, fake.read, fake.now, fake.wait, mutate)
        self.assertEqual(result["rounds"][0]["selectedProcessSumPssKiB"], 150000)
        fake = FakePss()
        fake.membership_cost = 61 * c.NS
        with patch.object(fake, "read", side_effect=AssertionError("No read after expired metadata")):
            with self.assertRaises(c.CollectionRefused):
                fake.collect()
        fake = FakePss()
        fake.emit_cost = 2 * c.NS
        with patch.object(fake, "read", side_effect=AssertionError("No read after expired sink")):
            with self.assertRaises(c.CollectionRefused):
                fake.collect()

    def test_import_has_no_io_to_device_process_or_sleep(self):
        with patch("subprocess.run", side_effect=AssertionError("No process")), patch("time.sleep", side_effect=AssertionError("No sleep")):
            spec = importlib.util.spec_from_file_location("inert_collectors", c.ROOT / "collectors.py")
            module = importlib.util.module_from_spec(spec)
            spec.loader.exec_module(module)


if __name__ == "__main__":
    unittest.main()
