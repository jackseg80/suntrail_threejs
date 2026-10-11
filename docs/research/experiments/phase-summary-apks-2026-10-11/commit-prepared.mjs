import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {hash,assertPrepared} from './prepare.mjs';
import {snapshots,main} from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
const root=path.dirname(fileURLToPath(import.meta.url)),folder='docs/research/experiments/phase-summary-apks-2026-10-11';
await assertPrepared();
const manifest=JSON.parse(fs.readFileSync(main+'/'+folder+'/manifest.json'));
for(const e of manifest)assert.equal(await hash(main+'/'+folder+'/'+e.file),e.sha256);
const owned=['docs/research/CONTINUITE_2D_3D_PHASES_COMPACTES_APK_2026-10-11.md',
 ...manifest.map(e=>folder+'/'+e.file),folder+'/manifest.json'].sort();
const before=JSON.parse(fs.readFileSync(root+'/preservation-before.json'));
const normalized=snapshots().map(row=>row.cwd===main?{...row,
 index:row.index.split('\n').filter(f=>f&&!owned.includes(f)).join('\n'),
 status:row.status.split('\n').filter(line=>!owned.some(f=>line.endsWith(' '+f))).join('\n'),
 files:row.files.filter(e=>!owned.includes(e.file))}:row);
assert.deepEqual(normalized,before);assert(!fs.existsSync(root+'/commit-receipt.json'),'Preserve receipt');
const git=(...args)=>execFileSync('git',['-C',main,'-c','gc.auto=0','-c','maintenance.auto=false',...args],{encoding:'utf8',windowsHide:true}).trim();
assert(git('diff','--cached','--name-only').split('\n').filter(Boolean).every(f=>owned.includes(f)));
git('add','-f','--',...owned);assert.deepEqual(git('diff','--cached','--name-only').split('\n').sort(),owned);git('diff','--cached','--check');
const result=git('commit','-m','test(terrain): prepare matched compact phase-summary Diagnostic APKs');
const head=git('rev-parse','HEAD'),after=snapshots();assert.deepEqual(after,before.map(row=>row.cwd===main?{...row,head}:row));
fs.writeFileSync(root+'/preservation-after-commit.json',JSON.stringify(after,null,2)+'\n',{flag:'wx'});
const receipt={at:new Date().toISOString(),head,result,owned,checks:{qualifiedArtifactAndArchiveHashes:true,stagedScopeExact:true,stagedDiffCheck:true,fiveWorkspacesPreserved:true},deviceAccess:false,push:false};
fs.writeFileSync(root+'/commit-receipt.json',JSON.stringify(receipt,null,2)+'\n',{flag:'wx'});console.log(JSON.stringify({head,files:owned.length,checks:receipt.checks,push:false}));
