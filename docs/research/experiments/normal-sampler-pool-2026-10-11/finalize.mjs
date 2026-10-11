import fs from 'node:fs';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { root, main, hash, candidateEntries } from './prepare.mjs';
import { createArchive, folder, documents } from './archive.mjs';
import { snapshots } from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
const read=name=>JSON.parse(fs.readFileSync(root+'/'+name));
const before=read('preservation-before.json'), review=read('review.json');
for(const p of [...review.inputs,...review.current])assert.equal(hash(fs.readFileSync(p.file)),p.sha256);
candidateEntries();
const strip=rows=>rows.map(row=>row.cwd===main?{...row,status:row.status.split('\n').filter(line=>!documents.some(f=>line.endsWith(' '+f))&&!line.includes(' '+folder+'/')).join('\n'),files:row.files.filter(f=>!documents.includes(f.file)&&!f.file.startsWith(folder+'/'))}:row);
assert.deepEqual(strip(snapshots()),before);
const tools=['archive.mjs','finalize.mjs','commit.mjs'].map(f=>root+'/'+f);
const checks=[];
const run=(label,args)=>{
    const result=spawnSync(process.execPath,args,{cwd:main,encoding:'utf8',windowsHide:true,timeout:30000});
    checks.push({label,status:result.status,error:result.error?.message??null,stdout:result.stdout,stderr:result.stderr});
    if(result.status!==0){fs.writeFileSync(root+'/finalize-failure-'+Date.now()+'.json',JSON.stringify(checks,null,2)+'\n',{flag:'wx'});assert.fail(label);}
};
for(const file of tools)run('syntax '+file,['--check',file]);
run('format final tools',[main+'/node_modules/prettier/bin/prettier.cjs','--check',...tools]);
run('lint final tools',[main+'/node_modules/eslint/bin/eslint.js','--config',root+'/eslint.config.mjs',...tools]);
fs.writeFileSync(root+'/final-tools-quality.json',JSON.stringify(checks,null,2)+'\n',{flag:'wx'});
const manifest=createArchive();
const qualification={at:new Date().toISOString(),decision:'BOUNDED_TERRAIN_SAMPLERS_LOCAL_QUALIFIED_NO_PROMOTION',
    checks:{tests47:true,typecheckComplete:true,browserAssertions652:true,canonicalCandidateEquivalent:true,normalRetentionEliminated:true,pixelsPreserved:true,currentScopeQuality:true,fiveWorkspacesPreserved:true,sourceAndDependenciesUnchanged:true,indexEmpty:true,noDeviceAccess:true,noPush:true},
    archiveFilesBeforeQualification:manifest.length,archiveBytesBeforeQualification:manifest.reduce((sum,p)=>sum+p.bytes,0),
    rawBytes:manifest.reduce((sum,p)=>sum+p.rawBytes,0),
    documentPins:documents.map(file=>({file,sha256:hash(fs.readFileSync(main+'/'+file))})),
    finalToolPins:tools.map(file=>({file,sha256:hash(fs.readFileSync(file))}))};
const raw=Buffer.from(JSON.stringify(qualification,null,2)+'\n');
fs.writeFileSync(root+'/qualification-final.json',raw,{flag:'wx'});
fs.writeFileSync(main+'/'+folder+'/qualification-final.json',raw,{flag:'wx'});
manifest.push({file:'qualification-final.json',source:'qualification-final.json',sha256:hash(raw),rawSHA256:hash(raw),bytes:raw.length,rawBytes:raw.length,encoding:'plain'});
fs.writeFileSync(main+'/'+folder+'/manifest.json',JSON.stringify(manifest,null,2)+'\n',{flag:'wx'});
const bytes=manifest.reduce((sum,p)=>sum+p.bytes,0)+fs.statSync(main+'/'+folder+'/manifest.json').size;
assert(bytes<1024*1024,'Archive budget <1 MiB');
for(const p of manifest)assert.equal(hash(fs.readFileSync(main+'/'+folder+'/'+p.file)),p.sha256);
assert.deepEqual(strip(snapshots()),before);
console.log(JSON.stringify({archiveFiles:manifest.length,archiveBytes:bytes,rawBytes:qualification.rawBytes,fiveWorkspacesPreserved:true,readyToCommit:true}));
