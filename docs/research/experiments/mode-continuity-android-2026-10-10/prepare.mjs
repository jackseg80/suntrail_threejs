import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url)),main=path.resolve(root,'../../..');
export async function hash(file){const h=crypto.createHash('sha256');for await(const c of fs.createReadStream(file))h.update(c);return h.digest('hex');}
export async function assertPrepared(){
  const q=JSON.parse(fs.readFileSync(root+'/qualification-prepared.json'));
  assert(Object.values(q.checks).every(v=>v===true));
  for(const f of [q.artifact,q.reference,...q.restorationArtifacts,...q.dependencies])
    assert.equal(await hash(path.resolve(root,f.file)),f.sha256,f.file);
  for(const f of q.mainSources)assert.equal(await hash(main+'/'+f.file),f.sha256,f.file);
  for(const f of q.candidateSources)assert.equal(await hash(root+'/source/'+f.file),f.sha256,f.file);
  return q;
}
export async function prepare(checks){
  assert(!fs.existsSync(root+'/qualification-prepared.json'),'Do not overwrite qualification');
  assert(Object.values(checks).every(v=>v===true));
  const v=JSON.parse(fs.readFileSync(root+'/apk-verification.json'));
  assert(Object.values(v.checks).every(Boolean));
  const q={at:new Date().toISOString(),checks,
    artifact:v.candidate,
    reference:{file:'../loading-zoom-in-continuity-android-prepared-2026-10-10/suntrail-zoom-zoom2d-diagnostic.apk',sha256:v.reference.sha256},
    restorationArtifacts:[{file:'../loading-camera-convergence-android-prepared-v2-2026-10-09/suntrail-loading-A-diagnostic.apk',sha256:'d69483582600bfe9869e5a5d39bbe9decee5f9976fd79ebe37e39cf22e6de331'}],
    mainSources:JSON.parse(fs.readFileSync(root+'/build-policy.json')).copiedFiles.filter(f =>
      /^(src\/|android\/|scripts\/|public\/|e2e\/)/.test(f.file) && f.file !== 'e2e/tracksheet.test.ts' ||
      /^(package(?:-lock)?\.json|.*config\.(?:ts|mjs)|\.prettierrc|\.gitattributes)$/.test(f.file)),
    candidateSources:JSON.parse(fs.readFileSync(root+'/source-manifest.json')),dependencies:[],
    nativeExecuted:false,installed:false,globalQualification:false};
  q.mainSources.push({file:'e2e/tracksheet.test.ts',sha256:await hash(main+'/e2e/tracksheet.test.ts')});
  const files=['protocol.mjs','page-comparison.mjs','native-run.mjs','prepare.mjs','protocol.test.mjs','protocol-tests.json',
    'build.mjs','package_apk.py','test_package_apk.py','verify_apk.py',
    'source/vite.mode-diagnostic.config.mts','source/public/diagnostic/catalog.json',
    '../loading-mode-continuity-local-2026-10-10/qualification-local.json',
    'apk-verification.json','packaging.json','packaging-cleanup.json','source-manifest.json','build-policy.json','stages.json',
    'smoke-corrected.json','smoke-corrected-result.json','smoke-reference-full.json','main-tests-result.json','main-tests.json','main-check-result.json','e2e-format-result.json',
    '../loading-3d-current-attribution-local-2026-10-10/observer.mjs',
    '../loading-3d-current-attribution-local-2026-10-10/page-pilot.mjs',
    '../loading-3d-current-attribution-local-2026-10-10/analyze.mjs',
    '../loading-camera-convergence-android-prepared-v2-2026-10-09/campaign-lifecycle.mjs',
    '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs',
    '../loading-pilot-prepared-local-2026-10-09/page-pilot.mjs',
    '../loading-attribution-local-2026-10-09/intervals.mjs',
    '../solar-envelope-a53-2026-10-08/common.mjs'];
  for(const file of files)q.dependencies.push({file,sha256:await hash(path.resolve(root,file))});
  for(const f of [q.artifact,q.reference,...q.restorationArtifacts])assert.equal(await hash(path.resolve(root,f.file)),f.sha256);
  for(const f of q.mainSources)assert.equal(await hash(main+'/'+f.file),f.sha256,f.file);
  for(const f of q.candidateSources)assert.equal(await hash(root+'/source/'+f.file),f.sha256,f.file);
  fs.writeFileSync(root+'/qualification-prepared.json',JSON.stringify(q,null,2)+'\n',{flag:'wx'});
  return q;
}
