// Offline review of the single consumed campaign; no device operations or retries.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {hash,assertPrepared} from './prepare.mjs';
import {currentChecks} from '../loading-3d-current-attribution-local-2026-10-10/page-pilot.mjs';
import {finalReleased} from '../loading-mode-continuity-android-prepared-2026-10-10/protocol.mjs';
import {auditTraces} from '../loading-attribution-local-2026-10-09/intervals.mjs';
const root=path.dirname(fileURLToPath(import.meta.url)),name='native-v1-phase-summary',dir=root+'/'+name;
const read=f=>JSON.parse(fs.readFileSync(dir+'/'+f+'.json'));
assert(!fs.existsSync(dir+'/review.json'),'Preserve review');
const q=await assertPrepared(),pre=read('preflight'),execution=read('execution'),cleanup=read('cleanup'),durable=read('settings-durability');
assert.equal(pre.authorization,'--authorized-phase-summary-comparison');
assert.equal(execution.completed,false);assert.equal(execution.captured,true);
assert.equal(execution.failures.length,1);assert.equal(execution.failures[0].phase,'comparison');assert(execution.failures[0].error.includes('Gate cost exceeded'));
assert(Object.values(cleanup.checks).every(v=>v===true));
assert.deepEqual(pre.workspacesBefore,cleanup.workspacesAfter);
for(const [id,p] of Object.entries(pre.before))for(const field of ['sha256','uid','firstInstallTime'])assert.equal(cleanup.after[id][field],p[field]);
assert(durable.survivesRestart&&durable.cycles.length===2&&durable.cycles[1].exactOnOpen);
assert(durable.cycles.every(c=>c.exactWrite&&c.exactBeforeStop));
for(const [label,artifact] of [['pass-1-reference',q.reference],['pass-2-candidate',q.artifact],['original',pre.original]]){
 const install=read('install-'+label);assert(install.result.includes('Success'));assert.equal(install.after.sha256,artifact.sha256);
 assert.equal(install.after.uid,pre.before['com.suntrail.threejs.diagnostic'].uid);
 assert.equal(install.after.firstInstallTime,pre.before['com.suntrail.threejs.diagnostic'].firstInstallTime);
}
const ref='pass-1-reference/',cand='pass-2-candidate/';
const g=read(ref+'gate'),before=read(ref+'before-page'),after=read(ref+'after-page'),command=read(ref+'command'),o=read(ref+'observation');
const native=read(ref+'native');
assert.equal(g.status,'triggered');assert.equal(g.error,null);assert(g.maxCheckCostMs<=5&&g.phaseSummaryReads>0);
assert(native.pidStable&&native.errors.length===0&&native.variant==='reference'&&native.installed.sha256===q.reference.sha256);
const checks={...currentChecks(before,after,command,o),real3DFinalAndBackdropsReleased:finalReleased(o),
 earlyPartial2DWithOutstandingPreparation:before.phases.opaque.length>0&&before.phases.preparing.length>0&&before.phases.opaque.length<before.activeKeys.length,
 entryCostBounded:g.maxCheckCostMs<=5&&g.error===null};
