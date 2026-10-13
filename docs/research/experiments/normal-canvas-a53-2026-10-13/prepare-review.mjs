import fs from 'node:fs';
import assert from 'node:assert/strict';
const root=new URL('./',import.meta.url);
let prior=fs.readFileSync(new URL('../normal-capture-a53-2026-10-13/finish.mjs',root),'utf8');
prior=prior.replaceAll('normal-capture-a53-2026-10-13','normal-canvas-a53-2026-10-13')
    .replaceAll('normal-capture-apks-prepared-2026-10-13','normal-canvas-apks-prepared-2026-10-13')
    .replaceAll('NORMALES_CAPTURE_PILOTE_A53_2026-10-13.md','NORMALES_CANVAS_PILOTE_A53_2026-10-13.md')
    .replace('docs(terrain): record A53 raw capture admission and content reader stop','docs(terrain): record A53 canvas witness budget stop and restoration');
const start=prior.indexOf("if (process.argv[2] === 'review')"),end=prior.indexOf("if (process.argv[2] === 'archive')");assert(start>=0&&end>start);
const review=`if (process.argv[2] === 'review') {
    assert.deepEqual(strip(snapshots()),before);assert.equal(git('diff','--name-only','HEAD','--','src','android'),'');
    const q=read(prepared,'qualification-prepared'),result=read(native,'pilot-result'),restored=read(native,'restoration'),checks=read(native,'restoration-checks'),
        twoD=read(native,'reference-2d-residence'),threeD=read(native,'reference-3d-residence'),coverage=read(native,'reference-coverage-before-content'),failure=read(native,'reference-raw-fingerprint-7');
    assert(Object.values(q.checks).every(v=>v===true));for(const p of q.sources)assert.equal(sha(fs.readFileSync(path.resolve(prepared,p.file))),p.sha256);
    assert.equal(result.completed,false);assert.equal(result.results.length,0);assert.equal(result.failures.length,1);
    assert.equal(result.failures[0].phase,'reference:3d-controls');assert(result.failures[0].error.includes('Mutable canvas witness 4MiB bound exceeded'));
    assert(restored.completed&&restored.failures.length===0&&Object.values(checks.checks).every(v=>v===true));assert.deepEqual(result.restoration,restored);
    const names=fs.readdirSync(native);assert(!names.some(f=>f.startsWith('candidate-')||f.endsWith('.pftrace')||f.endsWith('-window.json')||f.endsWith('-prepared.json')));
    const {decodeSnapshot}=await import('../normal-capture-local-2026-10-13/decode.mjs'),{admitResidencePair}=await import('../normal-residency-local-2026-10-12/residency.mjs'),
        {validateReadiness}=await import('../normal-readiness-local-2026-10-12/runtime.mjs');
    const transport=[];
    for(let i=1;i<=6;i++){
        const name='reference-raw-snapshot-'+i,r=read(native,name),s=decodeSnapshot(r.raw),j=(i-1)%3,mode=i<=3?twoD:threeD;
        assert.deepEqual(s,mode.samples[j]);assert.equal(s.profile.mode2D,i<=3);assert(s.observerMs<=5);
        assert.equal(r.transportBytes,Buffer.byteLength(JSON.stringify(r.raw)));assert(r.remoteRoundTripHostMs>=0&&r.hostDecodeMs===null&&!r.decoded);
        transport.push({file:name,remoteRoundTripHostMs:r.remoteRoundTripHostMs,jsonSizeHostMs:r.jsonSizeHostMs,bytes:r.transportBytes});save(root+'/'+name+'.json',r);
    }
    for(const [mode,mode2D] of [[twoD,true],[threeD,false]]) {
        assert.equal(mode.fullObservations,3);assert.equal(mode.captures.length,3);assert.equal(mode.readySamples.length,3);
        assert(mode.readySamples.every(s=>validateReadiness(s,mode2D)));assert(admitResidencePair(mode.samples,mode.samples).residenceMatched);
        assert(mode.captures.every(c=>c.decoded&&c.canonicalizationHostMs>=0));assert(mode.maxFullMs<=5&&mode.maxReadyMs<=5&&mode.elapsedMs<60000);
    }
    assert.equal(coverage.ratio,1);assert.equal(coverage.validPixels,coverage.totalPixels);assert.equal(coverage.invalidPixels,0);
    assert(coverage.admitted&&coverage.actualDrawingBuffer&&coverage.elapsedMs<=1500&&!coverage.performanceWindow);
    assert.equal(failure.raw,null);assert(!failure.decoded);assert(failure.failure.includes('Mutable canvas witness 4MiB bound exceeded'));
    const p=read(native,'preflight'),data=read(native,'data-backup');
    save(root+'/backup-summary.json',{settingsBytes:p.settingsTarBytes,settingsSHA256:p.settingsTarSha256,dataBytes:data.bytes,dataSHA256:data.sha256,
        incomingSHA256:p.before['com.suntrail.threejs.diagnostic'].sha256,APKReused:!p.incoming.startsWith(native),ready:p.ready,privateManifestsExcluded:true});
    for(const name of ['pilot-result','restoration','reference-2d-residence','reference-3d-residence','reference-coverage-before-content','reference-raw-fingerprint-7','reference-initial-3d-guard','reference-final-3d-guard'])
        save(root+'/'+name+'.json',read(native,name));
    save(root+'/preservation.json',{before,after:strip(snapshots()),nativeChecks:checks.checks,sourceSHA256:sha(fs.readFileSync(native+'/restoration-checks.json')),privateManifestsExcluded:true});
    save(root+'/driver-qualification.json',q);fs.mkdirSync(root+'/executed-sources');
    for(const p of q.sources.filter(p=>!p.file.startsWith('../'))){const dest=root+'/executed-sources/'+p.file;fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(prepared+'/'+p.file,dest,fs.constants.COPYFILE_EXCL);}
    const summary=r=>({readyObservations:r.readyObservations,maxReadyMs:r.maxReadyMs,elapsedMs:r.elapsedMs,
        captureMs:r.samples.map(s=>s.observerMs),hostCanonicalizationMs:r.captures.map(c=>c.canonicalizationHostMs),cache:r.samples[0].cache.entries.length,active:r.samples[0].active.length});
    save(root+'/review.json',{at:new Date().toISOString(),checks:{singleWitnessBudgetStop:true,reference2DCompleteCaptureAdmission:true,
        reference3DCompleteCaptureAdmission:true,referenceCoverageExact:true,early3DProofsRetained:true,captureCostsWithin5ms:true,
        noPartialFingerprintAdmitted:true,noMeasuredWindow:true,noCandidateInstall:true,restorationVerified:true,
        qualifiedSourcesUnchanged:true,fiveWorkspacesPreserved:true,productSourcesUnchanged:true},
        authorization:'Human explicitly authorized these exact two APKs and this single pilot; incoming APK and backed files restored without data clear',
        twoD:summary(twoD),threeD:summary(threeD),coverage,transport,
        stop:{phase:result.failures[0].phase,reason:'Mutable canvas witness 4MiB bound exceeded',limitBytes:4*1024*1024,
            observedWitnessBytesRecorded:false,ownerKindsAndCountRecorded:false,supportedMutableCanvasRecognizedBeforeLimit:true},
        restoredAt:restored.at,referenceInstalled:true,candidateInstalled:false,phoneAccess:true,newTrace:false,newAPK:false,
        methodAdmission:false,memoryComparisonAdmitted:false,performanceQualified:false,retry:false,push:false});
    console.log(JSON.stringify({reviewPassed:true,capturesWithinBudget:6,coverage:coverage.ratio,witnessBudgetStop:true,restored:restored.completed}));
}
`;
fs.writeFileSync(new URL('finish.mjs',root),prior.slice(0,start)+review+prior.slice(end),{flag:'wx'});
