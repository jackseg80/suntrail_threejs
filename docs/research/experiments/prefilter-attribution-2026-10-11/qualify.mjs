import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {prepare,hash} from './prepare.mjs';
import {snapshots} from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
const root=path.dirname(fileURLToPath(import.meta.url)),read=f=>JSON.parse(fs.readFileSync(root+'/'+f));
const tests=read('local-tests.json'),browser=read('browser-checks.json');
assert.equal(tests.exitCode,0);assert.equal(tests.passed,34);assert.equal(tests.failed,0);
assert.equal(read('check-result.json').exitCode,0);assert.equal(browser.passed,12);assert.equal(browser.failed,0);
const before=read('preservation-before.json');assert.deepEqual(snapshots(),before);
const prior=root+'/../loading-phase-summary-android-prepared-2026-10-11';
for(const file of ['phase-summary.mjs','native-run.mjs','page-early.mjs'])assert.equal(hash(root+'/'+file),hash(prior+'/'+file));
assert.equal(fs.readFileSync(root+'/pairing.mjs','utf8'),fs.readFileSync(prior+'/pairing.mjs','utf8').replaceAll('phase-summary','prefilter-profile'));
const consumed=['native-v1-phase-summary/execution.json','native-v1-phase-summary/cleanup.json',
 'native-v1-phase-summary/settings-durability.json','native-v1-phase-summary/review.json',
 'native-v1-phase-summary/pass-1-reference/gate.json','native-v1-phase-summary/pass-2-candidate/gate.json'];
const manifest=JSON.parse(fs.readFileSync('D:/Python/suntrail_threejs/docs/research/experiments/phase-summary-native-2026-10-11/manifest.json'));
for(const f of consumed){const pinned=manifest.find(e=>e.file===f);assert(pinned);assert.equal(hash(prior+'/'+f),pinned.sha256);}
const files=['early-gate.mjs','phase-summary.mjs','gate.test.mjs','authorization.test.mjs','native-run.mjs','page-early.mjs','pairing.mjs',
 'prepare.mjs','create-local.mjs','create-coordinator.mjs','qualify.mjs','protocol.json','package.json','eslint.config.mjs','.formatignore',
 'run-check.mjs','test-local.mjs','check-result.json','check.log','local-tests.json','local-tests.log','first-check.json',
 'local-tests-first.json','local-tests-fixture-final.json','check-fixture-final-result.json',
 'fixture.html','fixture.mjs','browser-check.mjs','api-browser.mjs','browser-checks.json','preservation-before.json',
 '../loading-phase-summary-android-prepared-2026-10-11/qualification-prepared.json',
 '../loading-phase-summary-android-prepared-2026-10-11/qualification-native-final.json',
 '../loading-phase-summary-android-prepared-2026-10-11/early-gate.mjs',
 '../loading-phase-summary-android-prepared-2026-10-11/prepare.mjs',
 '../loading-phase-summary-local-2026-10-11/qualification-local.json',
 '../loading-3d-current-attribution-local-2026-10-10/observer.mjs',
 '../loading-3d-current-attribution-local-2026-10-10/page-pilot.mjs',
 '../loading-mode-continuity-android-prepared-2026-10-10/protocol.mjs',
 '../loading-pilot-prepared-local-2026-10-09/page-pilot.mjs',
 '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs',
 '../loading-camera-convergence-android-prepared-v2-2026-10-09/campaign-lifecycle.mjs',
 '../loading-attribution-local-2026-10-09/intervals.mjs',
 '../solar-envelope-a53-2026-10-08/common.mjs',...consumed.map(f=>'../loading-phase-summary-android-prepared-2026-10-11/'+f)];
const q=await prepare({syntaxFormatLintPassed:true,regressionAndNewTests34:true,chromiumSyntheticChecks12:true,
 admissionDecisionsPreserved15Scenarios:true,sixSyntheticCostsAttributed:true,coarseReasonsWithoutExtraReads:true,
 fixedBudgetsAndBoundedRecord:true,freshAuthorizationGuard:true,coordinatorAndObserverOtherwiseUnchanged:true,
 compactReaderAndPairedAPKsUnchanged:true,closedCampaignEvidencePreserved:true,fiveWorkspacesPreserved:true},files);
console.log(JSON.stringify({checks:q.checks,reference:q.reference.file,candidate:q.artifact.file,newAPK:false,deviceAccess:false,nativeCostQualified:false,installationAuthorized:false}));
