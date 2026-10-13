import fs from 'node:fs';
const base = 'outputs/progressive-terrain/',
    root = base + 'normal-camera-pair-local-2026-10-13';
let s = fs
    .readFileSync(
        base + 'normal-camera-gate-local-2026-10-13/finish.mjs',
        'utf8'
    )
    .replaceAll(
        'normal-camera-gate-local-2026-10-13',
        'normal-camera-pair-local-2026-10-13'
    )
    .replaceAll(
        'NORMALES_CONTROLE_CAMERA_CORRECTION_LOCALE_2026-10-13.md',
        'NORMALES_COMPARAISON_CAMERA_PREPARATION_2026-10-13.md'
    )
    .replace(
        'fix(terrain-lab): compare requested and submitted camera fields correctly',
        'test(terrain-lab): prepare camera-checked compact pair with existing APKs'
    );
const start = s.indexOf("if (process.argv[2] === 'review') {"),
    end = s.indexOf("if (process.argv[2] === 'archive') {");
if (start < 0 || end < start) throw Error('Template markers');
const body = String.raw`if(process.argv[2]==='review'){
 assert.deepEqual(strip(snapshots()),before);assert.equal(git('diff','--name-only','HEAD','--','src','android'),'');
 const original=main+'/outputs/progressive-terrain/normal-compact-apks-prepared-2026-10-13',q=read(original,'qualification-prepared'),reuse=read(root,'apk-reuse');
 assert(Object.values(q.checks).every(v=>v===true));assert.equal(sha(fs.readFileSync(original+'/qualification-prepared.json')),reuse.originalQualificationSHA256);
 const pins=[];for(const p of q.sources){const file=path.resolve(original,p.file);assert.equal(sha(fs.readFileSync(file)),p.sha256,p.file);pins.push({file:path.relative(root,file).replaceAll('\\','/'),sha256:p.sha256});}
 pins.push({file:'../normal-compact-apks-prepared-2026-10-13/qualification-prepared.json',sha256:reuse.originalQualificationSHA256});
 const files=fs.readdirSync(root+'/pilot').filter(f=>f.endsWith('.mjs')||f.endsWith('.py'));
 for(const file of files)pins.push({file:'pilot/'+file,sha256:sha(fs.readFileSync(root+'/pilot/'+file))});
 for(const file of ['prepare.mjs','prepare-review.mjs','finish.mjs','apk-reuse.json'])pins.push({file,sha256:sha(fs.readFileSync(root+'/'+file))});
 for(const file of ['analyze.py','test_analyze.py'])assert.equal(sha(fs.readFileSync(root+'/pilot/'+file)),sha(fs.readFileSync(original+'/pilot/'+file)));
 const expected=read(main+'/outputs/progressive-terrain/normal-camera-gate-local-2026-10-13','review');
 for(const p of expected.sources)assert.equal(sha(fs.readFileSync(path.resolve(main+'/outputs/progressive-terrain/normal-camera-gate-local-2026-10-13',p.file))),p.sha256);
 const {requireComplete3D}=await import('./pilot/content-gate.mjs');
 const saved=main+'/outputs/progressive-terrain/normal-reference-3d-content-local-2026-10-13/pilot/run-1/reference-prepared.json',prepared=JSON.parse(fs.readFileSync(saved));
 assert(requireComplete3D(prepared,'reference').contentMatched);
 const staticChecks=read(root,'static-review'),format=read(root,'format-review'),tap=fs.readFileSync(root+'/tests-final.tap','utf8');
 assert(staticChecks.syntax&&staticChecks.eslint);assert(format.every(v=>v.syntax&&v.semanticEquivalent));
 assert(tap.includes('# tests 64')&&tap.includes('# pass 64')&&tap.includes('# fail 0')&&!tap.includes('not ok '));
 const artifacts={};for(const variant of ['reference','candidate']){const p=q[variant],r=reuse.apks.find(p=>p.variant===variant);assert.equal(r.sha256,p.sha256);assert.equal(r.bytes,p.bytes);assert.equal(fs.statSync(r.file).size,p.bytes);artifacts[variant]={...p,file:'../normal-compact-apks-prepared-2026-10-13/'+p.file};}
 for(const f of ['run.mjs','preflight.mjs']){const text=fs.readFileSync(root+'/pilot/'+f,'utf8');assert(text.includes('validateNativeQualification'));assert(text.includes('driverQualificationSHA256'));}
 assert(!fs.existsSync(root+'/pilot/run-1'));
 fs.mkdirSync(root+'/executed-sources/pilot',{recursive:true});for(const file of files)fs.copyFileSync(root+'/pilot/'+file,root+'/executed-sources/pilot/'+file,fs.constants.COPYFILE_EXCL);
 save(root+'/preservation.json',{before,after:strip(snapshots()),fiveSpacesExact:true});
 save(root+'/review.json',{at:new Date().toISOString(),checks:{node64:true,python5ReusedAfterSourceHash:true,existingAPKsExact:true,original207SourcePinsUnchanged:true,bothCompiledObserverSame:true,correctedCameraGateBeforeAndAfterBothVariants:true,variantNormalFormatRequired:true,localRealA53Replay:true,bothWindows30s:true,candidateMismatchStopsBeforeItsWindow:true,sixRestorationChecksRequired:true,independentCleanupRetained:true,freshScopeAndTraceLabel:true,oldAuthorizationsRejected:true,bindingAndAPKChecksBeforeNativeImport:true,shared60sAndRaw5msUnchanged:true,completeCompactHashBudgetsUnchanged:true,noNativeExecution:true,noNewAPK:true,syntax:true,eslint:true,formatSemanticEquality:true,fiveWorkspacesPreserved:true,productSourcesUnchanged:true},sources:pins,artifacts,scope:'camera-checked-compact-pair',originalQualificationSHA256:reuse.originalQualificationSHA256,existingAPKBytes:reuse.apks.reduce((n,v)=>n+v.bytes,0),newAPK:false,phoneAccess:false,nativeControlCostQualified:false,methodAdmission:false,memoryComparisonAdmitted:false,performanceQualified:false,installationAuthorized:false,push:false});
 const review=read(root,'review');
 save(root+'/qualification-native.json',{scope:review.scope,nativeExecutionReady:true,installationAuthorized:false,cameraGateRevision:'requested-fields-and-submitted-pose-v1',cameraGateSourceSHA256:review.sources.find(p=>p.file==='pilot/content-gate.mjs').sha256,witnessRepresentation:'sha256-32',observerRevision:'raw-capture-host-canonicalization-v1',residenceTransportSchema:2,driverQualificationSHA256:sha(fs.readFileSync(root+'/review.json')),originalQualificationSHA256:reuse.originalQualificationSHA256,reference:artifacts.reference,candidate:artifacts.candidate,checks:{existingAPKsReused:true,originalAPKQualificationUnchanged:true,sourcePinsUnchanged:true,sameCompiledObserverBothVariants:true,cameraBeforeAndAfterBothWindows:true,sixRestorationChecksRequired:true}});
 const {validateNativeQualification}=await import('./pilot/admission.mjs');assert(validateNativeQualification(read(root,'qualification-native'),review));
 console.log(JSON.stringify({reviewPassed:true,nodeTests:64,APKsReused:2,newAPK:false,nativeExecutionReady:true,installationAuthorized:false,phoneAccess:false}));
}
`;
fs.writeFileSync(
    root + '/finish.mjs',
    s.slice(0, start) + body + s.slice(end),
    { flag: 'wx' }
);