assert.deepEqual(checks,read(ref+'page-checks'));assert(Object.values(checks).every(v=>v===true));
const cg=read(cand+'gate');assert.equal(cg.status,'guard-failed');assert.equal(cg.error,'Gate cost exceeded');
assert(cg.maxCheckCostMs>5);assert.equal(cg.phaseSummaryReads,0);assert.equal(cg.before,null);assert.equal(cg.command,null);
assert.equal(cg.lastStageOfSlowestCheck,'tile-prefilter');
for(const p of [ref,cand])assert(Object.values(read(p+'page-cleanup')).every(v=>v===true));
assert.deepEqual(fs.readdirSync(dir+'/'+cand).sort(),['gate.json','page-cleanup.json']);
const traces=auditTraces(after.tiles.traces).filter(r=>r.trace.mode==='3d'&&!r.trace.cacheOnly&&r.trace.startedAtMs>=command.startMs);
const first=phase=>{const times=traces.flatMap(r=>r.phases.get(phase)??[]).filter(t=>t>=command.startMs);return times.length?Math.min(...times)-command.startMs:null;};
const samples=o.samples.filter(s=>s.beginMs>=command.startMs&&!s.mode2D);
const image=t=>t.mesh&&t.status==='loaded'&&!t.fallbackColor&&Number.isFinite(t.opacity)&&t.opacity>0;
const empty=samples.filter(s=>s.active.filter(image).length+s.retained.filter(image).length===0);
const complete=samples.find(s=>s.active.length>0&&s.pending.length===0&&!s.processing&&s.retained.length===0&&s.active.every(t=>t.mode2D===false&&t.status==='loaded'&&t.mesh&&!t.fallbackColor&&t.opacity>=0.999));
assert(complete);
const memory=['early','after'].map(tag=>({tag,...read(ref+tag+'-memory')}));assert(memory.every(m=>m.thermal===0&&m.combinedPssKiB>0&&m.rendererPssKiB>0));
const brackets=read(ref+'capture-memory-brackets');
for(const b of brackets)for(const k of ['beforeCapture','afterCapture'])assert.equal(b[k].timeOrigin,before.timeOrigin);
const captureTimes=brackets.map(b=>({tag:b.tag,earliestAfterCommandMs:b.beforeCapture.nowMs-command.startMs,latestAfterCommandMs:b.afterCapture.nowMs-command.startMs}));
const evidence=[];
async function scan(folder,prefix=''){
 for(const entry of fs.readdirSync(folder,{withFileTypes:true})){
  const relative=prefix+entry.name,absolute=folder+'/'+entry.name;
  if(entry.isDirectory())await scan(absolute,relative+'/');
  else if(entry.name!=='original-settings-private.json')evidence.push({file:relative,bytes:fs.statSync(absolute).size,sha256:await hash(absolute)});
 }
}
await scan(dir);
const result={at:new Date().toISOString(),campaign:name,sourceHEAD:'85efa4cbe1c8e16673ee0c16c37f3c10dbd499a3',
 decision:'ABORTED_CANDIDATE_PREFILTER_COST_KEEP_REFERENCE',comparisonQualified:false,performanceGainQualified:false,globalQualification:false,
 reference:{passCompleted:true,checks,gate:g,initialPhaseCounts:Object.fromEntries(Object.entries(before.phases).map(([k,v])=>[k,v.length])),
  timing:{first3DLoadMs:first('load-started'),first3DMeshMs:first('mesh-added'),first3DRenderSubmittedMs:first('first-render-submitted'),allRealOpaqueQueueEmptyReleasedSampleMs:complete.beginMs-command.startMs},
  sampledContinuity:{samples:samples.length,emptySamples:empty.length,firstEmptyMs:empty[0]?.beginMs-command.startMs,lastEmptyMs:empty.at(-1)?.beginMs-command.startMs},
  observationCost:{maxSampleMs:o.maxCostMs,maxCallbackMs:o.maxCallbackCostMs},memory,captureTimes},
 candidate:{passCompleted:false,gate:cg,transitionAttempted:false,compactApiRead:false,captureOrMemory:false},
 restoration:cleanup.checks,settingsDurable:true,evidence,
 limits:['Only the reference completed its natural early passage; no paired comparison and no candidate rendering/memory observation.',
 'Reference compact reader stage passed in this one run; no general native cost guarantee.',
 'Candidate wall duration exceeded before any compact API read. Cause (CPU, scheduling, preemption, other context) is unestablished.',
 'Timing is CPU render submission/sample state, not presentation or physical pixel coverage. PSS are snapshots, not peaks.',
 'Reference early capture shows an empty map with transient unavailable-relief message; later capture has a large white area above the visible map; final capture has map visible. No quantified display coverage claim.',
 'No retry or budget relaxation; previous closed campaigns preserved.'],visualReview:{earlyReference:true,laterReference:true,finalReference:true}};
fs.writeFileSync(dir+'/review.json',JSON.stringify(result,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({decision:result.decision,reference:{maxGateMs:g.maxCheckCostMs,phaseReads:g.phaseSummaryReads,timing:result.reference.timing,initialPhaseCounts:result.reference.initialPhaseCounts},candidate:{maxGateMs:cg.maxCheckCostMs,phaseReads:cg.phaseSummaryReads,stage:cg.lastStageOfSlowestCheck},restoration:result.restoration,settingsDurable:true}));
