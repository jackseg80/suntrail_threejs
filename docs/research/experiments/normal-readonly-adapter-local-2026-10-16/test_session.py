"""Full preparation wiring using canned read responses and synthetic host time."""

from pathlib import Path
import json
import tempfile
import unittest
from unittest.mock import patch
import adapter
import session
from test_adapter import CannedTransport


class SessionTests(unittest.TestCase):
    def transport(self, folder):
        transport = CannedTransport()
        transport.mode, transport.serial = "simulation", "SIMULATED"
        transport.evidence = adapter.Evidence(Path(folder) / "evidence")
        # CannedTransport records a list of calls rather than the real adapter's integer counter.
        return transport

    def test_six_rounds_and_raw_events_persist_with_no_native_qualification(self):
        with tempfile.TemporaryDirectory(dir=adapter.ROOT) as folder:
            transport = self.transport(folder)
            ticks = [0]
            def wait(due):
                ticks[0] = due
            report = session.sample_selected_processes(transport, 10469, now_ns=lambda: ticks[0], wait_until_ns=wait)
            self.assertEqual(len(report["result"]["rounds"]), 6)
            self.assertFalse(report["nativeExecutionReady"] or report["memoryComparisonAdmitted"])
            self.assertFalse(report["deviceAccessAttempted"])
            saved = json.loads((transport.evidence.folder / "session-result.json").read_text())
            self.assertEqual(saved, report)
            events = [json.loads(file.read_text()) for file in transport.evidence.folder.glob("event-*.json")]
            self.assertEqual(sum(row["kind"] == "meminfo-raw" for row in events), 12)
            self.assertTrue(all(row["raw"] for row in events if row["kind"] == "meminfo-raw"))

    def test_failed_round_retained_and_no_success_file(self):
        with tempfile.TemporaryDirectory(dir=adapter.ROOT) as folder:
            transport = self.transport(folder)
            ticks, iteration = [0], [0]
            def wait(due):
                ticks[0] = due
                iteration[0] += 1
                if iteration[0] == 2:
                    transport.data["cat /proc/12/stat"] = "Permission denied"
            with self.assertRaises(ValueError):
                session.sample_selected_processes(transport, 10469, now_ns=lambda: ticks[0], wait_until_ns=wait)
            refusal = json.loads((transport.evidence.folder / "session-refusal.json").read_text())
            self.assertEqual(len(refusal["partial"]["completedRounds"]), 1)
            self.assertTrue(transport.failed)
            self.assertFalse((transport.evidence.folder / "session-result.json").exists())

    def test_native_clock_injection_or_altered_helper_refused_before_reads(self):
        with tempfile.TemporaryDirectory(dir=adapter.ROOT) as folder:
            transport = self.transport(folder)
            transport.mode = "device"
            with self.assertRaises(ValueError):
                session.sample_selected_processes(transport, 10469, now_ns=lambda: 0)
            self.assertEqual(transport.calls, [])
        with tempfile.TemporaryDirectory(dir=adapter.ROOT) as folder:
            transport = self.transport(folder)
            with patch.object(session.adapter, "sha", return_value="0" * 64):
                with self.assertRaises(ValueError):
                    session.sample_selected_processes(transport, 10469)
            self.assertEqual(transport.calls, [])
            self.assertFalse((transport.evidence.folder / "session-result.json").exists())

    def test_disk_failure_has_no_success_and_latches_transport(self):
        with tempfile.TemporaryDirectory(dir=adapter.ROOT) as folder:
            transport = self.transport(folder)
            with patch.object(transport.evidence, "event", side_effect=OSError("synthetic disk failure")):
                with self.assertRaises(ValueError):
                    session.sample_selected_processes(transport, 10469)
            self.assertTrue(transport.failed)
            self.assertFalse((transport.evidence.folder / "session-result.json").exists())
        with tempfile.TemporaryDirectory(dir=adapter.ROOT) as folder:
            transport = self.transport(folder)
            ticks = [0]
            def wait(due):
                ticks[0] = due
            with patch.object(adapter.os, "rename", side_effect=OSError("synthetic publication failed")):
                with self.assertRaises(ExceptionGroup):
                    session.sample_selected_processes(transport, 10469, now_ns=lambda: ticks[0], wait_until_ns=wait)
            self.assertTrue((transport.evidence.folder / "session-result.json.pending").exists())
            self.assertFalse((transport.evidence.folder / "session-result.json").exists())


if __name__ == "__main__":
    unittest.main()
