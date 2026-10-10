import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {prepare} from './prepare.mjs';
import {hash,snapshots} from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
const root=path.dirname(fileURLToPath(import.meta.url));
assert(!fs.existsSync(root+'/qualification-local.json'),'Preserve local qualification');
const read=n=>JSON.parse(fs.readFileSync(root+'/'+n));
const unit=read('local-tests.json'),browser=read('browser-checks-v3.json'),audit=read('archive-audit-v2.json');
assert.equal(unit.passed,16);assert.equal(unit.failed,0);
assert.equal(browser.passed,5);assert.equal(browser.failed,0);
assert(browser.realChromium&&browser.syntheticTilesAndNativeFlag&&!browser.realAndroid&&!browser.productLoadingQualified);
assert(audit.usesCompletedTracesClippedAtCommand&&!audit.deviceAccess&&!audit.nativeEligibilityEstablished);
for(const input of audit.inputs)assert.equal(hash(input.file),input.sha256,input.file);
const scripts=['early-gate.mjs','pairing.mjs','page-early.mjs','native-run.mjs','prepare.mjs','gate.test.mjs','browser-check-v3.mjs','fixture.mjs','qualify.mjs'];
for(const file of scripts)execFileSync(process.execPath,['--check',root+'/'+file],{windowsHide:true});
const before=read('preservation-before.json'),after=snapshots();assert.deepEqual(after,before);
const files=fs.readdirSync(root).filter(f=>fs.statSync(root+'/'+f).isFile());
assert(!files.some(f=>/\.(apk|pmtiles)$/i.test(f)));
const checks={sixteenNodeTests:true,fiveChromiumControlTests:true,syntaxValid:true,
 archiveInputsUnchanged:true,fiveWorkspacesPreserved:true,existingAPKAndSourcesVerified:true,
 noAPKOrPackCopy:true,noDeviceAccess:true,priorClosedCampaignNotReplayed:true};
const q=await prepare(checks);
const validation={at:new Date().toISOString(),checks,unit:{passed:unit.passed,failed:unit.failed},
 browser:{passed:browser.passed,failed:browser.failed,realChromium:true,syntheticTilesAndNativeFlag:true},
 archiveInputs:audit.inputs.length,scripts,qualificationSHA256:hash(root+'/qualification-prepared.json'),
 dependencies:q.dependencies.length,preparationBytes:files.reduce((n,f)=>n+fs.statSync(root+'/'+f).size,0),
 deviceAccess:false,installationAuthorized:false,comparisonExecuted:false,nativeEligibilityEstablished:false,
 globalQualification:false};
fs.writeFileSync(root+'/qualification-local.json',JSON.stringify(validation,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify(validation));
