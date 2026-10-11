import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url));
export async function hash(file){const h=crypto.createHash('sha256');for await(const c of fs.createReadStream(file))h.update(c);return h.digest('hex');}
export function assertCompactEvidence(e){
 assert(e.variants?.length===2,'Exactly two matched APKs required');
 assert.deepEqual(e.variants.map(v=>v.variant),['reference','candidate']);
 assert(e.variants.every(v=>v.compactApi===true),'Both APKs must expose the compact API');
 assert(Object.values(e.checks).every(v=>v===true));
}
export async function assertPrepared(){
 const q=JSON.parse(fs.readFileSync(root+'/qualification-prepared.json'));
 assert(Object.values(q.checks).every(v=>v===true));
 const e=JSON.parse(fs.readFileSync(root+'/apk-verification.json'));assertCompactEvidence(e);
 for(const f of [q.artifact,q.reference,...q.restorationArtifacts,...q.dependencies])assert.equal(await hash(path.resolve(root,f.file)),f.sha256,f.file);
 for(const f of q.mainSources)assert.equal(await hash('D:/Python/suntrail_threejs/'+f.file),f.sha256,f.file);
 for(const v of ['reference','candidate'])for(const f of q.sources[v])assert.equal(await hash(root+'/'+v+'/source/'+f.file),f.sha256,f.file);
 return q;
}
