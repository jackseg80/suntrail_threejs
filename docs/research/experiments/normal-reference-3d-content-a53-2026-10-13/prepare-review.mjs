import fs from 'node:fs';
import path from 'node:path';
const base = 'outputs/progressive-terrain/',
    root = base + 'normal-reference-3d-content-a53-2026-10-13';
let s = fs
    .readFileSync(
        base + 'normal-cache-reference-diagnostic-a53-2026-10-13/finish.mjs',
        'utf8'
    )
    .replaceAll(
        'normal-cache-reference-diagnostic-a53-2026-10-13',
        'normal-reference-3d-content-a53-2026-10-13'
    )
    .replaceAll(
        'normal-cache-diagnostic-pilot-local-2026-10-13',
        'normal-reference-3d-content-local-2026-10-13'
    )
    .replaceAll(
        'NORMALES_CACHE_DIAGNOSTIC_REFERENCE_A53_2026-10-13.md',
        'NORMALES_REFERENCE_3D_CONTENU_A53_2026-10-13.md'
    )
    .replace(
        "const before = read(prepared, 'preservation-after-commit');",
        "const before = read(main + '/outputs/progressive-terrain/normal-reference-3d-content-local-2026-10-13', 'preservation-before-native');"
    )
    .replace(
        'docs(terrain): record reference-only A53 cache diagnostic and restoration',
        'docs(terrain): record A53 reference 3D content and camera gate failure'
    );
const start = s.indexOf("if (process.argv[2] === 'review') {"),
    end = s.indexOf("if (process.argv[2] === 'archive') {");
