import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url)),
    base = path.dirname(root);
const source = base + '/normal-canvas-a53-2026-10-13/finish.mjs';
let code = fs
    .readFileSync(source, 'utf8')
    .replaceAll(
        'normal-canvas-apks-prepared-2026-10-13',
        'normal-compact-apks-prepared-2026-10-13'
    )
    .replaceAll('normal-canvas-a53-2026-10-13', 'normal-compact-a53-2026-10-13')
    .replaceAll(
        'NORMALES_CANVAS_PILOTE_A53_2026-10-13.md',
        'NORMALES_TEMOINS_COMPACTS_PILOTE_A53_2026-10-13.md'
    )
    .replaceAll(
        'docs(terrain): record A53 canvas witness budget stop and restoration',
        'docs(terrain): record A53 compact witness pilot and restoration'
    );
const start = code.indexOf("if (process.argv[2] === 'review') {"),
    end = code.indexOf("if (process.argv[2] === 'archive') {");
assert(start > 0 && end > start);
const body = `if (process.argv[2] === 'review') {
    assert.deepEqual(strip(snapshots()),before);
    assert.equal(git('diff','--name-only','HEAD','--','src','android'),'');
    const q=read(prepared,'qualification-prepared'),result=read(native,'pilot-result'),restored=read(native,'restoration'),checks=read(native,'restoration-checks');
    assert(Object.values(q.checks).every(v=>v===true));
    for(const p of q.sources) assert.equal(sha(fs.readFileSync(path.resolve(prepared,p.file))),p.sha256,p.file);
    assert(restored.completed && restored.failures.length===0 && Object.values(checks.checks).every(v=>v===true));
    assert.deepEqual(result.restoration,restored);
    const p=read(native,'preflight'),data=read(native,'data-backup');
    save(root+'/backup-summary.json',{settingsBytes:p.settingsTarBytes,settingsSHA256:p.settingsTarSha256,dataBytes:data.bytes,dataSHA256:data.sha256,incomingSHA256:p.before['com.suntrail.threejs.diagnostic'].sha256,APKReused:!p.incoming.startsWith(native),ready:p.ready,privateManifestsExcluded:true});
    const names=fs.readdirSync(native).filter(f=>/^(reference|candidate)-.*\\.json$/.test(f)&&!f.includes('private'));
    for(const name of [...names,'pilot-result.json','restoration.json']) fs.copyFileSync(native+'/'+name,root+'/'+name,fs.constants.COPYFILE_EXCL);
    save(root+'/preservation.json',{before,after:strip(snapshots()),nativeChecks:checks.checks,sourceSHA256:sha(fs.readFileSync(native+'/restoration-checks.json')),privateManifestsExcluded:true});
    save(root+'/driver-qualification.json',q);fs.mkdirSync(root+'/executed-sources');
    for(const p of q.sources.filter(p=>!p.file.startsWith('../'))){const dest=root+'/executed-sources/'+p.file;fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(prepared+'/'+p.file,dest,fs.constants.COPYFILE_EXCL);}
    const modes=[];
    const {decodeSnapshot,decodeFingerprint}=await import('../normal-capture-local-2026-10-13/decode.mjs');
    const {admitResidencePair}=await import('../normal-residency-local-2026-10-12/residency.mjs');
    const {admitContentPair}=await import('../normal-compact-witness-local-2026-10-13/content.mjs');
    const {validateReadiness}=await import('../normal-readiness-local-2026-10-12/runtime.mjs');
    for(const name of names.filter(f=>/^.*-[23]d-residence\\.json$/.test(f))){
        const r=JSON.parse(fs.readFileSync(native+'/'+name)),mode2D=name.includes('-2d-');
        assert.equal(r.fullObservations,3);assert.equal(r.samples.length,3);assert.equal(r.captures.length,3);assert(r.readySamples.every(s=>validateReadiness(s,mode2D)));assert(admitResidencePair(r.samples,r.samples).residenceMatched);
        assert(r.samples.every(s=>s.observerMs<=5&&s.profile.mode2D===mode2D));assert(r.elapsedMs<60000);
        const variant=name.split('-')[0],bruts=names.filter(f=>f.startsWith(variant+'-raw-snapshot-')).map(f=>({file:f,value:JSON.parse(fs.readFileSync(native+'/'+f))}));
        for(const sample of r.samples) assert(bruts.some(b=>JSON.stringify(decodeSnapshot(b.value.raw))===JSON.stringify(sample)));
        modes.push({file:name,cache:r.samples[0].cache.entries.length,active:r.samples[0].active.length,captureMs:r.samples.map(s=>s.observerMs),hostCanonicalizationMs:r.captures.map(c=>c.canonicalizationHostMs),elapsedMs:r.elapsedMs,maxReadyMs:r.maxReadyMs});
    }
    const fingerprints=[];
    for(const name of names.filter(f=>/-raw-fingerprint-\\d+\\.json$/.test(f))){
        const r=JSON.parse(fs.readFileSync(native+'/'+name));
        if(!r.raw){assert(r.failure);fingerprints.push({file:name,failure:r.failure});continue;}
        const value=decodeFingerprint(r.raw),variant=name.split('-')[0];
        const mode=JSON.parse(fs.readFileSync(native+'/'+variant+'-3d-residence.json'));
        const admission=admitContentPair(value,value,mode.samples,mode.samples);assert(admission.contentMatched);
        fingerprints.push({file:name,entries:value.entries.length,resources:value.resources,totalBytes:value.totalBytes,durationMs:value.durationMs,mutableWitnessRepresentation:value.mutableWitnessRepresentation,mutableWitnessBytes:value.mutableWitnessBytes,mutableVerificationBytes:value.mutableVerificationBytes,mutableVerificationMs:value.mutableVerificationMs,mutableSyncHashMs:value.mutableSyncHashMs,admission});
    }
    save(root+'/review.json',{at:new Date().toISOString(),checks:{qualifiedSourcesUnchanged:true,restorationVerified:true,completeResidenceEvidenceRechecked:true,fullFingerprintOnlyAdmitted:true,fiveWorkspacesPreserved:true,productSourcesUnchanged:true},authorization:'Human explicitly authorized these exact APKs and this single pilot; incoming APK and backed files restored without data clear',completed:result.completed,failures:result.failures,modes,fingerprints,restoredAt:restored.at,phoneAccess:true,newTrace:fs.readdirSync(native).some(f=>f.endsWith('.pftrace')),newAPK:false,methodAdmission:result.completed,memoryComparisonAdmitted:false,performanceQualified:false,retry:false,push:false});
    console.log(JSON.stringify({reviewPassed:true,completed:result.completed,modes,fingerprints,restored:restored.completed}));
}
`;
code = code.slice(0, start) + body + code.slice(end);
fs.writeFileSync(root + '/finish.mjs', code, { flag: 'wx' });
console.log('Local review generator ready; no device access.');
