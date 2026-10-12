from pathlib import Path
import json,csv,hashlib
from alignment import align
from frame_window import account_bounds

root=Path(__file__).resolve().parent
source=root.parent/'solar-envelope-measurement-v2-a53-2026-10-09'
pins=json.loads((root.parent/'normal-measurement-local-2026-10-12'/'replay-result.json').read_text())
metadata_bytes=(source/'frame-attribution-review.json').read_bytes()
frame_bytes=(source/'review-diagnostic-frames.csv').read_bytes()
assert hashlib.sha256(metadata_bytes).hexdigest()==pins['attributionSourceSHA256']
assert hashlib.sha256(frame_bytes).hexdigest()==pins['rowsSourceSHA256']
meta=json.loads(metadata_bytes);assert meta['frameAttributionQualified'] and all(meta['checks'].values())
p=meta['diagnosticProcess'][0];identity={'pid':int(p['pid']),'uid':int(p['uid']),'name':p['name'],'layer':meta['layers'][0]['layer_name']}
rows=list(csv.DictReader(frame_bytes.decode().splitlines()));assert len(rows)==278
for row in rows:row.update(pid=identity['pid'],uid=identity['uid'],name=identity['name'])
start=min(int(r['ts'])for r in rows)+1_000_000_000
end=max(int(r['sf_present_ts'])for r in rows)-1_000_000_000
duration=end-start;browser_start=5_000_000_000;offset=start-browser_start
window={'epoch':'synthetic-old-trace-demo','bootId':'synthetic-boot','hostClockId':'synthetic-host','clock':'performance.now','startMs':5000,'endMs':(browser_start+duration)/1e6,'firstSubmissionMs':5001,'lastSubmissionMs':(browser_start+duration)/1e6-1,'completed':True,'faults':0,'submissionCount':1,'hostBeginLowNs':str(browser_start+1_000_000_000-1_000_000),'hostEndHighNs':str(browser_start+duration+1_000_000_000+1_000_000)}
anchors=[]
for phase,base in [('before',browser_start-400_000_000),('after',browser_start+duration+400_000_000)]:
 for i in range(4):
  browser=base+i*20_000_000;host=browser+1_000_000_000;boot=browser+offset;kind='browser' if i%2==0 else 'boot'
  value={'epoch':window['epoch'],'clock':'performance.now','nowMs':browser/1e6} if kind=='browser' else {'bootId':window['bootId'],'raw':f'{boot//1_000_000_000}.{(boot//10_000_000)%100:02d} 2.00'}
  anchors.append({'kind':kind,'phase':phase,'hostClockId':window['hostClockId'],'hostStartNs':str(host-1_000_000),'hostEndNs':str(host+1_000_000),'value':value})
proof=align(anchors,window,{'browserPrecisionNs':'2000000','maxRelativeDriftPpm':'100'})
clock_source=root.parent/'solar-envelope-alignment-prepared-local-2026-10-09'
clock_rows=list(csv.DictReader((clock_source/'replay-boot-clock.csv').read_text().splitlines()))
clock_review=json.loads((clock_source/'recorded-trace-replay.json').read_text())
assert clock_review['checks']['bootClockUsesTraceDomain'] and clock_review['checks']['noSuspendObserved']
trace_clock={'clockName':'BOOTTIME','clockId':6,'snapshotCount':int(clock_rows[0]['count']),'maxTraceClockDifferenceNs':int(clock_rows[0]['max_difference']),'suspendObserved':False}
result=account_bounds(rows,identity,proof,trace_clock,meta['traceErrorStats'])
assert result['eligiblePresentationCountBounds'][0]<=242<=result['eligiblePresentationCountBounds'][1]
output={'attributionSHA256':pins['attributionSourceSHA256'],'rowsSHA256':pins['rowsSourceSHA256'],'traceClockEvidence':trace_clock,'traceClockEvidenceSHA256':hashlib.sha256((clock_source/'replay-boot-clock.csv').read_bytes()).hexdigest(),'identity':identity,'syntheticWindowAndAnchors':True,'actualBrowserMarkersReconstructed':False,'anchors':anchors,'window':window,'alignment':proof,'accounting':result,'newTrace':False,'phoneAccess':False,'nativeAlignmentQualified':False}
(root/'replay-result.json').write_text(json.dumps(output,indent=2)+'\n')
print(json.dumps({'storedRows':278,'eligiblePresentationCountBounds':result['eligiblePresentationCountBounds'],'clockUncertaintyMs':proof['boundaryUncertaintyNs']/1e6,'nativeAlignmentQualified':False}))
