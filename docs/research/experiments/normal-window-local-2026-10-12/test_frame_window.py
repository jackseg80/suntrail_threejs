import unittest
from frame_window import account_bounds
ID={'pid':21495,'uid':10469,'name':'com.suntrail.threejs.diagnostic','layer':'TX - com.suntrail.threejs.diagnostic/com.suntrail.threejs.MainActivity$_21495#6416'}
PROOF={'schema':1,'mappingUsableUnderContract':True,'interiorNs':[1_020_000_000,1_980_000_000],'possibleOuterNs':[1_000_000_000,2_000_000_000]}
CLOCK={'clockName':'BOOTTIME','clockId':6,'snapshotCount':2,'maxTraceClockDifferenceNs':0,'suspendObserved':False}
def row(token,ts,present,display=None):return {**ID,'layer_name':ID['layer'],'surface_frame_token':token,'display_frame_token':display or token,'ts':ts,'dur':1_000_000,'sf_ts':present-1_000_000,'sf_dur':1_000_000,'sf_present_ts':present,'present_type':'On-time Present'}
class FrameWindowTests(unittest.TestCase):
    def test_bounds_dedup_margins_and_no_native_gain(self):
        rows=[row(1,1_010_000_000,1_050_000_000),row(2,1_100_000_000,1_150_000_000),row(3,1_110_000_000,1_150_000_000,2),row(4,1_990_000_000,2_000_000_000)]
        result=account_bounds(rows,ID,PROOF,CLOCK)
        self.assertEqual(result['eligiblePresentationCountBounds'],[1,2])
        self.assertFalse(result['nativeAlignmentQualified']);self.assertIsNone(result['FPSGain'])
    def test_unfinished_missing_compositor_wrong_pid_and_loss_rejected(self):
        for field,value in [('dur',-1),('sf_ts',None),('pid',1)]:
            r=row(1,1_100_000_000,1_150_000_000);r[field]=value
            with self.assertRaises(ValueError):account_bounds([r],ID,PROOF,CLOCK)
        with self.assertRaises(ValueError):account_bounds([row(1,1_100_000_000,1_150_000_000)],ID,PROOF,CLOCK,[{'name':'lost'}])
    def test_missing_or_wrong_trace_clock_and_suspend_rejected(self):
        for key,value in [('clockId',3),('clockName','MONOTONIC'),('snapshotCount',1),('maxTraceClockDifferenceNs',1),('suspendObserved',True)]:
            with self.assertRaises(ValueError):account_bounds([],ID,PROOF,{**CLOCK,key:value})
    def test_invalid_envelopes_and_unqualified_mapping_rejected(self):
        for proof in [{**PROOF,'interiorNs':[1,3],'possibleOuterNs':[2,4]},{**PROOF,'mappingUsableUnderContract':False}]:
            with self.assertRaises(ValueError):account_bounds([],ID,proof,CLOCK)
if __name__=='__main__':unittest.main()
