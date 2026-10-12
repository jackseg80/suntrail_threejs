"""Replay stored evidence locally; never infer an A/B performance gain."""
from pathlib import Path
import csv
import hashlib
import json
from frames import summarize, PACKAGE

root=Path(__file__).resolve().parent
source=root.parent/"solar-envelope-measurement-v2-a53-2026-10-09"
metadata=json.loads((source/"frame-attribution-review.json").read_text())
assert metadata["frameAttributionQualified"] and all(metadata["checks"].values())
assert len(metadata["diagnosticProcess"])==len(metadata["layers"])==1
p=metadata["diagnosticProcess"][0]
identity={"pid":int(p["pid"]),"uid":int(p["uid"]),"name":p["name"],"layer":metadata["layers"][0]["layer_name"]}
assert identity["name"]==PACKAGE
file=source/"review-diagnostic-frames.csv"
rows=list(csv.DictReader(file.open(newline="",encoding="utf-8")))
assert len(rows)==metadata["diagnosticFrameSlices"]==278
for r in rows:r.update(pid=identity["pid"],uid=identity["uid"],name=identity["name"])
window={"startNs":min(int(r["ts"]) for r in rows)+1_000_000_000,"endNs":max(int(r["sf_present_ts"]) for r in rows)-1_000_000_000}
result=summarize(rows,identity,window,metadata["traceErrorStats"])
admission=root.parent/"normal-rg8-a53-admission-2026-10-12/attempt-3"
a=json.loads((admission/"reference-3d.json").read_text())
b=json.loads((admission/"candidate-3d.json").read_text())
reasons=[k for k in ["position","target"] if a[k]!=b[k]]
if a["normal"]["loaded"]!=b["normal"]["loaded"]:reasons.append("loadedPhysicalPopulation")
assert reasons
out={"attributionSourceSHA256":hashlib.sha256((source/"frame-attribution-review.json").read_bytes()).hexdigest(),"rowsSourceSHA256":hashlib.sha256(file.read_bytes()).hexdigest(),"identity":identity,"historicTraceReplayed":True,"newTrace":False,"deviceAccess":False,"selectedWindow":"Demonstration only: crop one second from each stored trace edge, not an observed motion window","frameAccounting":result,"latestFunctionalPair":{"performanceAdmitted":False,"reasons":reasons,"referenceLoaded":a["normal"]["loaded"],"candidateLoaded":b["normal"]["loaded"]},"nativePerformanceQualified":False}
(root/"replay-result.json").write_text(json.dumps(out,indent=2)+"\n",encoding="utf-8")
print(json.dumps(out))
