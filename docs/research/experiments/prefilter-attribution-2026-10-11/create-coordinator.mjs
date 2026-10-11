// Reuse the verified paired APKs; prepare a new, separately authorized campaign only.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url)),prior=root+'/../loading-phase-summary-android-prepared-2026-10-11';
for(const file of ['native-run.mjs','page-early.mjs','pairing.mjs']){
 const source=fs.readFileSync(prior+'/'+file,'utf8');
 const updated=file==='pairing.mjs'?source.replaceAll('phase-summary','prefilter-profile'):source;
 assert(!fs.existsSync(root+'/'+file));fs.writeFileSync(root+'/'+file,updated,{flag:'wx'});
}
fs.writeFileSync(root+'/protocol.json',JSON.stringify({at:new Date().toISOString(),name:'native-v1-prefilter-profile',
 authorization:'--authorized-prefilter-profile-comparison',order:['reference','candidate'],passSeconds:30,
 budgetMs:5,waitMs:20000,detailedCadenceMs:100,exactPartialEntryRequired:true,compactPhaseAPIRequired:true,
 diagnosticSchema:1,maxNamedStages:12,worstCheckRecordsRetained:1,rejectionReasons:'fixed counters; no per-frame history',
 diagnosticCostIncluded:true,APKRebuild:false,
 abort:'Over-budget, unmatched natural start, missing/lost trace or any previous guard. No retry or budget relaxation.',
 restoration:'Exact incoming Diagnostic APK and raw settings durable across two restarts; production and Progressive SHA/UID/firstInstallTime, forwards, brightness, five Git workspaces unchanged; Diagnostic stopped.',
 interpretation:'Wall durations identify code regions, not CPU versus scheduling/preemption. Synthetic fixtures do not establish A53 cost or rendering gain.',
 deviceAccess:false,installationAuthorized:false,comparisonExecuted:false},null,2)+'\n',{flag:'wx'});
console.log('Fresh coordinator prepared locally; verified APKs reused, no device access.');
