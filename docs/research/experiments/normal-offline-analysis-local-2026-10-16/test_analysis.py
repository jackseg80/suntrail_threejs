"""Integration, corruption and independent window-oracle tests; no device access."""

from copy import deepcopy
from pathlib import Path
import contextlib
import csv
import io
import json
import sqlite3
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch
import analyze


def fixture():
    window = dict(clock="performance.now", epoch="e", hostClockId="h", bootId="b",
                  startMs=1000, endMs=31000, firstSubmissionMs=1001, lastSubmissionMs=30999,
                  completed=True, faults=0, submissionCount=100,
                  hostBeginLowNs="1999000000", hostEndHighNs="32001000000")
    anchors = []
    for phase, base in [("before", 500_000_000), ("after", 31_500_000_000)]:
        for i in range(4):
            host = base + 1_000_000_000 + i * 20_000_000
            kind = "browser" if i % 2 == 0 else "boot"
            value = dict(epoch="e", clock="performance.now", nowMs=(host - 1_000_000_000) / 1_000_000) if kind == "browser" else dict(
                bootId="b", raw=f'{(host + 99_000_000_000) // 1_000_000_000}.{((host + 99_000_000_000) // 10_000_000) % 100:02d} 2.00\n')
            anchors.append(dict(kind=kind, phase=phase, hostClockId="h", hostStartNs=str(host - 1_000_000), hostEndNs=str(host + 1_000_000), value=value))
    request = dict(schema=1, evidenceKind="synthetic-fixture",
                   declaredOrigin=dict(campaignId="offline-fixture-only", variant="reference", sourceRevision="a" * 40, APK_SHA256="b" * 64),
                   trace=dict(file="not-a-native-trace", sha256="c" * 64),
                   identity=dict(pid=12, uid=34, name=analyze.PACKAGE, layer="TX - " + analyze.PACKAGE + "/com.suntrail.threejs.MainActivity$_12#1"),
                   window=window, anchors=anchors,
                   policy=dict(browserPrecisionNs="2000000", maxRelativeDriftPpm="100"))
    data = dict(errors=[], bounds=[dict(start_ts=99_000_000_000, end_ts=133_000_000_000)], clocks=[],
                processes=[dict(upid=1, pid=12, uid=34, name=analyze.PACKAGE, start_ts=99_000_000_000, end_ts=133_000_000_000)])
    for sid, ts in enumerate((100_000_000_000, 132_000_000_000)):
        for cid, name, value in [(3, "MONOTONIC", ts - 50_000_000_000), (6, "BOOTTIME", ts)]:
            data["clocks"].append(dict(snapshot_id=sid, ts=ts, clock_id=cid, clock_name=name, clock_value=value))
    alignment, _, _ = analyze.load_helpers()
    proof = alignment.align(anchors, window, request["policy"])
    a, b = proof["interiorNs"]
    c, d = proof["possibleOuterNs"]

    def row(token, start, end, display=None):
        return dict(pid=12, uid=34, name=analyze.PACKAGE, layer_name=request["identity"]["layer"],
                    surface_frame_token=token, display_frame_token=display or token,
                    ts=start, dur=1000, sf_ts=end - 1000, sf_dur=1000,
                    sf_present_ts=end, present_type="On-time Present")

    rows = [row(1, c, a + 1000), row(2, a + 1000, a + 1_000_000),
            row(3, a + 2000, a + 1_000_000, 2), row(4, b - 2000, b - 1000),
            row(5, (a + b) // 2, (a + b) // 2 + 2000), row(6, d - 2000, d)]
    rows[4].update(present_type="Dropped Frame", display_frame_token=None, sf_ts=None, sf_dur=None, sf_present_ts=None)
    data["frames"] = rows
    return request, data


def run(request, data):
    return analyze.analyze(request, lambda label, sql: data[label])


class AnalysisTests(unittest.TestCase):
    def test_whole_chain_counts_compositor_tokens_not_submissions(self):
        request, data = fixture()
        result = run(request, data)
        self.assertEqual(result["presentations"]["eligiblePresentationCountBounds"], [2, 3])
        self.assertEqual(result["presentations"]["interior"]["droppedSurfaceFramesInside"], 1)
        self.assertEqual(result["presentations"]["possibleOuter"]["excludedSurfaceMargins"], 1)
        self.assertEqual(request["window"]["submissionCount"], 100)
        for name in ["nativeExecutionReady", "nativeAlignmentQualified", "methodAdmitted", "performanceQualified", "memoryComparisonAdmitted", "phoneAccess", "declaredOriginIndependentlyVerified"]:
            self.assertIs(result[name], False, name)
        self.assertIsNone(result["FPSGain"])
        self.assertIsNone(result["GPUTime"])

    def test_interval_bounds_contain_independent_oracle_for_possible_windows(self):
        request, data = fixture()
        result = run(request, data)
        a, b = result["alignment"]["interiorNs"]
        c, d = result["alignment"]["possibleOuterNs"]
        low, high = result["presentations"]["eligiblePresentationCountBounds"]
        rate_low, rate_high = result["presentations"]["conditionalEligibleRateBoundsPerSecond"]
        # A separate set oracle enumerates 81 feasible windows, independent of the helper.
        for start in [c + (a - c) * i // 8 for i in range(9)]:
            for end in [b + (d - b) * i // 8 for i in range(9)]:
                tokens = {r["display_frame_token"] for r in data["frames"] if r["present_type"] != "Dropped Frame" and start <= r["ts"] and r["ts"] + r["dur"] <= r["sf_present_ts"] < end}
                self.assertLessEqual(low, len(tokens))
                self.assertLessEqual(len(tokens), high)
                rate = len(tokens) / ((end - start) / 1e9)
                self.assertLessEqual(rate_low, rate)
                self.assertLessEqual(rate, rate_high)

    def test_real_sql_left_join_retains_missing_link_and_rejects_ambiguity(self):
        request, data = fixture()
        with sqlite3.connect(":memory:") as db:
            db.row_factory = sqlite3.Row
            db.executescript("CREATE TABLE process(upid INTEGER,pid INTEGER,uid INTEGER,name TEXT,start_ts INTEGER,end_ts INTEGER); CREATE TABLE actual_frame_timeline_slice(id INTEGER,upid INTEGER,layer_name TEXT,surface_frame_token INTEGER,display_frame_token INTEGER,ts INTEGER,dur INTEGER,present_type TEXT);")
            db.execute("INSERT INTO process VALUES(1,12,34,?,NULL,NULL)", (analyze.PACKAGE,))
            db.execute("INSERT INTO process VALUES(2,1,1,'/system/bin/surfaceflinger',NULL,NULL)")
            r = data["frames"][1]
            db.execute("INSERT INTO actual_frame_timeline_slice VALUES(1,1,?,?,?,?,?,?)", (r["layer_name"], 2, 2, r["ts"], r["dur"], r["present_type"]))
            query = lambda: [dict(r) for r in db.execute(analyze.QUERIES["frames"])]
            self.assertIsNone(query()[0]["sf_ts"])
            with self.assertRaises(ValueError):
                run(request, {**data, "frames": query()})
            db.execute("INSERT INTO actual_frame_timeline_slice VALUES(2,2,'sf',0,2,?,?, 'On-time Present')", (r["sf_ts"], r["sf_dur"]))
            self.assertEqual(run(request, {**data, "frames": query()})["presentations"]["eligiblePresentationCountBounds"], [1, 1])
            db.execute("INSERT INTO actual_frame_timeline_slice SELECT 3,upid,layer_name,surface_frame_token,display_frame_token,ts,dur,present_type FROM actual_frame_timeline_slice WHERE id=2")
            with self.assertRaises(ValueError):
                run(request, {**data, "frames": query()})

    def test_loss_is_rejected_before_counting(self):
        request, data = fixture()
        for severity in ["error", "fatal", "data_loss"]:
            with self.subTest(severity=severity), self.assertRaises(ValueError):
                run(request, {**data, "errors": [dict(name="lost", value=1, severity=severity)]})

    def test_missing_wrong_partial_suspended_and_unbracketed_clocks(self):
        request, data = fixture()
        variants = [[], data["clocks"][:-1], data["clocks"] + [data["clocks"][0]]]
        for key, value in [("clock_name", "MONOTONIC"), ("clock_id", 7), ("ts", 4), ("clock_value", 2), ("snapshot_id", -1)]:
            rows = deepcopy(data["clocks"])
            rows[-1][key] = value
            variants.append(rows)
        rows = deepcopy(data["clocks"])
        rows[-2]["clock_value"] += 1
        variants.append(rows)
        rows = deepcopy(data["clocks"])
        for r in rows[:2]:
            r["ts"] += 10_000_000_000
            r["clock_value"] += 10_000_000_000
        variants.append(rows)
        for rows in variants:
            with self.subTest(rows=rows), self.assertRaises(ValueError):
                run(request, {**data, "clocks": rows})

    def test_incomplete_trace_envelope_is_rejected(self):
        request, data = fixture()
        for bounds in [[], data["bounds"] * 2, [dict(start_ts=102_000_000_000, end_ts=133_000_000_000)], [dict(start_ts=99_000_000_000, end_ts=130_000_000_000)]]:
            with self.assertRaises(ValueError):
                run(request, {**data, "bounds": bounds})

    def test_process_reuse_wrong_uid_and_lifecycle_are_rejected(self):
        request, data = fixture()
        variants = [[], data["processes"] * 2]
        for key, value in [("pid", 99), ("uid", 99), ("name", "other"), ("upid", 0), ("start_ts", -1), ("start_ts", 102_000_000_000), ("end_ts", 130_000_000_000), ("end_ts", 2**63)]:
            variants.append([{**data["processes"][0], key: value}])
        for rows in variants:
            with self.subTest(rows=rows), self.assertRaises(ValueError):
                run(request, {**data, "processes": rows})
        rows = [{**data["processes"][0], "start_ts": "[NULL]", "end_ts": "[NULL]"}]
        self.assertIs(run(request, {**data, "processes": rows})["processLifetimeFullyObserved"], False)

    def test_missing_links_drift_duplicates_overflows_and_empty_frames_rejected(self):
        request, data = fixture()
        for key, value in [("sf_ts", None), ("sf_present_ts", 0), ("surface_frame_token", 0), ("display_frame_token", -1), ("pid", 1), ("uid", 1), ("layer_name", "different"), ("dur", -1), ("ts", 2**63), ("ts", 1.0), ("ts", True)]:
            rows = deepcopy(data["frames"])
            rows[1][key] = value
            with self.subTest(key=key, value=value), self.assertRaises(ValueError):
                run(request, {**data, "frames": rows})
        for rows in [[], data["frames"] + [data["frames"][0]], data["frames"] * 4000]:
            with self.assertRaises(ValueError):
                run(request, {**data, "frames": rows})

    def test_request_and_anchor_provenance_is_not_silently_repaired(self):
        request, data = fixture()
        for field, value in [("schema", True), ("evidenceKind", "native-qualified")]:
            with self.assertRaises(ValueError):
                run({**request, field: value}, data)
        for field in ["sourceRevision", "APK_SHA256", "variant", "campaignId"]:
            changed = deepcopy(request)
            changed["declaredOrigin"][field] = ""
            with self.assertRaises(ValueError):
                run(changed, data)
        for field in ["bootId", "epoch", "hostClockId"]:
            changed = deepcopy(request)
            changed["window"][field] = "new"
            with self.assertRaises(ValueError):
                run(changed, data)
        changed = deepcopy(request)
        changed["window"]["endMs"] = 61000
        with self.assertRaises(ValueError):
            run(changed, data)

    def test_helper_pin_mismatch_refused(self):
        with patch.object(analyze, "digest", return_value="0" * 64), self.assertRaisesRegex(ValueError, "Changed accounting helper"):
            analyze.load_helpers()

    def test_json_duplicate_keys_rejected(self):
        with tempfile.TemporaryDirectory(dir=analyze.ROOT) as folder:
            source = Path(folder) / "duplicate.json"
            source.write_text('{"schema":1,"schema":2}', encoding="utf-8")
            with self.assertRaisesRegex(ValueError, "Duplicate JSON key"):
                analyze.read_json(source)

    def test_cli_exclusive_output_and_hash_failure_leave_refusal(self):
        request, _ = fixture()
        with tempfile.TemporaryDirectory(dir=analyze.ROOT) as folder:
            root = Path(folder)
            trace = root / "trace.bin"
            trace.write_bytes(b"not a trace")
            request["trace"]["file"] = trace.name
            source = root / "request.json"
            source.write_text(json.dumps(request), encoding="utf-8")
            output = root / "result"
            result = subprocess.run([sys.executable, "-B", str(analyze.ROOT / "analyze.py"), str(source), str(output)], capture_output=True)
            self.assertNotEqual(result.returncode, 0)
            refusal = analyze.read_json(output / "refusal.json")
            self.assertEqual(refusal["phase"], "provenance")
            before = (output / "refusal.json").read_bytes()
            with self.assertRaises(FileExistsError):
                analyze.execute(source, output)
            self.assertEqual((output / "refusal.json").read_bytes(), before)
            self.assertFalse((output / "analysis.json").exists())

    def test_import_has_no_process_or_device_side_effect(self):
        with patch.object(subprocess, "run", side_effect=AssertionError("No process on import")):
            with contextlib.redirect_stdout(io.StringIO()) as output:
                module_spec = analyze.importlib.util.spec_from_file_location("import_check", analyze.ROOT / "analyze.py")
                module = analyze.importlib.util.module_from_spec(module_spec)
                module_spec.loader.exec_module(module)
            self.assertEqual(output.getvalue(), "")

    def test_full_file_adapter_success_uses_all_pinned_queries_and_preserves_inputs(self):
        request, data = fixture()
        with tempfile.TemporaryDirectory(dir=analyze.ROOT) as folder:
            root = Path(folder)
            trace, source, output = root / "trace.bin", root / "request.json", root / "result"
            trace.write_bytes(b"synthetic-query-fixture")
            request["trace"] = dict(file=trace.name, sha256=analyze.digest(trace))
            source.write_text(json.dumps(request), encoding="utf-8")
            before = [trace.read_bytes(), source.read_bytes()]
            calls = []

            def backend(args, stdout, stderr, timeout):
                self.assertEqual(args[:3], [str(analyze.PROCESSOR), "query", str(trace)])
                self.assertEqual(timeout, 30)
                label = next(key for key, sql in analyze.QUERIES.items() if sql == args[3])
                calls.append(label)
                text = io.StringIO(newline="")
                writer = csv.DictWriter(text, fieldnames=analyze.HEADERS[label])
                writer.writeheader()
                for row in data[label]:
                    writer.writerow({k: "[NULL]" if v is None else v for k, v in row.items()})
                stdout.write(text.getvalue().encode())
                return subprocess.CompletedProcess(args, 0)

            with patch.object(subprocess, "run", side_effect=backend):
                result = analyze.execute(source, output)
            self.assertEqual(set(calls), set(analyze.QUERIES))
            self.assertEqual(result["presentations"]["eligiblePresentationCountBounds"], [2, 3])
            self.assertEqual(result, analyze.read_json(output / "analysis.json"))
            self.assertEqual([trace.read_bytes(), source.read_bytes()], before)
            self.assertFalse((output / "refusal.json").exists())

    def test_query_failure_and_malformed_or_oversized_csv_leave_no_analysis(self):
        request, _ = fixture()
        with tempfile.TemporaryDirectory(dir=analyze.ROOT) as folder:
            root = Path(folder)
            trace, source = root / "trace.bin", root / "request.json"
            trace.write_bytes(b"synthetic-query-fixture")
            request["trace"] = dict(file=trace.name, sha256=analyze.digest(trace))
            source.write_text(json.dumps(request), encoding="utf-8")
            for index, (code, raw) in enumerate([(1, b""), (0, b""), (0, b"a,a\n"), (0, b"a,b\n"), (0, b"name,idx,value,severity\n1\n"), (0, b"x" * 100)]):
                def backend(args, stdout, stderr, timeout):
                    stdout.write(raw)
                    return subprocess.CompletedProcess(args, code)
                output = root / ("failure-" + str(index))
                with patch.object(subprocess, "run", side_effect=backend), patch.object(analyze, "MAX_OUTPUT_BYTES", 99):
                    with self.assertRaises(ValueError):
                        analyze.execute(source, output)
                self.assertFalse((output / "analysis.json").exists())
                self.assertTrue((output / "refusal.json").exists())

    def test_processor_pin_mismatch_never_executes(self):
        request, _ = fixture()
        real_digest = analyze.digest
        with tempfile.TemporaryDirectory(dir=analyze.ROOT) as folder:
            root = Path(folder)
            trace, source = root / "trace.bin", root / "request.json"
            trace.write_bytes(b"synthetic-query-fixture")
            request["trace"] = dict(file=trace.name, sha256=real_digest(trace))
            source.write_text(json.dumps(request), encoding="utf-8")
            with patch.object(analyze, "digest", side_effect=lambda file: "0" * 64 if Path(file) == analyze.PROCESSOR else real_digest(file)):
                with patch.object(subprocess, "run", side_effect=AssertionError("Must not execute")):
                    with self.assertRaisesRegex(ValueError, "Pinned offline trace processor"):
                        analyze.execute(source, root / "result")


if __name__ == "__main__":
    unittest.main()
