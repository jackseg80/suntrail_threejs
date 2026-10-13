import fs from 'node:fs';
const base = 'outputs/progressive-terrain/',
    root = base + 'normal-camera-pair-a53-2026-10-13';
let s = fs
    .readFileSync(
        base + 'normal-reference-3d-content-a53-2026-10-13/finish.mjs',
        'utf8'
    )
    .replaceAll(
        'normal-reference-3d-content-a53-2026-10-13',
        'normal-camera-pair-a53-2026-10-13'
    )
    .replaceAll(
        'normal-reference-3d-content-local-2026-10-13',
        'normal-camera-pair-local-2026-10-13'
    )
    .replaceAll(
        'NORMALES_REFERENCE_3D_CONTENU_A53_2026-10-13.md',
        'NORMALES_COMPARAISON_CAMERA_PILOTE_A53_2026-10-13.md'
    )
    .replace(
        'docs(terrain): record A53 reference 3D content and camera gate failure',
        'docs(terrain): close A53 camera pair pilot after first capture budget stop'
    );
const before = s.indexOf('const before ='),
    start = s.indexOf("if (process.argv[2] === 'review') {"),
    end = s.indexOf("if (process.argv[2] === 'archive') {");
if (before < 0 || start < before || end < start)
    throw Error('Template markers');
const body = String.raw`if(process.argv[2]==='review'){
 assert.deepEqual(strip(snapshots()),before);assert.equal(git('diff','--name-only','HEAD','--','src','android'),'');
 const driver=main+'/outputs/progressive-terrain/normal-camera-pair-local-2026-10-13',q=read(driver,'review'),binding=read(driver,'qualification-native');
 assert(Object.values(q.checks).every(v=>v===true));for(const p of q.sources)assert.equal(sha(fs.readFileSync(path.resolve(driver,p.file))),p.sha256,p.file);
 assert.equal(binding.driverQualificationSHA256,sha(fs.readFileSync(driver+'/review.json')));
 const {validateNativeQualification}=await import('../normal-camera-pair-local-2026-10-13/pilot/admission.mjs');assert(validateNativeQualification(binding,q));
 const result=read(native,'pilot-result'),restored=read(native,'restoration'),checks=read(native,'restoration-checks');
 assert(!result.completed&&result.backupsReady&&result.results.length===0);
 assert.equal(result.scope,'camera-checked-compact-pair');assert.equal(result.failures.length,1);assert.equal(result.failures[0].phase,'reference:2d-residence');
 assert(restored.completed&&restored.failures.length===0&&Object.values(checks.checks).every(v=>v===true));assert.deepEqual(result.restoration,restored);
 const names=fs.readdirSync(native);assert(!names.some(f=>f.startsWith('candidate-')||f.endsWith('.pftrace')||f.endsWith('-window.json')||f.includes('3d')||f.includes('fingerprint')));
 const failed=read(native,'reference-raw-snapshot-1'),capture=read(native,'reference-settle-failure-2d');
 assert.equal(failed.raw,null);assert.equal(failed.decoded,false);assert.equal(failed.transportBytes,null);assert.equal(capture.fullObservations,0);assert.equal(capture.samples.length,0);assert.equal(capture.captures.length,0);assert(capture.elapsedMs<60000);assert.equal(capture.maxFullMs,0);
 const {parseFailureTelemetry}=await import('../normal-cache-diagnostic-pilot-local-2026-10-13/pilot/failure-telemetry.mjs');
 const stop=parseFailureTelemetry(failed.failure);assert.equal(stop.kind,'legacy-budget');assert.equal(stop.complete,false);assert.equal(stop.details.code,'RESIDENCE_BUDGET');assert.equal(stop.details.budgetMs,5);assert(stop.details.elapsedMs>5);assert.equal(stop.details.phase,'total');
 assert.equal(parseFailureTelemetry(result.failures[0].error).details.elapsedMs,stop.details.elapsedMs);assert.equal(parseFailureTelemetry(capture.reason).details.elapsedMs,stop.details.elapsedMs);
 const summary={stop,readyObservations:capture.readyObservations,maxReadyMs:capture.maxReadyMs,fullObservations:0,admittedComplete2D:false,elapsedMs:capture.elapsedMs,lastReadyActive:capture.readySamples.map(s=>s.activeCount),cacheEntryCount:null,candidateInstalled:false,threeDReached:false,traceStarted:false,windows:0,cameraGateReached:false};
 for(const name of ['reference-raw-snapshot-1.json','reference-settle-failure-2d.json','pilot-result.json','restoration.json'])fs.copyFileSync(native+'/'+name,root+'/'+name,fs.constants.COPYFILE_EXCL);
 const pre=read(native,'preflight'),data=read(native,'data-backup');
 save(root+'/backup-summary.json',{settingsBytes:pre.settingsTarBytes,settingsSHA256:pre.settingsTarSha256,dataBytes:data.bytes,dataSHA256:data.sha256,incomingSHA256:pre.before['com.suntrail.threejs.diagnostic'].sha256,APKReused:!pre.incoming.startsWith(native),ready:pre.ready,privateManifestsExcluded:true});
 save(root+'/preservation.json',{before,after:strip(snapshots()),nativeChecks:checks.checks,sourceSHA256:sha(fs.readFileSync(native+'/restoration-checks.json')),privateManifestsExcluded:true});
 save(root+'/driver-qualification.json',q);save(root+'/native-binding.json',binding);
 fs.mkdirSync(root+'/executed-sources/pilot',{recursive:true});for(const p of q.sources.filter(p=>p.file.startsWith('pilot/'))){const target=root+'/executed-sources/'+p.file;fs.copyFileSync(driver+'/'+p.file,target,fs.constants.COPYFILE_EXCL);}
 save(root+'/review.json',{at:new Date().toISOString(),checks:{authorizedFreshPair:true,qualifiedSourcesUnchanged:true,firstBudgetFailureReparsed:true,zeroAdmittedCompleteCaptures:true,noCandidate3DTraceOrWindow:true,cameraControlNotReached:true,sixRestorationChecks:true,fiveWorkspacesPreserved:true,productSourcesUnchanged:true},authorization:'Human explicitly authorized the two existing Diagnostic APKs and the camera-checked pair pilot, with stop and restoration',completed:false,summary,failures:result.failures,restoredAt:restored.at,newAPK:false,methodAdmission:false,memoryComparisonAdmitted:false,performanceQualified:false,nativeControlCostQualified:false,phoneAccess:true,retry:false,push:false});
 console.log(JSON.stringify({reviewPassed:true,completed:false,summary,restoredAt:restored.at,restored:true}));
}
`;
s =
    s.slice(0, before) +
    "const before=read(main+'/outputs/progressive-terrain/normal-camera-pair-local-2026-10-13','preservation-after-commit');\n" +
    body +
    s.slice(end);
fs.writeFileSync(root + '/finish.mjs', s, { flag: 'wx' });
