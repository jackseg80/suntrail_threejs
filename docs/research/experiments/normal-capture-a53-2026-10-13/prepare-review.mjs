import fs from 'node:fs';
import assert from 'node:assert/strict';
const root=new URL('./',import.meta.url);
let old=fs.readFileSync(new URL('../normal-readiness-a53-2026-10-12/finish.mjs',root),'utf8');
old=old.replaceAll('normal-readiness-a53-2026-10-12','normal-capture-a53-2026-10-13')
    .replaceAll('normal-readiness-apks-prepared-2026-10-12','normal-capture-apks-prepared-2026-10-13')
    .replaceAll('NORMALES_ATTENTE_PILOTE_A53_2026-10-12.md','NORMALES_CAPTURE_PILOTE_A53_2026-10-13.md')
    .replaceAll('docs(terrain): record A53 quiet-work pilot stop with measured observer cost','docs(terrain): record A53 raw capture admission and content reader stop');
const start=old.indexOf("if (process.argv[2] === 'review')"),end=old.indexOf("if (process.argv[2] === 'archive')");
assert(start>=0&&end>start);
const review=`if (process.argv[2] === 'review') {
    assert.deepEqual(strip(snapshots()),before);
    assert.equal(git('diff','--name-only','HEAD','--','src','android'),'');
    const q=read(prepared,'qualification-prepared'),result=read(native,'pilot-result'),restored=read(native,'restoration'),checks=read(native,'restoration-checks'),twoD=read(native,'reference-2d-residence');
    assert(Object.values(q.checks).every(v=>v===true));
    for(const p of q.sources)assert.equal(sha(fs.readFileSync(path.resolve(prepared,p.file))),p.sha256);
    assert.equal(result.completed,false);assert.equal(result.results.length,0);assert.equal(result.failures.length,1);
    assert.equal(result.failures[0].phase,'reference:3d-controls');assert(result.failures[0].error.includes('Unsupported resident image owner'));
    assert(restored.completed&&restored.failures.length===0&&Object.values(checks.checks).every(v=>v===true));
    assert.deepEqual(result.restoration,restored);
    const names=fs.readdirSync(native);assert(!names.some(f=>f.startsWith('candidate-')||f.endsWith('.pftrace')||f.endsWith('-window.json')||f.endsWith('-prepared.json')));
    const {decodeSnapshot}=await import('../normal-capture-local-2026-10-13/decode.mjs');
    const {admitResidencePair}=await import('../normal-residency-local-2026-10-12/residency.mjs');
    const {validateReadiness}=await import('../normal-readiness-local-2026-10-12/runtime.mjs');
    const rows=[];
    for(let i=1;i<=6;i++) {
        const name='reference-raw-snapshot-'+i,r=read(native,name),canonical=decodeSnapshot(r.raw);
        assert.equal(canonical.profile.mode2D,i<=3);assert(canonical.observerMs<=5);
        assert(r.remoteRoundTripHostMs>=0&&r.transportBytes>0&&r.hostDecodeMs===null&&r.decoded===false);
        assert.equal(r.transportBytes,Buffer.byteLength(JSON.stringify(r.raw)));
        rows.push({name,canonical,receipt:r});save(root+'/'+name+'.json',r);
    }
    for(const offset of [0,3]){const samples=rows.slice(offset,offset+3).map(r=>r.canonical);assert(admitResidencePair(samples,samples).residenceMatched);}
    assert.deepEqual(twoD.samples,rows.slice(0,3).map(r=>r.canonical));assert.equal(twoD.fullObservations,3);
    assert.equal(twoD.readySamples.length,3);assert(twoD.readySamples.every(s=>validateReadiness(s,true)));
    assert.equal(twoD.maxFullMs,4);assert(twoD.captures.every(c=>c.decoded&&c.canonicalizationHostMs>=0));
    const failed=read(native,'reference-raw-fingerprint-7');assert.equal(failed.raw,null);assert.equal(failed.decoded,false);
    assert(failed.failure.includes('Unsupported resident image owner'));
    const p=read(native,'preflight'),data=read(native,'data-backup');
    save(root+'/backup-summary.json',{settingsBytes:p.settingsTarBytes,settingsSHA256:p.settingsTarSha256,dataBytes:data.bytes,dataSHA256:data.sha256,
        incomingSHA256:p.before['com.suntrail.threejs.diagnostic'].sha256,APKReused:!p.incoming.startsWith(native),ready:p.ready,privateManifestsExcluded:true});
    for(const file of ['pilot-result','restoration','reference-2d-residence','reference-raw-fingerprint-7','reference-initial-3d-guard','reference-final-3d-guard'])save(root+'/'+file+'.json',read(native,file));
    save(root+'/preservation.json',{before,after:strip(snapshots()),nativeChecks:checks.checks,sourceSHA256:sha(fs.readFileSync(native+'/restoration-checks.json')),privateManifestsExcluded:true});
    save(root+'/driver-qualification.json',q);fs.mkdirSync(root+'/executed-sources');
    for(const p of q.sources.filter(p=>!p.file.startsWith('../'))){const dest=root+'/executed-sources/'+p.file;fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(prepared+'/'+p.file,dest,fs.constants.COPYFILE_EXCL);}
    save(root+'/review.json',{at:new Date().toISOString(),checks:{singleContentReaderFailure:true,reference2DCaptureAdmission:true,
        reference3DRawStableReplay:true,captureCostsWithin5ms:true,rawTransportEvidenceRetained:true,noMeasuredWindow:true,noCandidateInstall:true,
        restorationVerified:true,qualifiedSourcesUnchanged:true,fiveWorkspacesPreserved:true,productSourcesUnchanged:true},
        authorization:'Human explicitly authorized these two new APKs and this single pilot; no data clear; incoming APK and backed files restored',
        twoD:{readyObservations:twoD.readyObservations,maxReadyMs:twoD.maxReadyMs,elapsedMs:twoD.elapsedMs,
            captureMs:twoD.samples.map(s=>s.observerMs),hostCanonicalizationMs:twoD.captures.map(c=>c.canonicalizationHostMs),
            cache:twoD.samples[0].cache.entries.length,active:twoD.samples[0].active.length},
        threeD:{captureMs:rows.slice(3).map(r=>r.canonical.observerMs),cache:rows[3].canonical.cache.entries.length,
            active:rows[3].canonical.active.length,stabilityVerifiedByReplay:true,liveReadySummaryRecorded:false,liveHostCanonicalizationCostsRecorded:false,
            reachedContentAfterCoverageGate:true},
        transport:rows.map(r=>({file:r.name,remoteRoundTripHostMs:r.receipt.remoteRoundTripHostMs,jsonSizeHostMs:r.receipt.jsonSizeHostMs,bytes:r.receipt.transportBytes})),
        stop:{phase:result.failures[0].phase,reason:'Unsupported resident image owner',exactUnsupportedTypeRecorded:false},
        restoredAt:restored.at,referenceInstalled:true,candidateInstalled:false,phoneAccess:true,newTrace:false,newAPK:false,
        methodAdmission:false,memoryComparisonAdmitted:false,performanceQualified:false,retry:false,push:false});
    console.log(JSON.stringify({reviewPassed:true,capturesWithinBudget:6,contentReaderStop:true,restored:restored.completed}));
}
`;
fs.writeFileSync(new URL('finish.mjs',root),old.slice(0,start)+review+old.slice(end),{flag:'wx'});
