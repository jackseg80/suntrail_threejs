import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {assertPrepared as priorPrepared} from '../loading-phase-summary-android-prepared-2026-10-11/prepare.mjs';
const root=path.dirname(fileURLToPath(import.meta.url));
export const hash=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
export async function assertPrepared(){
 const q=JSON.parse(fs.readFileSync(root+'/qualification-prepared.json'));
 assert(Object.values(q.checks).every(v=>v===true));
 for(const e of q.dependencies)assert.equal(hash(path.resolve(root,e.file)),e.sha256,e.file);
 await priorPrepared();return q;
}
export async function prepare(checks,files){
 assert(!fs.existsSync(root+'/qualification-prepared.json'),'Preserve qualification');
 assert(Object.values(checks).every(v=>v===true));
 const old=await priorPrepared();
 const locate=a=>({...a,file:'../loading-phase-summary-android-prepared-2026-10-11/'+a.file});
 const q={at:new Date().toISOString(),checks,reference:locate(old.reference),artifact:locate(old.artifact),
 restorationArtifacts:old.restorationArtifacts.map(locate),dependencies:files.map(file=>({file,sha256:hash(path.resolve(root,file))})),
 newAPK:false,newPackCopy:false,deviceAccess:false,installationAuthorized:false,comparisonExecuted:false,
 nativeCostQualified:false,globalQualification:false,productIntegrated:false};
 fs.writeFileSync(root+'/qualification-prepared.json',JSON.stringify(q,null,2)+'\n',{flag:'wx'});await assertPrepared();return q;
}
