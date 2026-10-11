import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {assertPrepared as priorPrepared} from '../loading-mode-continuity-android-prepared-2026-10-10/prepare.mjs';
const root=path.dirname(fileURLToPath(import.meta.url));
const hash=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
export async function assertPrepared(){
  const q=JSON.parse(fs.readFileSync(root+'/qualification-prepared.json'));
  assert(Object.values(q.checks).every(v=>v===true));
  for(const e of q.dependencies)assert.equal(hash(path.resolve(root,e.file)),e.sha256,e.file);
  await priorPrepared();return q;
}
export async function prepare(checks){
  assert(!fs.existsSync(root+'/qualification-prepared.json'),'Preserve prepared qualification');
  assert(Object.values(checks).every(v=>v===true));
  const prior=await priorPrepared();
  const locate=a=>({...a,file:'../loading-mode-continuity-android-prepared-2026-10-10/'+a.file});
  const q={at:new Date().toISOString(),checks,artifact:locate(prior.artifact),reference:locate(prior.reference),
    restorationArtifacts:prior.restorationArtifacts.map(locate),dependencies:[],
    nativeEligibilityEstablished:false,newAPK:false,packCopied:false,deviceAccess:false,
    installationAuthorized:false,comparisonExecuted:false,globalQualification:false};
  const files=['early-gate.mjs','pairing.mjs','page-early.mjs','native-run.mjs','prepare.mjs','gate.test.mjs',
    'local-tests.json','browser-check.mjs','fixture.html','fixture.mjs','browser-checks.json','qualify.mjs',
    '../loading-early-mode-continuity-local-2026-10-10/early-gate.mjs',
    '../loading-early-mode-continuity-local-2026-10-10/archive-audit-v2.json',
    '../loading-early-mode-continuity-local-2026-10-10/qualification-native-final.json',
    '../loading-mode-continuity-android-prepared-2026-10-10/prepare.mjs',
    '../loading-mode-continuity-android-prepared-2026-10-10/protocol.mjs',
    '../loading-mode-continuity-android-prepared-2026-10-10/qualification-prepared.json',
    '../loading-mode-continuity-android-prepared-2026-10-10/qualification-native-final.json',
    '../loading-3d-current-attribution-local-2026-10-10/observer.mjs',
    '../loading-3d-current-attribution-local-2026-10-10/page-pilot.mjs',
    '../loading-pilot-prepared-local-2026-10-09/page-pilot.mjs',
    '../loading-camera-convergence-android-prepared-v2-2026-10-09/campaign-lifecycle.mjs',
    '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs',
    '../solar-envelope-a53-2026-10-08/common.mjs'];
  for(const file of files)q.dependencies.push({file,sha256:hash(path.resolve(root,file))});
  fs.writeFileSync(root+'/qualification-prepared.json',JSON.stringify(q,null,2)+'\n',{flag:'wx'});
  return q;
}
