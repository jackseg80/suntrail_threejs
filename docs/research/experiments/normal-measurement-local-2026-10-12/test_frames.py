import unittest
from frames import summarize

ID={"pid":21495,"uid":10469,"name":"com.suntrail.threejs.diagnostic","layer":"TX - com.suntrail.threejs.diagnostic/com.suntrail.threejs.MainActivity$_21495#6416"}
WINDOW={"startNs":1_000_000_000,"endNs":2_000_000_000}


def row(token=1, ts=1_100_000_000, present=1_150_000_000, display=None, **changes):
    r={**ID,"layer_name":ID["layer"],"surface_frame_token":token,"display_frame_token":display or token,"ts":ts,"dur":10_000_000,"sf_ts":present-5_000_000,"sf_dur":5_000_000,"sf_present_ts":present,"present_type":"Late Present"}
    r.update(changes)
    return r


class Tests(unittest.TestCase):
    def test_window_alone_does_not_prove_rate(self):
        result=summarize([row()],ID,WINDOW)
        self.assertIsNone(result["presentationRatePerSecond"])

    def test_valid_display_dedup_and_half_open(self):
        result=summarize([row(1,900_000_000,1_010_000_000),row(2),row(3,1_110_000_000,1_150_000_000,display=2),row(4,1_300_000_000,1_350_000_000),row(5,1_950_000_000,2_000_000_000)],ID,WINDOW)
        self.assertEqual(result["presentedDisplayFrames"],2)
        self.assertEqual(result["excludedSurfaceMargins"],2)
        self.assertEqual(result["presentedIntervalP95ms"],200)
        self.assertFalse(result["performanceQualified"])

    def test_dropped_without_link(self):
        result=summarize([row(),row(2,present_type="Dropped Frame",sf_ts=None,sf_dur=None,sf_present_ts=None)],ID,WINDOW)
        self.assertEqual(result["droppedSurfaceFramesInside"],1)
        self.assertEqual(result["presentedDisplayFrames"],1)

    def test_corruption_rejected(self):
        for field,value in [("pid",3),("uid",3),("name","com.suntrail.threejs"),("layer_name","other"),("dur",-1),("surface_frame_token",None),("sf_dur",-1),("sf_ts",None),("sf_present_ts",123),("present_type","unknown")]:
            with self.subTest(field=field),self.assertRaises(ValueError):summarize([row(**{field:value})],ID,WINDOW)

    def test_duplicates_rejected(self):
        with self.assertRaises(ValueError):summarize([row(),row()],ID,WINDOW)
        with self.assertRaises(ValueError):summarize([row(),row(2,1_200_000_000,1_250_000_000,display=1)],ID,WINDOW)

    def test_invalid_window_and_trace_errors(self):
        for window in [{"startNs":True,"endNs":2},{"startNs":4,"endNs":4},{"startNs":-1,"endNs":5},{"startNs":0,"endNs":2**63}]:
            with self.assertRaises(ValueError):summarize([row()],ID,window)
        with self.assertRaises(ValueError):summarize([row()],ID,WINDOW,[{"name":"lost"}])
        with self.assertRaises(ValueError):summarize([row(ts=0,present=100_000_000)],ID,WINDOW)


if __name__=="__main__":unittest.main()
