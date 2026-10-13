"""Offline analysis: no ADB, installation, frame rate or memory claim."""
from pathlib import Path
import csv, hashlib, importlib.util, io, json, subprocess, sys

ROOT = Path(__file__).resolve().parent
BASE = ROOT.parent.parent

def clock_proof(clocks, offsets, bounds, errors, alignment):
    if len(clocks) != 1 or int(clocks[0]['count']) < 2 or int(clocks[0]['max_difference']) != 0:
        raise ValueError('Exact BOOTTIME trace domain required')
    values = [int(x['boot_minus_mono']) for x in offsets]
    if len(values) < 2 or max(values) != min(values):
        raise ValueError('Suspend/clock-offset variation or missing evidence')
    if errors:
        raise ValueError('Fresh trace has errors/loss/discards')
    outer = alignment['possibleOuterNs']
    if len(bounds) != 1 or not int(bounds[0]['start_ts']) <= outer[0] < outer[1] <= int(bounds[0]['end_ts']):
        raise ValueError('Complete possible window must be inside the trace')
    return dict(clockName='BOOTTIME', clockId=6, snapshotCount=int(clocks[0]['count']),
                maxTraceClockDifferenceNs=0, suspendObserved=False,
                mappingUsableUnderContract=True, nativeAlignmentQualified=False,
                physicalPrecisionAndDriftMeasured=False, presentedFramesCounted=False)

def main():
    if len(sys.argv) != 2 or sys.argv[1] not in ('reference', 'candidate'):
        raise SystemExit('Exact reference or candidate analysis required')
    variant = sys.argv[1]
    folder = ROOT / 'run-1'
    target = folder / (variant + '-analysis.json')
    if target.exists():
        raise RuntimeError('Existing evidence: no analysis overwrite')
    spec = importlib.util.spec_from_file_location('alignment', BASE/'normal-window-local-2026-10-12/alignment.py')
    mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
    request = json.loads((folder/(variant+'-window.json')).read_text(encoding='utf-8'))
    alignment = mod.align(request['anchors'], request['window'], request['policy'])
    trace_meta = json.loads((folder/(variant+'-trace.json')).read_text(encoding='utf-8'))
    trace = Path(trace_meta['local'])
    if trace.resolve().parent != folder.resolve() or hashlib.sha256(trace.read_bytes()).hexdigest() != trace_meta['sha256']:
        raise ValueError('Fresh owned trace hash/path mismatch')
    binary = BASE/'solar-envelope-measurement-a53-2026-10-09/trace_processor_shell.exe'
    if hashlib.sha256(binary.read_bytes()).hexdigest() != 'adfa6bad3d72be3ba9b83fa2b17b69fa13b3ab1cad0f42e52b86188bd5f0f997':
        raise ValueError('Pinned trace processor required')
    def query(label, sql):
        stem = folder/(variant+'-'+label)
        with Path(str(stem)+'.sql').open('x', encoding='utf-8') as out: out.write(sql)
        q = subprocess.run([str(binary), 'query', str(trace), sql], capture_output=True, timeout=30)
        with Path(str(stem)+'.csv').open('xb') as out: out.write(q.stdout)
        with Path(str(stem)+'.log').open('xb') as out: out.write(q.stderr)
        if q.returncode: raise ValueError('Trace query failed: '+label)
        return list(csv.DictReader(io.StringIO(q.stdout.decode('utf-8'))))
    proof = clock_proof(
        query('clock', "SELECT COUNT(*) AS count,MAX(ABS(ts-clock_value)) AS max_difference FROM clock_snapshot WHERE clock_id=6 AND clock_name='BOOTTIME'"),
        query('suspend', 'SELECT snapshot_id,MAX(CASE WHEN clock_id=6 THEN clock_value END)-MAX(CASE WHEN clock_id=3 THEN clock_value END) AS boot_minus_mono FROM clock_snapshot GROUP BY snapshot_id HAVING boot_minus_mono IS NOT NULL'),
        query('bounds', 'SELECT start_ts,end_ts FROM trace_bounds'),
        query('errors', "SELECT name,idx,value,severity FROM stats WHERE value!=0 AND (severity='error' OR name LIKE '%overrun%' OR name LIKE '%discard%' OR name LIKE '%lost%')"),
        alignment)
    result = dict(alignment=alignment, traceClock=proof, policy=request['policy'],
                  nativeAlignmentQualified=False, performanceQualified=False, memoryComparisonAdmitted=False)
    with target.open('x', encoding='utf-8') as out: json.dump(result,out,indent=2); out.write('\n')
    print(json.dumps(result))

if __name__ == '__main__': main()
