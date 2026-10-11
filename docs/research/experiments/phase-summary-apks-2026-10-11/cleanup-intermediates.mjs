// Remove only this lot's verified unsigned/aligned scratch APKs; never caches or old artifacts.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {hash} from './prepare.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)));
const evidence=JSON.parse(fs.readFileSync(root+'/apk-verification.json'));
assert(Object.values(evidence.checks).every(v=>v===true));
const removed=[];
for(const v of evidence.variants){
 const dir=path.resolve(root,v.variant);assert(dir.startsWith(root+path.sep));
 const p=JSON.parse(fs.readFileSync(dir+'/packaging.json'));
 assert.equal(await hash(root+'/'+v.file),v.sha256);
 for(const e of p.temporaryArtifacts){
  assert(['candidate-unsigned.apk','candidate-aligned.apk'].includes(e.file));
  const target=path.resolve(dir,e.file);assert(target.startsWith(dir+path.sep));
  assert.equal(await hash(target),e.sha256);assert.equal(fs.statSync(target).size,e.bytes);
 }
 for(const e of p.temporaryArtifacts){fs.unlinkSync(path.resolve(dir,e.file));removed.push({file:v.variant+'/'+e.file,bytes:e.bytes,sha256:e.sha256});}
 assert.equal(await hash(root+'/'+v.file),v.sha256);
}
assert.equal(await hash('D:/Python/suntrail_threejs/public/diagnostic/suntrail-pack-switzerland-v6.pmtiles'),'ae8aa8c3da5f7b1cbc34a294d27cb7478ba3e290de8e469ac9e618ba7617912b');
const receipt={at:new Date().toISOString(),removed,recoveredBytes:removed.reduce((n,e)=>n+e.bytes,0),finalAPKsPreserved:true,canonicalPackPreserved:true,userFilesOrCachesRemoved:false};
fs.writeFileSync(root+'/cleanup.json',JSON.stringify(receipt,null,2)+'\n',{flag:'wx'});console.log(JSON.stringify(receipt));
