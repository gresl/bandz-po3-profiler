"""Static release checks plus independent timezone/retention oracle.
Not native Pine execution."""
import re
import unittest
from datetime import datetime, timezone, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parents[2] / "indicators"
BASE = (ROOT / "Bandz_Po3_P2B_Alerts.pine").read_text()
REL = (ROOT / "Bandz_Po3_v0.1.pine").read_text()


def between(s, a, b):
    return s.split(a, 1)[1].split(b, 1)[0]


class ReleaseChecks(unittest.TestCase):
    def test_core_lifecycle_exact(self):
        expected = between(BASE, "type PoP2Event", "p1Fmt(int t) =>")
        expected = expected.replace(
            "if (p1On or (p2On and p2Supported)) and barstate.isconfirmed",
            "if p2On and p2Supported and barstate.isconfirmed")
        self.assertEqual(expected.rstrip(), between(
            REL, "type PoP2Event", "// =============================================================================\n// P2A — CLOSED-BAR").rstrip())

    def test_json_identity_and_notification_equivalence(self):
        self.assertEqual(between(BASE, "p2Quote(string v) =>", "// Preview simulates"),
                         between(REL, "p2Quote(string v) =>", "// Live does not seed"))
        tail = BASE.split("if p2Dispatch and p2Queue.size() > 0",1)[1]
        tail = tail.replace('(qualified and p2Qualified and (p2Mode == "Preview" or (p2Mode == "Live" and p2QualifiedLive)))',
                            '(qualified and p2Qualified)')
        tail = tail.replace('// Qualification is opt-in; Live requires an additional explicit switch.',
                            '// Qualification remains opt-in; master Live switch is required.')
        tail = tail.replace('        if p2Mode == "Preview" and time_close >= p2From and time_close < p2To\n            log.info("P2B_PREVIEW|" + payload)\n','')
        self.assertEqual(tail, REL.split("if p2Dispatch and p2Queue.size() > 0",1)[1])
        self.assertEqual(len(re.findall(r"\balert\s*\(", REL)),1)

    def test_release_inputs_and_scope(self):
        self.assertNotRegex(REL, r"\bp1On\b|\bp1Rows\b|\bp1View\b|\bp2From\b|\bp2To\b|\bp2QualifiedLive\b")
        self.assertIn('input.string("Off", "Alerts mode", options=["Off", "Live"]', REL)
        self.assertIn('bool p2Qualified = input.bool(false', REL)
        self.assertIn('timeframe.multiplier == 15 and\n     poSrcOk and timeframe.in_seconds(poSrcLane.tf) == 14400 and poSeqSlot == 0', REL)
        self.assertIn('p2Mode == "Live" and barstate.isrealtime', REL)

    def test_separator_wiring(self):
        self.assertIn('poVAuto15 ? "240" : poVAuto4H ? "1D"', REL)
        self.assertIn('while poOpens.size() > poVOpenKeepEff', REL)
        self.assertIn('opn.tradingDay := time_tradingday', REL)
        self.assertIn('hour(time, "America/New_York") % 4 == 1', REL)
        self.assertIn('line.set_extend(sep, extend.both)', REL)

    def test_ny_clock_dst_reference(self):
        ny = ZoneInfo("America/New_York")
        for month, expected in [(1, [2,6,10,14,18,22]), (7, [1,5,9,13,17,21])]:
            start = datetime(2026, month, 15, tzinfo=timezone.utc)
            hours = [i for i in range(24) if (start+timedelta(hours=i)).astimezone(ny).hour % 4 == 1]
            self.assertEqual(hours,expected)

    def test_rolling_daily_sessions_reference(self):
        # Five observed day transitions; Saturday/Sunday are not inserted.
        sessions = [datetime(2026,11,d).date() for d in (18,19,20,23,24,25)]
        self.assertEqual([d.day for d in sessions[-5:]],[19,20,23,24,25])
        self.assertEqual([d.day for d in sessions[-4:]],[20,23,24,25])


if __name__ == "__main__":
    unittest.main()
