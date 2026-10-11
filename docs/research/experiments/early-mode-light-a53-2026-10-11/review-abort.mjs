import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {assertPrepared} from './prepare.mjs';
import {hash,snapshots} from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
const root=path.dirname(fileURLToPath(import.meta.url)),out=root+'/native-v1-early-light';
assert(!fs.existsSync(out+'/review-abort.json'),'Preserve consumed review');
const read=n=>JSON.parse(fs.readFileSync(out+'/'+n+'.json'));
const q=await assertPrepared(),execution=read('execution'),cleanup=read('cleanup'),durability=read('settings-durability');
const preflight=read('preflight'),gate=read('pass-1-reference/gate'),pageCleanup=read('pass-1-reference/page-cleanup');
assert.equal(execution.completed,false);assert.equal(execution.captured,true);
assert.equal(execution.failures.length,1);assert.equal(execution.failures[0].phase,'comparison');
assert(execution.failures[0].error.includes('Gate cost exceeded'));
assert.equal(gate.status,'guard-failed');assert.equal(gate.error,'Gate cost exceeded');
assert(gate.maxCheckCostMs>5);assert.equal(gate.before,null);assert.equal(gate.command,null);
assert(Object.values(pageCleanup).every(v=>v===true));
assert(!fs.existsSync(out+'/pass-2-candidate'));assert(!fs.existsSync(out+'/pass-1-reference/observation.json'));
assert(Object.values(cleanup.checks).every(v=>v===true));
assert(durability.survivesRestart&&durability.cycles.length===2);
assert(durability.cycles.every(c=>c.exactWrite&&c.exactBeforeStop));assert(durability.cycles[1].exactOnOpen);
const referenceInstall=read('install-pass-1-reference'),restoreInstall=read('install-original');
assert.equal(referenceInstall.after.sha256,q.reference.sha256);
assert.equal(restoreInstall.after.sha256,preflight.original.sha256);
const ids=Object.keys(preflight.before);
for(const id of ids)for(const key of ['sha256','uid','firstInstallTime'])
 assert.equal(cleanup.after[id][key],preflight.before[id][key],id+' '+key);
assert.deepEqual(snapshots(),preflight.workspacesBefore);
const inputs=['preflight.json','install-pass-1-reference.json','install-original.json','execution.json',
 'cleanup.json','settings-durability.json','pass-1-reference/gate.json','pass-1-reference/page-cleanup.json'];
const result={at:new Date().toISOString(),campaign:'native-v1-early-light',
 outcome:'ABORTED_PROTOCOL_COST_LIMIT_KEEP_REFERENCE',humanAuthorization:'Oui, installe et compare',
 protocolCompleted:false,comparisonQualified:false,performanceGainQualified:false,globalQualification:false,
 sourceHEAD:'055a7d25b6bf6570ec4fb6a0b1dbd837748cd77c',
 gate:{...gate,limitMs:5},candidateInstalled:false,transitionTriggered:false,
 measured3DPasses:0,memoryMeasurement:false,nativeCapture:false,
 restoration:cleanup.checks,settingsDurable:true,pageCleanup,
 packages:ids.map(id=>({id,beforeSHA256:preflight.before[id].sha256,afterSHA256:cleanup.after[id].sha256,
 uid:cleanup.after[id].uid,firstInstallTime:cleanup.after[id].firstInstallTime})),
 inputs:inputs.map(file=>({file,sha256:hash(out+'/'+file),bytes:fs.statSync(out+'/'+file).size})),
 limits:['The admission check exceeded its 5 ms budget on the reference before any 3D transition. No A/B comparison was executed.',
 'The recorded control interval is instrumentation timing, not a product loading or frame-time measurement. Its stage intervals were recorded, including possible preemption; they do not isolate CPU usage.',
 'No replay, relaxed threshold, cache purge or candidate installation was performed. The campaign remains consumed.',
 'Local synthetic Chromium tests did not establish native admission feasibility; this attempt failed that native guard.']};
fs.writeFileSync(out+'/review-abort.json',JSON.stringify(result,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify(result));
