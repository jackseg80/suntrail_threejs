"""Integer interval alignment. Local contract arithmetic is not native qualification."""
from decimal import Decimal, ROUND_FLOOR, ROUND_CEILING
import re

def integer(value):
    if isinstance(value, bool) or not isinstance(value, (int, str)):
        raise ValueError('Exact integer nanoseconds required')
    if isinstance(value, str) and not re.fullmatch(r'-?\d+', value):
        raise ValueError('Invalid integer text')
    return int(value)

def browser_bounds(value, precision):
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise ValueError('Browser monotonic milliseconds required')
    ms = Decimal(str(value))
    if not ms.is_finite() or ms < 0:
        raise ValueError('Invalid browser clock')
    ns = ms * 1_000_000
    return (int(ns.to_integral_value(rounding=ROUND_FLOOR))-precision,
            int(ns.to_integral_value(rounding=ROUND_CEILING))+precision)

def uptime_bounds(raw):
    match = re.fullmatch(r'(\d+)\.(\d{2})\s+\d+\.\d{2}\s*', raw)
    if not match:
        raise ValueError('Unknown uptime quantization')
    low = int(match[1])*1_000_000_000 + int(match[2])*10_000_000
    return low, low+10_000_000

def align(records, window, policy):
    precision = integer(policy['browserPrecisionNs'])
    ppm = integer(policy['maxRelativeDriftPpm'])
    if not 0 < precision <= 10_000_000 or not 0 <= ppm <= 1000:
        raise ValueError('Explicit bounded precision/drift contract required')
    if window['clock'] != 'performance.now' or window['completed'] is not True or integer(window['faults']) != 0 or not 0 < integer(window['submissionCount']) <= 1_000_000:
        raise ValueError('Completed observed render window required')
    first = browser_bounds(window['firstSubmissionMs'],precision)
    last = browser_bounds(window['lastSubmissionMs'],precision)
    start = browser_bounds(window['startMs'], precision)
    end = browser_bounds(window['endMs'], precision)
    if first[0]<start[0] or last[1]>end[1] or first[0]>last[0]:
        raise ValueError('Observed submissions are outside the markers')
    if end[0] <= start[1] or end[1]-start[0] > 35_000_000_000:
        raise ValueError('Invalid/beyond-budget browser window')
    hs, he = integer(window['hostBeginLowNs']), integer(window['hostEndHighNs'])
    if not 0 <= hs < he:
        raise ValueError('Invalid host window brackets')
    buckets = {(kind, phase): [] for kind in ('browser','boot') for phase in ('before','after')}
    earliest, latest, previous = hs, he, -1
    if not 8 <= len(records) <= 16:
        raise ValueError('Two anchors per clock and phase required')
    for r in records:
        if r['hostClockId'] != window['hostClockId']:
            raise ValueError('Host monotonic clock identity changed')
        a, b = integer(r['hostStartNs']), integer(r['hostEndNs'])
        if not 0 <= a <= b or a < previous or b-a > 250_000_000:
            raise ValueError('Invalid/reordered/slow host bracket')
        previous = b
        key = (r['kind'], r['phase'])
        if key not in buckets or r['phase']=='before' and b>hs or r['phase']=='after' and a<he:
            raise ValueError('Anchors must bracket the observed window')
        if r['kind']=='browser':
            v = r['value']
            if v['epoch'] != window['epoch'] or v['clock'] != 'performance.now':
                raise ValueError('Browser epoch/domain changed')
            low, high = browser_bounds(v['nowMs'], precision)
            if r['phase']=='before' and high>start[0] or r['phase']=='after' and low<end[1]:
                raise ValueError('Browser samples do not bracket its markers')
        else:
            if r['value']['bootId'] != window['bootId']:
                raise ValueError('Boot identity changed')
            low, high = uptime_bounds(r['value']['raw'])
        buckets[key].append((low-b,high-a))
        earliest, latest = min(earliest,a), max(latest,b)
    span = latest-earliest
    if span > 70_000_000_000 or any(len(v)<2 for v in buckets.values()):
        raise ValueError('Unbounded/missing anchor coverage')
    drift = (span*ppm+999_999)//1_000_000
    offsets = {}
    for kind in ('browser','boot'):
        values = buckets[kind,'before']+buckets[kind,'after']
        lo, hi = max(x[0]-drift for x in values), min(x[1]+drift for x in values)
        if lo>hi:
            raise ValueError('Clock offsets violate the declared drift contract')
        offsets[kind] = (lo,hi)
    offset = (offsets['boot'][0]-offsets['browser'][1], offsets['boot'][1]-offsets['browser'][0])
    uncertainty = offset[1]-offset[0]+2*precision
    if uncertainty>100_000_000:
        raise ValueError('Clock uncertainty exceeds 100 ms admission budget')
    interior = (start[1]+offset[1],end[0]+offset[0])
    outer = (start[0]+offset[0],end[1]+offset[1])
    if not 0 <= outer[0] <= interior[0] < interior[1] <= outer[1] < 2**63:
        raise ValueError('Uncertainty consumes the measurement window')
    return {'schema':1,'epoch':window['epoch'],'hostClockId':window['hostClockId'],'bootId':window['bootId'],
            'offsetNs':list(offset),'interiorNs':list(interior),'possibleOuterNs':list(outer),
            'durationNsBounds':[interior[1]-interior[0],outer[1]-outer[0]],
            'boundaryUncertaintyNs':uncertainty,'driftAllowanceNsPerClock':drift,
            'model':'Explicit bounded relative drift and timestamp precision; anchors bracket the browser markers',
            'mappingUsableUnderContract':True,'nativeAlignmentQualified':False,'newNativeMeasurement':False}
