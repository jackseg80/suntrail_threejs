import unittest
from copy import deepcopy
from alignment import align, uptime_bounds, browser_bounds

POLICY={'browserPrecisionNs':'2000000','maxRelativeDriftPpm':'100'}

def fixture():
    window={'clock':'performance.now','epoch':'e','hostClockId':'h','bootId':'b',
            'startMs':1000,'endMs':31000,'firstSubmissionMs':1001,'lastSubmissionMs':30999,'completed':True,'faults':0,'submissionCount':100,
            'hostBeginLowNs':'1999000000','hostEndHighNs':'32001000000'}
    rows=[]
    for phase, base in [('before',500_000_000),('after',31_500_000_000)]:
        for i in range(4):
            host=base+1_000_000_000+i*20_000_000
            kind='browser' if i%2==0 else 'boot'
            value={'epoch':'e','clock':'performance.now','nowMs':(host-1_000_000_000)/1_000_000} if kind=='browser' else {'bootId':'b','raw':f'{(host+99_000_000_000)//1_000_000_000}.{((host+99_000_000_000)//10_000_000)%100:02d} 2.00\n'}
            rows.append({'kind':kind,'phase':phase,'hostClockId':'h','hostStartNs':str(host-1_000_000), 'hostEndNs':str(host+1_000_000),'value':value})
    return rows,window

class AlignmentTests(unittest.TestCase):
    def test_contains_known_true_window_and_never_claims_native(self):
        a,w=fixture();r=align(a,w,POLICY)
        true_start,true_end=101_000_000_000,131_000_000_000
        self.assertLessEqual(r['possibleOuterNs'][0],true_start)
        self.assertGreaterEqual(r['interiorNs'][0],true_start)
        self.assertLessEqual(r['interiorNs'][1],true_end)
        self.assertGreaterEqual(r['possibleOuterNs'][1],true_end)
        self.assertFalse(r['nativeAlignmentQualified'])
    def test_preserves_integer_precision_beyond_js_safe_nanoseconds(self):
        a,w=fixture(); shift=9_007_199_254_740_993
        for r in a:r['hostStartNs']=str(int(r['hostStartNs'])+shift);r['hostEndNs']=str(int(r['hostEndNs'])+shift)
        for k in ['hostBeginLowNs','hostEndHighNs']:w[k]=str(int(w[k])+shift)
        self.assertEqual(align(a,w,POLICY)['interiorNs'],align(*fixture(),POLICY)['interiorNs'])
    def test_rounds_browser_bounds_outward(self):
        lo,hi=browser_bounds(1.0000001,1);self.assertEqual((lo,hi),(999999,1000002))
    def test_quantization_is_kept_as_an_interval(self):
        self.assertEqual(uptime_bounds('180810.18 435604.77\n'),(180810180000000,180810190000000))
    def test_unknown_uptime_precision_rejected(self):
        for raw in ['1.001 2.00','1.0 2.00','junk','-1.00 2.00']:
            with self.assertRaises(ValueError):uptime_bounds(raw)
    def test_missing_phase_and_count_rejected(self):
        a,w=fixture()
        with self.assertRaises(ValueError):align(a[:-1],w,POLICY)
        for r in a:r['phase']='before'
        with self.assertRaises(ValueError):align(a,w,POLICY)
    def test_document_boot_host_or_domain_changes_rejected(self):
        for field in ['epoch','bootId','hostClockId','clock']:
            a,w=fixture();w[field]='new'
            with self.assertRaises(ValueError):align(a,w,POLICY)
    def test_wall_clock_or_float_host_timestamp_rejected(self):
        for value in [float(1_000_000_000),'2026-10-12T12:00:00Z',True]:
            a,w=fixture();a[0]['hostStartNs']=value
            with self.assertRaises(ValueError):align(a,w,POLICY)
    def test_reordered_and_slow_brackets_rejected(self):
        a,w=fixture();a[0],a[1]=a[1],a[0]
        with self.assertRaises(ValueError):align(a,w,POLICY)
        a,w=fixture();a[0]['hostEndNs']=str(int(a[0]['hostStartNs'])+300_000_000)
        with self.assertRaises(ValueError):align(a,w,POLICY)
    def test_inside_anchor_rejected(self):
        a,w=fixture();a[0]['hostStartNs']='2000000000';a[0]['hostEndNs']='2001000000'
        with self.assertRaises(ValueError):align(a,w,POLICY)
    def test_conflicting_clock_offsets_rejected(self):
        a,w=fixture();a[-2]['value']['nowMs']+=1000
        with self.assertRaises(ValueError):align(a,w,POLICY)
    def test_render_faults_no_submissions_and_duration_rejected(self):
        for k,v in [('faults',1),('submissionCount',0),('completed',False),('endMs',40000)]:
            a,w=fixture();w[k]=v
            with self.assertRaises(ValueError):align(a,w,POLICY)
    def test_declared_drift_and_precision_are_required(self):
        for p in [{'browserPrecisionNs':'0','maxRelativeDriftPpm':'0'}, {'browserPrecisionNs':'2000000','maxRelativeDriftPpm':'1001'}]:
            with self.assertRaises(ValueError):align(*fixture(),p)
    def test_large_transfer_uncertainty_rejected(self):
        a,w=fixture()
        for r in a:r['hostStartNs']=str(int(r['hostStartNs'])-110_000_000);r['hostEndNs']=str(int(r['hostEndNs'])+110_000_000)
        with self.assertRaises(ValueError):align(a,w,POLICY)
    def test_uncertainty_can_consume_a_short_window(self):
        a,w=fixture();w['endMs']=1001
        with self.assertRaises(ValueError):align(a,w,POLICY)
    def test_submission_markers_are_required_and_inside(self):
        for key,value in [('firstSubmissionMs',999),('lastSubmissionMs',31001),('firstSubmissionMs',31000),('completed','true'),('submissionCount',True)]:
            a,w=fixture();w[key]=value
            with self.assertRaises(ValueError):align(a,w,POLICY)

if __name__=='__main__':unittest.main()
