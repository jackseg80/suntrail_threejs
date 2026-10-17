import copy
import sqlite3
import unittest
from account import account, slices_query, MAX_ROWS


def window(a=0, b=2, c=8, d=10):
    return dict(startMinNs=a, startMaxNs=b, endMinNs=c, endMaxNs=d, clockDomain="trace_processor")


def row(sid=1, ts=1, dur=3, cpu=0, utid=7):
    return dict(id=sid, utid=utid, ts=ts, dur=dur, cpu=cpu)


class AccountingTests(unittest.TestCase):
    def test_exact_window_clips_both_ends_and_migration(self):
        result = account(window(2, 2, 8, 8), 7, [row(1, 0, 4), row(2, 4, 3, 1), row(3, 9, 5)])
        self.assertEqual(result["runningNsBounds"], [5, 5])
        self.assertEqual(result["unexplainedRemainderNsBounds"], [1, 1])

    def test_independent_discrete_oracle_exhausts_all_possible_windows(self):
        # Independent per-nanosecond membership oracle, no interval formula.
        for mask in range(256):
            rows = [row(i, i, 1, i % 2) for i in range(8) if mask & (1 << i)]
            result = account(window(0, 2, 6, 8), 7, rows)
            values, remainders = [], []
            for start in range(3):
                for end in range(6, 9):
                    count = sum(bool(mask & (1 << t)) for t in range(start, end))
                    values.append(count)
                    remainders.append(end - start - count)
            low, high = result["runningNsBounds"]
            self.assertEqual([low, high], [min(values), max(values)])
            rest_low, rest_high = result["unexplainedRemainderNsBounds"]
            self.assertLessEqual(rest_low, min(remainders))
            self.assertGreaterEqual(rest_high, max(remainders))

    def test_big_timestamps_do_not_round_above_javascript_safe_integer(self):
        stamp = 9_007_199_254_740_999
        self.assertEqual(account(window(stamp, stamp, stamp + 7, stamp + 7), 7, [row(ts=stamp + 1, dur=3)])["runningNsBounds"], [3, 3])

    def test_empty_data_never_becomes_native_or_zero_cost_proof(self):
        result = account(window(), 7, [])
        self.assertEqual(result["runningNsBounds"], [0, 0])
        self.assertIn("not proof", result["emptyInputMeans"])
        for key in ["nativeCostAdmitted", "performanceQualified", "traceCompletenessQualified", "schedulerDelayAttributed"]:
            self.assertIs(result[key], False)

    def test_bad_windows_types_units_and_domains_refuse(self):
        for change in [dict(startMinNs=True), dict(startMaxNs=1.5), dict(endMaxNs="10"), dict(startMaxNs=9), dict(clockDomain="BOOTTIME"), dict(endMaxNs=100_000_001), dict(extra=0)]:
            bounds = window(); bounds.update(change)
            with self.assertRaises(ValueError):
                account(bounds, 7, [])

    def test_wrong_thread_overlap_order_duplicate_open_slice_and_cpu_refuse(self):
        cases = [[row(utid=8)], [row(1, 0, 5), row(2, 4, 1, 1)], [row(2, 5, 1), row(1, 1, 1)], [row(), row()], [row(dur=-1)], [row(cpu=4096)], [row(ts=True)]]
        for rows in cases:
            with self.assertRaises(ValueError):
                account(window(), 7, rows)

    def test_row_limit_no_partial_sum_and_no_input_mutation(self):
        bounds, rows = window(0, 0, 20_000, 20_000), [row(i, i, 1) for i in range(MAX_ROWS)]
        original = copy.deepcopy((bounds, rows))
        self.assertEqual(account(bounds, 7, rows)["runningNsBounds"], [MAX_ROWS, MAX_ROWS])
        self.assertEqual((bounds, rows), original)
        with self.assertRaises(ValueError):
            account(bounds, 7, rows + [row(MAX_ROWS, MAX_ROWS, 1)])

    def test_sqlite_runs_actual_bounded_query_and_preserves_open_slice_refusal(self):
        db = sqlite3.connect(":memory:")
        db.row_factory = sqlite3.Row
        db.execute("CREATE TABLE sched(id INTEGER,utid INTEGER,ts INTEGER,dur INTEGER,cpu INTEGER)")
        db.executemany("INSERT INTO sched VALUES(:id,:utid,:ts,:dur,:cpu)", [row(1, 0, 4), row(2, 4, 3, 1), row(3, 9, 5), row(4, 2, 1, utid=8)])
        rows = [dict(r) for r in db.execute(slices_query(7, window(2, 2, 8, 8)))]
        self.assertEqual(account(window(2, 2, 8, 8), 7, rows)["runningNsBounds"], [5, 5])
        db.execute("INSERT INTO sched VALUES(5,7,1,-1,0)")
        with self.assertRaises(ValueError):
            account(window(), 7, [dict(r) for r in db.execute(slices_query(7, window()))])
        db.close()

    def test_sql_literal_inputs_cannot_inject_and_extra_fields_refuse(self):
        for target in [0, True, "7 OR 1=1", -1]:
            with self.assertRaises(ValueError):
                slices_query(target, window())
        extra = row(); extra["threadName"] = "injected"
        with self.assertRaises(ValueError):
            account(window(), 7, [extra])


if __name__ == "__main__":
    unittest.main(verbosity=2)
