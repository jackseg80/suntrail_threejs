import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {hash,assertPrepared} from './prepare.mjs';
const root=path.dirname(fileURLToPath(import.meta.url)),dest='D:/Python/suntrail_threejs/docs/research/experiments/phase-summary-apks-2026-10-11';
const q=await assertPrepared();assert(!fs.existsSync(dest),'Preserve archive');fs.mkdirSync(dest,{recursive:true});
const selected=q.dependencies.filter(e=>!e.file.startsWith('../')&&!/\/(?:tests(?:-first-attempt)?|smoke)\.json$/.test(e.file)).map(e=>e.file);
selected.push('qualification-prepared.json','preservation-before.json','preservation-qualified.json','archive.mjs','commit-prepared.mjs');
for(const v of ['reference','candidate']){
 const raw=JSON.parse(fs.readFileSync(root+'/'+v+'/tests.json'));
 const first=v==='reference'?JSON.parse(fs.readFileSync(root+'/reference/tests-first-attempt.json')):null;
 const receipt={variant:v,reportSHA256:await hash(root+'/'+v+'/tests.json'),passed:raw.numPassedTests,failed:raw.numFailedTests,
  firstAttempt:first?{reportSHA256:await hash(root+'/reference/tests-first-attempt.json'),passed:first.numPassedTests,failed:first.numFailedTests,
  failedFiles:first.testResults.filter(r=>r.status!=='passed').map(r=>r.name.replace(root+'/','')),reason:'Diagnostic build variables incorrectly supplied to normal regression tests; fixed by separating stage environments.'}:null};
 fs.writeFileSync(root+'/'+v+'/tests-summary.json',JSON.stringify(receipt,null,2)+'\n',{flag:'wx'});selected.push(v+'/tests-summary.json');
 for(const f of ['tileDiagnostics.ts','tileDiagnosticPhases.ts','tileDiagnosticPhases.test.ts','tileDiagnosticPhaseApi.test.ts'])selected.push(v+'/source/src/modules/'+f);
}
const manifest=[];
for(const file of selected){assert(!file.includes('..'));fs.mkdirSync(path.dirname(dest+'/'+file),{recursive:true});fs.copyFileSync(root+'/'+file,dest+'/'+file,fs.constants.COPYFILE_EXCL);manifest.push({file,sha256:await hash(dest+'/'+file),bytes:fs.statSync(dest+'/'+file).size});}
fs.writeFileSync(dest+'/manifest.json',JSON.stringify(manifest,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({files:manifest.length,bytes:manifest.reduce((n,e)=>n+e.bytes,0)}));
