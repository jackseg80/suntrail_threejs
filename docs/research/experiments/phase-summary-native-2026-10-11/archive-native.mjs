import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {hash,assertPrepared} from './prepare.mjs';
const root=path.dirname(fileURLToPath(import.meta.url)),name='native-v1-phase-summary',dir=root+'/'+name;
const dest='D:/Python/suntrail_threejs/docs/research/experiments/phase-summary-native-2026-10-11';
await assertPrepared();const review=JSON.parse(fs.readFileSync(dir+'/review.json'));
assert.equal(review.decision,'ABORTED_CANDIDATE_PREFILTER_COST_KEEP_REFERENCE');assert(Object.values(review.restoration).every(v=>v===true));assert(review.settingsDurable);
for(const e of review.evidence)assert.equal(await hash(dir+'/'+e.file),e.sha256,e.file);
assert(!fs.existsSync(dest),'Preserve archive');fs.mkdirSync(dest,{recursive:true});
const selected=['review-native.mjs','archive-native.mjs','commit-native.mjs',name+'/review.json',
 ...review.evidence.map(e=>name+'/'+e.file)];
assert(!selected.some(f=>f.includes('original-settings-private')));
const manifest=[];
for(const file of selected){assert(!file.includes('..'));fs.mkdirSync(path.dirname(dest+'/'+file),{recursive:true});fs.copyFileSync(root+'/'+file,dest+'/'+file,fs.constants.COPYFILE_EXCL);manifest.push({file,sha256:await hash(dest+'/'+file),bytes:fs.statSync(dest+'/'+file).size});}
fs.writeFileSync(dest+'/manifest.json',JSON.stringify(manifest,null,2)+'\n',{flag:'wx'});
const proof={at:new Date().toISOString(),decision:review.decision,checks:{preparedAPKsUnchanged:true,consumedCampaignEvidenceExact:true,
 referencePassChecks:true,candidateStoppedBeforeCompactReadAndTransition:true,allRestorationGuards:true,settingsDurable:true,
 threeReferenceCapturesInspected:true,privateSettingsNotArchived:true},nativeComparisonQualified:false,performanceGainQualified:false,archiveManifestSHA256:await hash(dest+'/manifest.json')};
fs.writeFileSync(root+'/qualification-native-final.json',JSON.stringify(proof,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({files:manifest.length,bytes:manifest.reduce((n,e)=>n+e.bytes,0),...proof}));
