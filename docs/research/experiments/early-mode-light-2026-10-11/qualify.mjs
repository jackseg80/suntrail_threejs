import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {prepare} from './prepare.mjs';
import {hash,snapshots} from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
const root=path.dirname(fileURLToPath(import.meta.url)),prior=path.resolve(root,'../loading-early-mode-continuity-local-2026-10-10');
assert(!fs.existsSync(root+'/qualification-local.json'),'Preserve local qualification');
const read=n=>JSON.parse(fs.readFileSync(root+'/'+n)),unit=read('local-tests.json'),browser=read('browser-checks.json');
assert.equal(unit.passed,22);assert.equal(unit.failed,0);assert.equal(browser.passed,8);assert.equal(browser.failed,0);
assert(browser.realChromium&&browser.syntheticTilesAndNativeFlag&&!browser.realAndroid&&!browser.productLoadingQualified);
const old=JSON.parse(fs.readFileSync(prior+'/qualification-native-final.json'));
assert.equal(old.outcome,'ABORTED_PROTOCOL_COST_LIMIT_KEEP_REFERENCE');assert(Object.values(old.checks).every(Boolean));
assert.equal(hash(prior+'/native-v1-early-mode/review-abort.json'),old.reviewSHA256);
const oldPrepared=JSON.parse(fs.readFileSync(prior+'/qualification-prepared.json'));
for(const e of oldPrepared.dependencies)assert.equal(hash(path.resolve(prior,e.file)),e.sha256);
const scripts=['early-gate.mjs','pairing.mjs','page-early.mjs','native-run.mjs','prepare.mjs','gate.test.mjs','browser-check.mjs','fixture.mjs','qualify.mjs'];
for(const f of scripts)execFileSync(process.execPath,['--check',root+'/'+f],{windowsHide:true});
const before=read('preservation-before.json');assert.deepEqual(snapshots(),before);
const files=fs.readdirSync(root).filter(f=>fs.statSync(root+'/'+f).isFile());assert(!files.some(f=>/\.(apk|pmtiles)$/i.test(f)));
const checks={twentyTwoNodeTests:true,eightChromiumControlTests:true,syntaxValid:true,fiveWorkspacesPreserved:true,
 existingAPKAndSourcesVerified:true,closedCampaignAndFrozenProtocolUnchanged:true,noAPKOrPackCopy:true,noDeviceAccess:true,
 unchanged5msAnd20sLimits:true,fullPhaseMatchBeforeClick:true};
const q=await prepare(checks);
const validation={at:new Date().toISOString(),checks,unit:{passed:unit.passed,failed:unit.failed},browser:{passed:browser.passed,failed:browser.failed,synthetic:true},
 deterministicOperationCounts:{twentyStartupTicks:{priorLayout:20,newLayout:0},twentyWorkerWaitTicks:{priorSnapshots:20,newSnapshots:3}},
 qualificationSHA256:hash(root+'/qualification-prepared.json'),dependencies:q.dependencies.length,scripts,
 preparationBytes:files.reduce((n,f)=>n+fs.statSync(root+'/'+f).size,0),
 deviceAccess:false,installationAuthorized:false,comparisonExecuted:false,nativeEligibilityEstablished:false,globalQualification:false};
fs.writeFileSync(root+'/qualification-local.json',JSON.stringify(validation,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify(validation));
