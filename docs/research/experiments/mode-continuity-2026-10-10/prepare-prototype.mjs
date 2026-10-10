import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
const artifact=path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/,'$1'));
const main=path.resolve(artifact,'../../../..');
const outputRoot=path.join(main,'outputs');
const target=path.resolve(process.argv[2]||path.join(outputRoot,'progressive-terrain','mode-continuity-reproduction-2026-10-10'));
assert(target.toLowerCase().startsWith(outputRoot.toLowerCase()+path.sep),'Target must be strictly inside workspace outputs.');
assert(!fs.existsSync(target),'Refusing to overwrite any existing experiment.');
const baseline=JSON.parse(fs.readFileSync(artifact+'/baseline-inputs.json'));
const validation=JSON.parse(fs.readFileSync(artifact+'/validation.json'));
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
for(const f of baseline.files){
  const input=path.resolve(main,f.file);
  assert(input.toLowerCase().startsWith(main.toLowerCase()+path.sep),'Input must stay inside the workspace.');
  assert.equal(sha(input),f.sha256,'Reference source changed: '+f.file+'; prepare a new qualification rather than silently rebasing.');
}
assert.equal(sha(artifact+'/terrain.patch'),validation.patchSHA256);
assert.equal(sha(artifact+'/terrain.modeContinuity.test.ts'),validation.candidateTestSHA256);
const candidate=target+'/candidate';
for(const f of baseline.files){
  const dest=path.join(candidate,f.file);fs.mkdirSync(path.dirname(dest),{recursive:true});
  fs.copyFileSync(path.join(main,f.file),dest);
}
const directory=path.relative(main,candidate).replaceAll('\\','/');
const patch=path.relative(main,artifact+'/terrain.patch').replaceAll('\\','/');
const gitApply=['-C',main,'-c','core.autocrlf=false','-c','core.eol=lf','apply'];
execFileSync('git',[...gitApply,'--check','--directory='+directory,patch],{windowsHide:true});
execFileSync('git',[...gitApply,'--directory='+directory,patch],{windowsHide:true});
fs.copyFileSync(artifact+'/terrain.modeContinuity.test.ts',candidate+'/src/modules/terrain.modeContinuity.test.ts');
for(const file of ['fixture.html','fixture.mjs','browser-check.mjs']) fs.copyFileSync(artifact+'/'+file,target+'/'+file);
assert.equal(sha(candidate+'/src/modules/terrain.ts'),validation.candidateTerrainSHA256);
assert.equal(sha(candidate+'/src/modules/terrain.modeContinuity.test.ts'),validation.candidateTestSHA256);
fs.writeFileSync(target+'/reproduction.json',JSON.stringify({at:new Date().toISOString(),candidate,referenceInputs:baseline.files.length,
  matchesQualifiedSource:true,noPublicOrPackCopied:true,noAndroidBuildCopied:true,dependencyDirectory:path.join(main,'node_modules')},null,2)+'\n');
console.log(JSON.stringify({candidate,matchesQualifiedSource:true,copiedSourceBytes:baseline.copiedBytes}));
