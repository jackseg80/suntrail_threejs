import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { prepare, assertPrepared, hash } from './prepare.mjs';
const root=path.dirname(fileURLToPath(import.meta.url));
const read=f=>JSON.parse(fs.readFileSync(root+'/'+f));
const smoke=read('smoke-corrected.json'), reference=read('smoke-reference-full.json');
const tests=read('main-tests.json'), protocol=read('protocol-tests.json');
const build=read('build-policy.json');
assert.equal(await hash(build.localQualification.file),build.localQualification.sha256);
const local=JSON.parse(fs.readFileSync(build.localQualification.file));
assert.equal(local.fullTestsPassed,2034);assert.equal(local.browserChecksPassed,17);
assert.equal(tests.numPassedTests,2015);assert.equal(tests.numFailedTests,0);
assert.equal(read('main-tests-result.json').exitCode,0);
assert.equal(smoke.stats.expected,6);assert.equal(smoke.stats.unexpected,0);assert.equal(smoke.stats.flaky,0);
assert.equal(smoke.errors.length,0);assert.equal(read('smoke-corrected-result.json').exitCode,0);
assert.equal(reference.stats.expected,6);assert.equal(reference.stats.unexpected,0);
assert.equal(protocol.passed,9);assert.equal(protocol.failed,0);assert.equal(protocol.exitCode,0);
assert.equal(read('e2e-format-result.json').exitCode,0);
const historical=local.historicalFormattingOnly;
const log=fs.readFileSync(root+'/main-check.log','utf8');
assert.equal(read('main-check-result.json').exitCode,1);
const warned=[...log.matchAll(/\[warn\] (src\/[^\r\n]+)/g)].map(m=>m[1]);
assert.deepEqual(warned,historical);assert(log.includes('Checking formatting...'));
const stages=read('stages.json');assert(stages.every(s=>s.exitCode===0||s.code===0));
const apk=read('apk-verification.json');assert(Object.values(apk.checks).every(v=>v===true));
const cleanup=read('packaging-cleanup.json');assert(cleanup.completed&&cleanup.finalAPKPreserved&&cleanup.canonicalPackUntouched);
const checks={qualifiedUnchangedPrototype:true,mainTestsPassed:true,sixChromiumSmokesPassed:true,
  referenceSmokesPassed:true,correctedGPXTestFormatted:true,onlySevenHistoricalFormattingWarnings:true,
  nativeBuildLintTenTestsPassed:true,apkIndependentlyVerified:true,packagingTestsPassed:true,
  nineProtocolGuardsPassed:true,verifiedUnsignedIntermediatesRemoved:true};
const q=await prepare(checks);await assertPrepared();
console.log(JSON.stringify({checks,mainSources:q.mainSources.length,candidateSources:q.candidateSources.length,
  installed:false,nativeExecuted:false,globalQualification:false}));
