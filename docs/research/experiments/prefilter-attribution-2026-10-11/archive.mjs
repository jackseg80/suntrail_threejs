import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {assertPrepared,hash} from './prepare.mjs';
const root=path.dirname(fileURLToPath(import.meta.url)),dest='D:/Python/suntrail_threejs/docs/research/experiments/prefilter-attribution-2026-10-11';
const q=await assertPrepared();assert(!fs.existsSync(dest),'Preserve archive');fs.mkdirSync(dest,{recursive:true});
const files=[...q.dependencies.filter(e=>!e.file.startsWith('../')).map(e=>e.file),'qualification-prepared.json','archive.mjs','commit-local.mjs'];
const manifest=[];
for(const file of files){assert(!file.includes('..'));fs.mkdirSync(path.dirname(dest+'/'+file),{recursive:true});fs.copyFileSync(root+'/'+file,dest+'/'+file,fs.constants.COPYFILE_EXCL);manifest.push({file,sha256:hash(dest+'/'+file),bytes:fs.statSync(dest+'/'+file).size});}
fs.writeFileSync(dest+'/manifest.json',JSON.stringify(manifest,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({files:manifest.length,bytes:manifest.reduce((n,e)=>n+e.bytes,0)}));
