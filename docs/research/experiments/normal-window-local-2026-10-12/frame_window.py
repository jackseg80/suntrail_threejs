"""Reuse attributed display-token accounting on both uncertainty envelopes."""
from pathlib import Path
import importlib.util

source=Path(__file__).resolve().parent.parent/'normal-measurement-local-2026-10-12'/'frames.py'
spec=importlib.util.spec_from_file_location('attributed_frame_accounting',source)
module=importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)

def account_bounds(rows,identity,proof,trace_clock,trace_errors=()):
    if proof.get('schema')!=1 or proof.get('mappingUsableUnderContract') is not True:
        raise ValueError('Clock interval contract required')
    if trace_clock.get('clockName')!='BOOTTIME' or trace_clock.get('clockId')!=6 or trace_clock.get('snapshotCount',0)<2 or trace_clock.get('maxTraceClockDifferenceNs')!=0 or trace_clock.get('suspendObserved') is not False:
        raise ValueError('BOOTTIME trace-domain and suspend evidence required')
    a,b=proof['interiorNs'];c,d=proof['possibleOuterNs']
    if not 0<=c<=a<b<=d<2**63:
        raise ValueError('Invalid clock envelopes')
    interior=module.summarize(rows,identity,{'startNs':a,'endNs':b},trace_errors)
    outer=module.summarize(rows,identity,{'startNs':c,'endNs':d},trace_errors)
    low,high=interior['presentedDisplayFrames'],outer['presentedDisplayFrames']
    if low>high:raise ValueError('Presentation envelope inconsistency')
    return {'interior':interior,'possibleOuter':outer,'eligiblePresentationCountBounds':[low,high],
            'conditionalEligibleRateBoundsPerSecond':[low/((d-c)/1e9),high/((b-a)/1e9)],
            'nativeAlignmentQualified':False,'performanceQualified':False,'FPSGain':None,
            'scope':'Mathematical bounds under the supplied clock contract; not motion, WebGL-content or GPU-time proof'}
