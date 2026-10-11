import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {hash,assertPrepared,assertCompactEvidence} from './prepare.mjs';
import {snapshots,main} from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
import {assertPrepared as priorPrepared} from '../loading-mode-continuity-android-prepared-2026-10-10/prepare.mjs';
const root=path.dirname(fileURLToPath(import.meta.url)),read=f=>JSON.parse(fs.readFileSync(root+'/'+f));
assert(!fs.existsSync(root+'/qualification-prepared.json'),'Preserve qualified lot');
const apk=read('apk-verification.json');assertCompactEvidence(apk);
await priorPrepared();
const before=read('preservation-before.json');assert.deepEqual(snapshots(),before);
const tests=read('protocol-tests-result.json');assert.equal(tests.exitCode,0);
const log=fs.readFileSync(root+'/protocol-tests.log','utf8');assert(log.includes('# pass 27')&&log.includes('# fail 0'));
for(const v of ['reference','candidate']){
 const smoke=read(v+'/smoke.json');assert.equal(smoke.stats.expected,7);assert.equal(smoke.stats.unexpected,0);assert.equal(smoke.stats.flaky,0);assert.equal(smoke.errors.length,0);
 assert.equal(read('smoke-'+v+'-result.json').exitCode,0);
}
const cleanup=read('cleanup.json');assert(cleanup.finalAPKsPreserved&&cleanup.canonicalPackPreserved&&!cleanup.userFilesOrCachesRemoved);
const prior=await priorPrepared();
const q={at:new Date().toISOString(),checks:{twoMatchedCompactAPKs:true,referenceTests2026:true,candidateTests2045:true,
 nativeTenTestsPerVariantLintBuild:true,packagingTestsFourPerVariant:true,signaturePackDEXWorkersVerified:true,
 onlyContinuityDeltaBetweenVariants:true,realCacheRetained:true,chromiumSevenChecksEach:true,
 protocolGuards27:true,verifiedIntermediatesRemoved:true,priorSourcesAndArtifactsUnchanged:true,fiveWorkspacesPreserved:true,
 onlySevenHistoricalFormattingWarnings:true},
 reference:apk.variants[0],artifact:apk.variants[1],
 restorationArtifacts:[prior.artifact,prior.reference,...prior.restorationArtifacts].map(e=>({...e,file:'../loading-mode-continuity-android-prepared-2026-10-10/'+e.file})),
 sources:{reference:read('reference/source-manifest.json'),candidate:read('candidate/source-manifest.json')},
 mainSources:read('reference/build-policy.json').copiedFiles.filter(e=>/^(src\/|android\/|scripts\/|public\/|e2e\/)/.test(e.file)||/^(package(?:-lock)?\.json|.*config\.(?:ts|mts|mjs)|\.prettierrc|\.gitattributes)$/.test(e.file)),dependencies:[],
 deviceAccess:false,installed:false,installationAuthorized:false,comparisonExecuted:false,nativeEligibilityEstablished:false,
 compactInstrumentationNativeCostQualified:false,globalQualification:false,productIntegrated:false};
const files=['build.mjs','create-protocol.mjs','early-gate.mjs','phase-summary.mjs','pairing.mjs','native-run.mjs','page-early.mjs','prepare.mjs','gate.test.mjs',
 'protocol.json','protocol-tests.log','protocol-tests-result.json','verify_apks.py','apk-verification.json','cleanup-intermediates.mjs','cleanup.json',
 'validate-browser.mjs','phase-api.spec.ts','smoke-reference-result.json','smoke-candidate-result.json','qualify.mjs',
 '../loading-phase-summary-local-2026-10-11/qualification-local.json',
 '../loading-mode-continuity-android-prepared-2026-10-10/prepare.mjs',
 '../loading-mode-continuity-android-prepared-2026-10-10/protocol.mjs',
 '../loading-camera-convergence-android-prepared-v2-2026-10-09/campaign-lifecycle.mjs',
 '../loading-3d-current-attribution-local-2026-10-10/observer.mjs',
 '../loading-3d-current-attribution-local-2026-10-10/page-pilot.mjs',
 '../loading-pilot-prepared-local-2026-10-09/page-pilot.mjs',
 '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs',
 '../loading-attribution-local-2026-10-09/intervals.mjs',
 '../solar-envelope-a53-2026-10-08/common.mjs'];
for(const v of ['reference','candidate'])for(const f of ['package_apk.py','test_package_apk.py','build-policy.json','stages.json','tests.json',
 'packaging.json','execution.json','source-manifest.json','web-manifest.json','smoke.json',
 'source/vite.phase-diagnostic.config.mts','source/public/diagnostic/catalog.json','source/playwright.phase.config.mts','source/e2e/phase-api.spec.ts'])files.push(v+'/'+f);
if(fs.existsSync(root+'/reference/tests-first-attempt.json'))files.push('reference/tests-first-attempt.json');
for(const file of files)q.dependencies.push({file,sha256:await hash(path.resolve(root,file))});
fs.writeFileSync(root+'/qualification-prepared.json',JSON.stringify(q,null,2)+'\n',{flag:'wx'});await assertPrepared();
fs.writeFileSync(root+'/preservation-qualified.json',JSON.stringify(snapshots(),null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({checks:q.checks,artifacts:[q.reference.file,q.artifact.file],deviceAccess:false,installationAuthorized:false,nativeCostQualified:false}));