if (start < 0 || end < start) throw Error('Template markers');
const body = String.raw`if(process.argv[2]==='review'){
 assert.deepEqual(strip(snapshots()),before);
 assert.equal(git('diff','--name-only','HEAD','--','src','android'),'');
 const driver=main+'/outputs/progressive-terrain/normal-reference-3d-content-local-2026-10-13',local=read(driver,'review'),q=read(prepared,'qualification-prepared'),binding=read(driver,'qualification-native');
 for(const [dir,proof] of [[driver,local],[prepared,q]]){assert(Object.values(proof.checks).every(v=>v===true));for(const p of proof.sources)assert.equal(sha(fs.readFileSync(path.resolve(dir,p.file))),p.sha256,p.file);}
 assert.equal(binding.driverQualificationSHA256,sha(fs.readFileSync(driver+'/review.json')));
 assert.equal(binding.reference.sha256,q.reference.sha256);
 const result=read(native,'pilot-result'),restored=read(native,'restoration'),checks=read(native,'restoration-checks');
 assert(result.backupsReady&&result.threeDStarted&&!result.completed&&!result.contentFingerprintAdmitted);
 assert.equal(result.scope,'reference-only-3d-compact-content');
 assert.equal(result.failures.length,1);assert.equal(result.failures[0].phase,'reference:3d-content');
 assert(result.failures[0].error.includes('content-gate.mjs:78:12'));
 assert(!Object.hasOwn(result,'prepared'));
 for(const f of ['candidateInstalled','newTrace','performanceQualified','nativeControlCostQualified','methodAdmission','memoryComparisonAdmitted','dataClear'])assert.equal(result[f],false);
 assert(restored.completed&&restored.failures.length===0&&Object.values(checks.checks).every(v=>v===true));assert.deepEqual(result.restoration,restored);
 const names=fs.readdirSync(native);assert(!names.some(f=>f.startsWith('candidate-')||f.endsWith('.pftrace')||f.endsWith('-window.json')));
 const publicNames=names.filter(f=>f.startsWith('reference-')&&f.endsWith('.json')&&!f.includes('private'));
 const {decodeSnapshot,decodeFingerprint}=await import('../normal-capture-local-2026-10-13/decode.mjs');
 const {requireCompleteResidence}=await import('../normal-reference-3d-content-local-2026-10-13/pilot/residence.mjs');
 const {requireComplete3D}=await import('../normal-reference-3d-content-local-2026-10-13/pilot/content-gate.mjs');
 const {admitResidencePair}=await import('../normal-residency-local-2026-10-12/residency.mjs');
 const {admitContentPair}=await import('../normal-compact-witness-local-2026-10-13/content.mjs');
 const receipts=publicNames.filter(f=>f.startsWith('reference-raw-')).map(f=>read(native,f.slice(0,-5)));
 assert.equal(receipts.length,10);
 for(const r of receipts){assert(!r.failure);assert.equal(r.transportBytes,Buffer.byteLength(JSON.stringify(r.raw)));assert(r.transportBytes<=4*1024*1024);assert.equal(r.nativeSerializationCostQualified,false);}
 const two=read(native,'reference-2d-residence'),three=read(native,'reference-3d-residence'),p=read(native,'reference-prepared');
 assert.deepEqual(result.result,two);assert.deepEqual(p.settle,three);
 for(const [v,mode] of [[two,true],[three,false]]){assert(requireCompleteResidence(v,mode).residenceMatched);for(const c of v.captures){assert(receipts.some(r=>JSON.stringify(r.raw)===JSON.stringify(c.raw)));const decoded=decodeSnapshot(c.raw);assert.equal(decoded.profile.mode2D,mode);assert(decoded.observerMs<=5);}}
 const fp=receipts.find(r=>r.kind==='fingerprint');assert(fp);assert.deepEqual(decodeFingerprint(fp.raw),p.fingerprint);
 assert(admitResidencePair(three.samples,p.samples).residenceMatched);assert(admitContentPair(p.fingerprint,p.fingerprint,p.samples,p.samples).contentMatched);
 assert.deepEqual(p.coverage,read(native,'reference-coverage-before-content'));
 assert.throws(()=>requireComplete3D(p),/deep-equal/);
 assert.deepEqual(p.scene.pose.position,p.pose.position);assert.deepEqual(p.scene.pose.target,p.pose.target);assert.deepEqual(p.scene.origin,p.pose.origin);
 assert.deepEqual(p.scene.pose,p.scene.observation.lastSubmitted);
 const summary={twoD:{captureMs:two.samples.map(v=>v.observerMs),cache:two.samples[0].cache.entries.length,active:two.samples[0].active.length,elapsedMs:two.elapsedMs},threeD:{captureMs:three.samples.map(v=>v.observerMs),cache:three.samples[0].cache.entries.length,active:three.samples[0].active.length,elapsedMs:three.elapsedMs},coverage:p.coverage,fingerprint:Object.fromEntries(Object.entries(p.fingerprint).filter(([k,v])=>typeof v!=='object')),camera:{requestedFields:Object.keys(p.pose),observedFields:Object.keys(p.scene.pose),positionTargetOriginExact:true,submittedPoseExact:true},originalGateRejected:true};
 for(const name of [...publicNames,'pilot-result.json','restoration.json'])fs.copyFileSync(native+'/'+name,root+'/'+name,fs.constants.COPYFILE_EXCL);
 const pre=read(native,'preflight'),data=read(native,'data-backup');
 save(root+'/backup-summary.json',{settingsBytes:pre.settingsTarBytes,settingsSHA256:pre.settingsTarSha256,dataBytes:data.bytes,dataSHA256:data.sha256,incomingSHA256:pre.before['com.suntrail.threejs.diagnostic'].sha256,APKReused:!pre.incoming.startsWith(native),ready:pre.ready,privateManifestsExcluded:true});
 save(root+'/preservation.json',{before,after:strip(snapshots()),nativeChecks:checks.checks,sourceSHA256:sha(fs.readFileSync(native+'/restoration-checks.json')),privateManifestsExcluded:true});
 save(root+'/driver-qualification.json',local);save(root+'/apk-qualification.json',q);save(root+'/native-binding.json',binding);
 fs.mkdirSync(root+'/executed-sources');for(const pin of local.sources.filter(p=>!p.file.startsWith('../'))){const target=root+'/executed-sources/'+pin.file;fs.mkdirSync(path.dirname(target),{recursive:true});fs.copyFileSync(driver+'/'+pin.file,target,fs.constants.COPYFILE_EXCL);}
 save(root+'/review.json',{at:new Date().toISOString(),checks:{authorizedReferenceOnly:true,sourcePinsUnchanged:true,rawSnapshotsAndFingerprintRechecked:true,originalGateFailureReproduced:true,noCandidateTraceWindow:true,sixRestorationChecks:true,fiveWorkspacesPreserved:true,productSourcesUnchanged:true},authorization:'Human explicitly authorized reference 2D to 3D and compact content, with restoration; no retry',completed:false,summary,failures:result.failures,restoredAt:restored.at,phoneAccess:true,newAPK:false,performanceQualified:false,methodAdmission:false,memoryComparisonAdmitted:false,retry:false,push:false});
 console.log(JSON.stringify({reviewPassed:true,completed:false,summary,restored:true}));
}
`;
fs.writeFileSync(
    root + '/finish.mjs',
    s.slice(0, start) + body + s.slice(end),
    { flag: 'wx' }
);
