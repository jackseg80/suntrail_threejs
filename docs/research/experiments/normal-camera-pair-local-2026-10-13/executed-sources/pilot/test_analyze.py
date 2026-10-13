import unittest
from analyze import clock_proof

class ProofTests(unittest.TestCase):
    def good(self):
        return ([dict(count='3', max_difference='0')],
                [dict(boot_minus_mono='1000'),dict(boot_minus_mono='1000')],
                [dict(start_ts='0', end_ts='40000000000')], [],
                dict(possibleOuterNs=[1000000000,31000000000]))
    def test_valid_trace_under_contract_stays_unqualified(self):
        value=clock_proof(*self.good())
        self.assertTrue(value['mappingUsableUnderContract'])
        for key in ('nativeAlignmentQualified','physicalPrecisionAndDriftMeasured','presentedFramesCounted'):
            self.assertFalse(value[key])
    def test_domain_missing_or_mismatched(self):
        for clocks in ([],[dict(count='1',max_difference='0')],[dict(count='3',max_difference='1')]):
            args=list(self.good()); args[0]=clocks
            with self.assertRaises(ValueError): clock_proof(*args)
    def test_suspend_or_missing_offset(self):
        for offsets in ([],[dict(boot_minus_mono='1')],[dict(boot_minus_mono='1'),dict(boot_minus_mono='2')]):
            args=list(self.good()); args[1]=offsets
            with self.assertRaises(ValueError): clock_proof(*args)
    def test_trace_loss_rejected(self):
        args=list(self.good()); args[3]=[dict(name='lost',value='1')]
        with self.assertRaises(ValueError): clock_proof(*args)
    def test_possible_outer_window_must_be_completely_covered(self):
        for bounds in ([],[dict(start_ts='1000000001',end_ts='40000000000')],[dict(start_ts='0',end_ts='30999999999')]):
            args=list(self.good()); args[2]=bounds
            with self.assertRaises(ValueError): clock_proof(*args)

if __name__=='__main__': unittest.main()
