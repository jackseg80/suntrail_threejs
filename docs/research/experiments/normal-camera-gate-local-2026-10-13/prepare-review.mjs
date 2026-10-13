import fs from 'node:fs';
const base = 'outputs/progressive-terrain/',
    root = base + 'normal-camera-gate-local-2026-10-13';
let s = fs
    .readFileSync(
        base + 'normal-reference-3d-content-a53-2026-10-13/finish.mjs',
        'utf8'
    )
    .replaceAll(
        'normal-reference-3d-content-a53-2026-10-13',
        'normal-camera-gate-local-2026-10-13'
    )
    .replaceAll(
        'NORMALES_REFERENCE_3D_CONTENU_A53_2026-10-13.md',
        'NORMALES_CONTROLE_CAMERA_CORRECTION_LOCALE_2026-10-13.md'
    )
    .replace(
        "const before = read(main + '/outputs/progressive-terrain/normal-reference-3d-content-local-2026-10-13', 'preservation-before-native');",
        "const before = read(root, 'preservation-before');"
    )
    .replace(
        'docs(terrain): record A53 reference 3D content and camera gate failure',
        'fix(terrain-lab): compare requested and submitted camera fields correctly'
    );
// Template was formatted: replace the declaration using its stable boundaries.
const b = s.indexOf('const before = '),
    e = s.indexOf("if (process.argv[2] === 'review') {");
if (b < 0 || e < b) throw Error('Template markers');
s =
    s.slice(0, b) +
    "const before = read(root, 'preservation-before');\n" +
    s.slice(e);
const start = s.indexOf("if (process.argv[2] === 'review') {"),
    end = s.indexOf("if (process.argv[2] === 'archive') {");
const body = String.raw`if(process.argv[2]==='review'){
 assert.deepEqual(strip(snapshots()),before);assert.equal(git('diff','--name-only','HEAD','--','src','android'),'');
 const driver=main+'/outputs/progressive-terrain/normal-reference-3d-content-local-2026-10-13',q=read(driver,'review'),sourcePins=[];
 for(const p of q.sources)assert.equal(sha(fs.readFileSync(path.resolve(driver,p.file))),p.sha256,p.file);
 const changed=['content-gate.mjs','content-fixture.mjs','camera-gate.test.mjs'];
 for(const file of fs.readdirSync(root+'/pilot').filter(f=>f.endsWith('.mjs'))){const now=fs.readFileSync(root+'/pilot/'+file),old=driver+'/pilot/'+file;const original=fs.existsSync(old)?sha(fs.readFileSync(old)):null;if(!changed.includes(file))assert.equal(sha(now),original,file);sourcePins.push({file:'pilot/'+file,sha256:sha(now),originalSHA256:original,changed:changed.includes(file)});}
 const staticChecks=read(root,'static-review'),format=read(root,'format-review');assert(staticChecks.syntax&&staticChecks.eslint);assert.equal(format.length,3);assert(format.every(f=>f.semanticEquivalent));
 const tap=fs.readFileSync(root+'/tests-final.tap','utf8');assert(tap.includes('# tests 62')&&tap.includes('# pass 62')&&tap.includes('# fail 0')&&!tap.includes('not ok '));
 const saved=driver+'/pilot/run-1/reference-prepared.json',raw=fs.readFileSync(saved),value=JSON.parse(raw),result=read(driver+'/pilot/run-1','pilot-result');
 const {requireComplete3D:oldGate}=await import('../normal-reference-3d-content-local-2026-10-13/pilot/content-gate.mjs'),{requireComplete3D:newGate}=await import('./pilot/content-gate.mjs');
 assert.throws(()=>oldGate(value),/deep-equal/);const replay=newGate(value);assert(replay.contentMatched&&replay.residenceMatched&&replay.coverageAdmitted);assert.equal(replay.methodAdmission,false);assert.equal(replay.memoryComparisonAdmitted,false);assert.equal(replay.performanceQualified,false);
 assert.equal(sha(fs.readFileSync(saved)),sha(raw));assert(!result.completed&&!result.contentFingerprintAdmitted);
 assert(!fs.existsSync(root+'/qualification-native.json'));assert(!fs.existsSync(root+'/pilot/run-1'));
 const originalArchive=main+'/docs/research/experiments/normal-reference-3d-content-a53-2026-10-13',manifest=read(originalArchive,'manifest');for(const f of manifest.files)assert.equal(sha(fs.readFileSync(originalArchive+'/'+f.file)),f.sha256);
 save(root+'/source-provenance.json',{files:sourcePins,inheritedQualifiedSourcesUnchanged:true,originalDriverSHA256:sha(fs.readFileSync(driver+'/review.json')),nativeSavedPreparationSHA256:sha(raw),originalResultSHA256:sha(fs.readFileSync(driver+'/pilot/run-1/pilot-result.json')),originalArchiveSHA256:sha(fs.readFileSync(originalArchive+'/manifest.json'))});
 fs.mkdirSync(root+'/executed-sources');for(const name of changed){fs.mkdirSync(root+'/executed-sources/pilot',{recursive:true});fs.copyFileSync(root+'/pilot/'+name,root+'/executed-sources/pilot/'+name,fs.constants.COPYFILE_EXCL);}
 save(root+'/preservation.json',{before,after:strip(snapshots()),fiveSpacesExact:true});
 save(root+'/review.json',{at:new Date().toISOString(),checks:{node62:true,actualA53DataReplay:true,realThreeCameraFixture:true,requestedPositionTargetAndOriginExact:true,allObservedMatricesAndQuaternionMatchSubmission:true,nonfiniteWrongSizeMissingFieldsRejected:true,signedZeroOnlyNormalization:true,originalFailureAndResultUnchanged:true,oldSourcesAndNativeArchiveUnchanged:true,syntax:true,eslint:true,formatSemanticEquality:true,noNativeExecution:true,noNewAPK:true,noNativeQualificationBinding:true,fiveWorkspacesPreserved:true,productSourcesUnchanged:true},sources:sourcePins,localReplay:replay,originalNativeCompleted:false,nativeExecutionReady:false,installationAuthorized:false,phoneAccess:false,performanceQualified:false,memoryComparisonAdmitted:false,methodAdmission:false,thresholdChanges:false,retry:false,push:false});
 console.log(JSON.stringify({reviewPassed:true,nodeTests:62,localReplay:replay,nativeCompleted:false,phoneAccess:false}));
}
`;
s = s.slice(0, start) + body + s.slice(end);
s = s
    .replace(
        "e.name === 'executed-sources' ||",
        "e.name === 'executed-sources' || e.name === 'sources-before-format' ||"
    )
    .replace(
        "rel.startsWith('executed-sources/')",
        "rel.startsWith('executed-sources/') || rel.startsWith('sources-before-format/')"
    )
    .replace('mjs|py|json|md', 'mjs|py|json|md|tap|log')
    .replace(
        "compressed = name.endsWith('.json')",
        "compressed = name.endsWith('.json') || name.endsWith('.tap') || name.endsWith('.log')"
    );
fs.writeFileSync(root + '/finish.mjs', s, { flag: 'wx' });
