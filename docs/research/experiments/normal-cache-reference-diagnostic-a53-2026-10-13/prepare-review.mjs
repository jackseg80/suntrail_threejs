import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url)),
    base = path.dirname(root),
    main = 'D:/Python/suntrail_threejs';
let source = fs
    .readFileSync(base + '/normal-compact-a53-2026-10-13/finish.mjs', 'utf8')
    .replaceAll(
        'normal-compact-apks-prepared-2026-10-13',
        'normal-cache-reference-apk-prepared-2026-10-13'
    )
    .replaceAll(
        'normal-compact-a53-2026-10-13',
        'normal-cache-reference-diagnostic-a53-2026-10-13'
    )
    .replaceAll(
        'NORMALES_TEMOINS_COMPACTS_PILOTE_A53_2026-10-13.md',
        'NORMALES_CACHE_DIAGNOSTIC_REFERENCE_A53_2026-10-13.md'
    )
    .replaceAll(
        'docs(terrain): record A53 compact witness pilot and restoration',
        'docs(terrain): record reference-only A53 cache diagnostic and restoration'
    );
source = source.replace(
    "native = prepared + '/pilot/run-1'",
    "native = main + '/outputs/progressive-terrain/normal-cache-diagnostic-pilot-local-2026-10-13/pilot/run-1'"
);
const start = source.indexOf("if (process.argv[2] === 'review') {"),
    end = source.indexOf("if (process.argv[2] === 'archive') {");
