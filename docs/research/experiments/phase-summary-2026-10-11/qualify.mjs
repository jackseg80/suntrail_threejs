import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import ts from 'typescript';
import {snapshots} from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
import {assertPrepared as priorPrepared} from '../loading-early-mode-light-local-2026-10-11/prepare.mjs';
const root=path.dirname(fileURLToPath(import.meta.url)),main='D:/Python/suntrail_threejs';
const hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const read=f=>JSON.parse(fs.readFileSync(root+'/'+f));
assert(!fs.existsSync(root+'/qualification-local.json'),'Preserve qualification');
const modules=read('module-tests-final.json'),gate=read('local-tests.json'),browser=read('browser-checks.json'),types=read('project-types.json');
assert.equal(modules.numTotalTests,16);assert.equal(modules.numPassedTests,16);assert.equal(modules.numFailedTests,0);
assert.equal(gate.passed,25);assert.equal(gate.failed,0);assert.equal(browser.passed,10);assert.equal(browser.failed,0);
assert.equal(types.diagnostics.length,0);assert.equal(types.projectFiles,328);assert.equal(types.writesToProduct,false);
assert(browser.realChromium&&browser.syntheticTilesAndNativeFlag&&!browser.realAndroid);
assert.equal(fs.readFileSync(root+'/phase-summary.mjs','utf8'),ts.transpileModule(fs.readFileSync(root+'/lab/tileDiagnosticPhases.ts','utf8'),
 {compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}}).outputText);
await priorPrepared();
const prior=path.resolve(root,'../loading-early-mode-light-local-2026-10-11');
const priorReview=JSON.parse(fs.readFileSync(prior+'/native-v1-early-light/review-abort.json'));
for(const e of priorReview.inputs)assert.equal(hash(prior+'/native-v1-early-light/'+e.file),e.sha256);
const before=read('preservation-before.json');assert.deepEqual(snapshots(),before);
const scripts=['early-gate.mjs','gate.test.mjs','browser-check.mjs','fixture.mjs','phase-summary.mjs','project-types.mjs','qualify.mjs'];
for(const f of scripts)execFileSync(process.execPath,['--check',root+'/'+f],{windowsHide:true});
let diff;try{diff=execFileSync('git',['diff','--no-index','--','src/modules/tileDiagnostics.ts',path.relative(main,root+'/lab/tileDiagnostics.ts').replaceAll('\\','/')],
 {cwd:main,encoding:'utf8',windowsHide:true});}catch(e){assert.equal(e.status,1);diff=e.stdout;}
assert(diff&&diff.includes('phaseSummary: getTileDiagnosticPhaseSummary'));
diff=diff.replaceAll('b/'+path.relative(main,root+'/lab/tileDiagnostics.ts').replaceAll('\\','/'),'b/src/modules/tileDiagnostics.ts');
const helper=fs.readFileSync(root+'/lab/tileDiagnosticPhases.ts','utf8').replaceAll('\r\n','\n').trimEnd().split('\n');
diff+='diff --git a/src/modules/tileDiagnosticPhases.ts b/src/modules/tileDiagnosticPhases.ts\nnew file mode 100644\n--- /dev/null\n+++ b/src/modules/tileDiagnosticPhases.ts\n@@ -0,0 +1,'+helper.length+' @@\n'+helper.map(l=>'+'+l).join('\n')+'\n';
fs.writeFileSync(root+'/diagnostic-phase-summary-v2.patch',diff,{flag:'wx'});
const scratch=root+'/patch-roundtrip-v2';fs.mkdirSync(scratch+'/src/modules',{recursive:true});
fs.copyFileSync(main+'/src/modules/tileDiagnostics.ts',scratch+'/src/modules/tileDiagnostics.ts',fs.constants.COPYFILE_EXCL);
const env={...process.env,GIT_CEILING_DIRECTORIES:root};
try{execFileSync('git',['rev-parse','--show-toplevel'],{cwd:scratch,env,stdio:'pipe'});assert.fail('Roundtrip must be isolated from product Git');}catch(e){assert.equal(e.status,128);}
for(const args of [['apply','--check',root+'/diagnostic-phase-summary-v2.patch'],['apply',root+'/diagnostic-phase-summary-v2.patch']])
 execFileSync('git',args,{cwd:scratch,env,windowsHide:true});
for(const file of ['tileDiagnostics.ts','tileDiagnosticPhases.ts'])assert.equal(fs.readFileSync(scratch+'/src/modules/'+file,'utf8').replaceAll('\r\n','\n'),
 fs.readFileSync(root+'/lab/'+file,'utf8').replaceAll('\r\n','\n'));
assert.deepEqual(snapshots(),before);
const files=['lab/tileDiagnosticPhases.ts','lab/tileDiagnostics.ts','lab/tileCache.ts','lab/tileDiagnosticPhases.test.ts','lab/tileDiagnostics.test.ts','lab/phaseApi.test.ts',
 'package.json','tsconfig.json','vitest.config.mts','eslint.config.mjs','project-types.mjs','project-types.json','module-tests-final.json','local-tests.json','browser-checks.json',
 ...scripts.filter(f=>f!=='project-types.mjs'),'api-browser.mjs','fixture.html','pairing.mjs','diagnostic-phase-summary-v2.patch'];
const q={at:new Date().toISOString(),checks:{labCheckPassed:true,moduleTests16:true,gateTests25:true,chromiumTests10:true,virtualProjectTypes328:true,
 generatedHelperMatchesSource:true,patchRoundtrip:true,fiveWorkspacesPreserved:true,priorQualifiedSourcesAndAPKsUnchanged:true,consumedEvidenceUnchanged:true},
 productSource:{file:'src/modules/tileDiagnostics.ts',sha256:hash(main+'/src/modules/tileDiagnostics.ts')},
 dependencies:[...new Set(files)].map(file=>({file,sha256:hash(root+'/'+file)})),
 nativeReady:false,newAPKRequired:true,compatibleWithExistingAPKs:false,productIntegrated:false,deviceAccess:false,
 newAPK:false,packCopied:false,installationAuthorized:false,comparisonExecuted:false,globalQualification:false};
fs.writeFileSync(root+'/qualification-local.json',JSON.stringify(q,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({checks:q.checks,dependencies:q.dependencies.length,newAPKRequired:q.newAPKRequired,deviceAccess:false}));
