// Local preparation only. Importing the coordinator does not touch ADB.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url));
const light=root+'/../loading-early-mode-light-local-2026-10-11';
const local=root+'/../loading-phase-summary-local-2026-10-11';
for(const f of ['early-gate.mjs','phase-summary.mjs'])fs.copyFileSync(local+'/'+f,root+'/'+f);
for(const f of ['page-early.mjs','pairing.mjs','native-run.mjs']){
 const original=fs.readFileSync(light+'/'+f,'utf8');
 const code=f==='pairing.mjs'?original.replaceAll('early-light','phase-summary'):original;
 assert(!fs.existsSync(root+'/'+f));fs.writeFileSync(root+'/'+f,code);
}
const tests=fs.readFileSync(local+'/gate.test.mjs','utf8')
 .replace("from '../loading-early-mode-light-local-2026-10-11/native-run.mjs'","from './native-run.mjs'")
 .replaceAll('early-light','phase-summary');
fs.writeFileSync(root+'/gate.test.mjs',tests,{flag:'wx'});
const additional=`
test('closed prior campaign names and authorizations cannot start the new lot',async()=>{
 assert(!validCampaign('native-v1-early-light','--authorized-early-light-comparison'));
 assert(!validCampaign('native-v1-early-mode','--authorized-early-mode-comparison'));
 assert(!validCampaign('native-v1-phase-summary','--authorized-early-light-comparison'));
 await assert.rejects(runNative('native-v1-early-light','--authorized-early-light-comparison'),/authorization/);
});
test('old prepared APKs cannot qualify as phase-summary APKs',async()=>{
 const {assertCompactEvidence}=await import('./prepare.mjs');
 assert.throws(()=>assertCompactEvidence({checks:{all:true},variants:[]}),/two matched/);
 assert.throws(()=>assertCompactEvidence({checks:{all:true},variants:[{variant:'reference',compactApi:false},{variant:'candidate',compactApi:false}]}),/compact/);
});
`;
fs.appendFileSync(root+'/gate.test.mjs',additional);
fs.writeFileSync(root+'/protocol.json',JSON.stringify({at:new Date().toISOString(),campaignName:'native-v1-phase-summary',
 authorization:'--authorized-phase-summary-comparison',order:['reference','candidate'],passSeconds:30,
 entry:{naturalPartial2D:true,opaqueImagesRequired:true,preparationOutstandingRequired:true,exactGridPhasesProfilePosePairing:true,
 maxCheckCostMs:5,maxWaitMs:20000,selectedTraceLimit:128,eventLimitPerTrace:256,phaseSummaryRequired:true,fullSnapshotAdmission:false},
 captures:['early after PSS','approximately 8 seconds with real brackets','final'],memory:['early before capture transfer','final'],
 restoration:'Exact incoming Diagnostic APK and raw settings, durability over two restarts; production/Progressive SHA UID firstInstallTime, forwards, brightness and five Git workspaces preserved; Diagnostic stopped.',
 abort:'Missing compact API, lost trace, cost above 5ms, missed natural opportunity, unmatched starts, any protocol guard. No retry, warm fallback, cache purge, load delay or prewarming.',
 claimsExcluded:['FPS','peak RAM','energy','global engine improvement','native display coverage'],
 deviceAccess:false,installationAuthorized:false,comparisonExecuted:false},null,2)+'\n',{flag:'wx'});
console.log('Fresh phase-summary coordinator and protocol prepared; no device access.');