assert(start > 0 && end > start);
const body = `if(process.argv[2]==='review'){
    assert.deepEqual(strip(snapshots()),before);assert.equal(git('diff','--name-only','HEAD','--','src','android'),'');
    const driver=main+'/outputs/progressive-terrain/normal-cache-diagnostic-pilot-local-2026-10-13',q=read(prepared,'qualification-prepared'),local=read(driver,'review'),binding=read(driver,'qualification-native'),result=read(native,'pilot-result'),restored=read(native,'restoration'),nativeChecks=read(native,'restoration-checks');
    for(const [folder,proof] of [[prepared,q],[driver,local]]){assert(Object.values(proof.checks).every(v=>v===true));for(const p of proof.sources)assert.equal(sha(fs.readFileSync(path.resolve(folder,p.file))),p.sha256,p.file);}
    assert.equal(binding.driverQualificationSHA256,sha(fs.readFileSync(driver+'/review.json')));assert.equal(binding.reference.sha256,q.reference.sha256);
    assert(result.backupsReady);assert(restored.completed&&restored.failures.length===0&&Object.values(nativeChecks.checks).every(v=>v===true));assert.deepEqual(result.restoration,restored);
    assert.equal(result.scope,'reference-only-2d-cache-counts');
    for(const field of ['candidateInstalled','threeDReached','contentFingerprintReached','newTrace','performanceQualified','methodAdmission','memoryComparisonAdmitted','dataClear'])assert.equal(result[field],false);
    const names=fs.readdirSync(native);assert(!names.some(f=>f.startsWith('candidate-')||f.endsWith('.pftrace')||f.includes('fingerprint')||f.endsWith('-window.json')||f.includes('-3d-')));
    const publicNames=names.filter(f=>f.startsWith('reference-')&&f.endsWith('.json')&&!f.includes('private'));
    for(const name of [...publicNames,'pilot-result.json','restoration.json'])fs.copyFileSync(native+'/'+name,root+'/'+name,fs.constants.COPYFILE_EXCL);
    const {parseFailureTelemetry}=await import('../normal-cache-diagnostic-pilot-local-2026-10-13/pilot/failure-telemetry.mjs');
    const receipts=publicNames.filter(f=>f.startsWith('reference-raw-snapshot-')).map(file=>({file,value:JSON.parse(fs.readFileSync(native+'/'+file))}));
    const failed=receipts.filter(r=>r.value.failure),parsed=[];
    for(const r of failed){const telemetry=parseFailureTelemetry(r.value.failure);assert.deepEqual(r.value.failureTelemetry,telemetry);assert(!r.value.decoded);parsed.push({file:r.file,...telemetry});}
    let summary;
    if(result.completed){
        assert.equal(result.failures.length,0);assert.equal(failed.length,0);
        const complete=read(native,'reference-2d-residence');assert.deepEqual(result.result,complete);
        const {requireComplete2D}=await import('../normal-cache-diagnostic-pilot-local-2026-10-13/pilot/pilot.mjs');assert(requireComplete2D(complete).residenceMatched);
        const {decodeSnapshot}=await import('../normal-capture-local-2026-10-13/decode.mjs');
        assert.equal(receipts.length,complete.captures.length);
        for(let i=0;i<complete.captures.length;i++){
            const c=complete.captures[i],r=receipts.find(r=>JSON.stringify(r.value.raw)===JSON.stringify(c.raw));assert(r);assert(c.decoded&&c.canonicalizationHostMs>=0);const canonical=decodeSnapshot(r.value.raw);assert.equal(canonical.profile.mode2D,true);assert(canonical.observerMs<=5);assert.equal(r.value.transportBytes,Buffer.byteLength(JSON.stringify(r.value.raw)));
        }
        summary={cache:complete.samples[0].cache.entries.length,active:complete.samples[0].active.length,captureMs:complete.samples.map(s=>s.observerMs),elapsedMs:complete.elapsedMs,readyObservations:complete.readyObservations,maxReadyMs:complete.maxReadyMs,fullObservations:complete.fullObservations,hostCanonicalizationMs:complete.captures.map(c=>c.canonicalizationHostMs),cacheSizes:complete.samples.map(s=>s.cache.entries.length),full2DAdmitted:true};
    }else{
        assert.equal(result.failures.length,1);assert.equal(result.failures[0].phase,'reference:2d-capture');assert.equal(failed.length,1);
        const failure=read(native,'reference-settle-failure-2d');assert(failure.elapsedMs<60000);assert(failure.fullObservations<3);summary={full2DAdmitted:false,readyObservations:failure.readyObservations,maxReadyMs:failure.maxReadyMs,fullObservations:failure.fullObservations,elapsedMs:failure.elapsedMs,stop:parsed[0]};
    }
    const preflight=read(native,'preflight'),data=read(native,'data-backup');
    save(root+'/backup-summary.json',{settingsBytes:preflight.settingsTarBytes,settingsSHA256:preflight.settingsTarSha256,dataBytes:data.bytes,dataSHA256:data.sha256,incomingSHA256:preflight.before['com.suntrail.threejs.diagnostic'].sha256,APKReused:!preflight.incoming.startsWith(native),ready:preflight.ready,privateManifestsExcluded:true});
    save(root+'/preservation.json',{before,after:strip(snapshots()),nativeChecks:nativeChecks.checks,sourceSHA256:sha(fs.readFileSync(native+'/restoration-checks.json')),privateManifestsExcluded:true});
    save(root+'/driver-qualification.json',local);save(root+'/apk-qualification.json',q);save(root+'/native-binding.json',binding);
    fs.mkdirSync(root+'/executed-sources');for(const p of local.sources.filter(p=>!p.file.startsWith('../'))){const target=root+'/executed-sources/'+p.file;fs.mkdirSync(path.dirname(target),{recursive:true});fs.copyFileSync(driver+'/'+p.file,target,fs.constants.COPYFILE_EXCL);}
    save(root+'/review.json',{at:new Date().toISOString(),checks:{singleAuthorizedReferenceOnly2D:true,qualifiedSourcesUnchanged:true,publicRawEvidenceRechecked:true,newFailureInterpretationRechecked:true,noCandidate3DOrTrace:true,restorationSixChecksVerified:true,fiveWorkspacesPreserved:true,productSourcesUnchanged:true},authorization:'Human explicitly authorized this unique reference APK and targeted 2D diagnostic; incoming APK and backed files restored without data clear',completed:result.completed,summary,failures:result.failures,restoredAt:restored.at,phoneAccess:true,newAPK:false,newTrace:false,methodAdmission:false,memoryComparisonAdmitted:false,performanceQualified:false,nativeControlCostQualified:false,A53CostCauseIdentified:false,retry:false,push:false});
    console.log(JSON.stringify({reviewPassed:true,completed:result.completed,summary,restored:restored.completed}));
}
`;
assert(
    root
        .replaceAll('\\', '/')
        .startsWith(main + '/outputs/progressive-terrain/')
);
fs.writeFileSync(
    root + '/finish.mjs',
    source.slice(0, start) + body + source.slice(end),
    { flag: 'wx' }
);
console.log('Local post-diagnostic review generated; no device access.');
