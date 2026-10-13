import fs from 'node:fs';
const base = 'outputs/progressive-terrain/',
    root = base + 'normal-dense-cache-local-2026-10-13';
let s = fs
    .readFileSync(
        base + 'normal-camera-gate-local-2026-10-13/finish.mjs',
        'utf8'
    )
    .replaceAll(
        'normal-camera-gate-local-2026-10-13',
        'normal-dense-cache-local-2026-10-13'
    )
    .replaceAll(
        'NORMALES_CONTROLE_CAMERA_CORRECTION_LOCALE_2026-10-13.md',
        'NORMALES_TRANSPORT_DENSE_LOCAL_2026-10-13.md'
    )
    .replace(
        'fix(terrain-lab): compare requested and submitted camera fields correctly',
        'test(terrain-lab): qualify dense cache transport and retain CPU regressions'
    );
const unused = s.indexOf('const prepared ='),
    folder = s.indexOf('const folder =');
if (unused >= 0 && folder > unused) s = s.slice(0, unused) + s.slice(folder);
const start = s.indexOf("if (process.argv[2] === 'review') {"),
    end = s.indexOf("if (process.argv[2] === 'archive') {");
if (start < 0 || end < start) throw Error('Template markers');
const body = String.raw`if(process.argv[2]==='review'){
 assert.deepEqual(strip(snapshots()),before);assert.equal(git('diff','--name-only','HEAD','--','src','android'),'');
 const previous=main+'/outputs/progressive-terrain/normal-cache-capture-local-2026-10-13',q=read(previous,'review'),pins=[];
 assert(Object.values(q.checks).every(v=>v===true));for(const p of q.sources){const file=path.resolve(previous,p.file);assert.equal(sha(fs.readFileSync(file)),p.sha256,p.file);pins.push({file:path.relative(root,file).replaceAll(path.sep,'/'),sha256:p.sha256});}
 const source=main+'/outputs/progressive-terrain/normal-compact-witness-local-2026-10-13',content=read(source,'review');
 for(const p of content.sources){const file=path.resolve(source,p.file);assert.equal(sha(fs.readFileSync(file)),p.sha256,p.file);pins.push({file:path.relative(root,file).replaceAll(path.sep,'/'),sha256:p.sha256});}
 const local=fs.readdirSync(root).filter(f=>f.endsWith('.mjs')&&f!=='browser-bundle.mjs');for(const file of local)pins.push({file,sha256:sha(fs.readFileSync(root+'/'+file))});
 const tap=fs.readFileSync(root+'/tests-final.tap','utf8'),staticChecks=read(root,'static-review'),format=read(root,'format-review');
 assert(tap.includes('# tests 13')&&tap.includes('# pass 13')&&tap.includes('# fail 0')&&!tap.includes('not ok '));assert(staticChecks.syntax&&staticChecks.eslint);assert(format.every(v=>v.semanticEquivalent&&v.syntax&&sha(fs.readFileSync(root+'/'+v.file))===v.finalSHA256));
 const sizes=read(root,'size-proof');assert.equal(sizes.rows.length,9);for(const p of sizes.rows){assert.equal(sha(fs.readFileSync(main+'/'+p.file)),p.sha256);assert(p.allFieldsReconstructed&&p.denseSnapshotBytes<p.oldSnapshotBytes);}
 const benchmark=read(root,'browser'),bundle=read(root,'bundle-proof');assert.equal(benchmark.results.length,120);assert.deepEqual(benchmark.errors,[]);assert(Object.values(benchmark.checks).every(v=>v===true));assert(benchmark.results.every(v=>v.fullOutputCompared&&!v.coldRefused&&v.hotRefusals.every(x=>x===0)));assert.equal(sha(fs.readFileSync(root+'/browser-bundle.mjs')),bundle.sha256);
 for(const p of bundle.sources){const f=format.find(f=>path.resolve(main,p.file)===path.resolve(root,f.file));assert.equal(f?f.originalSHA256:sha(fs.readFileSync(main+'/'+p.file)),p.sha256,p.file);}
 const observed=benchmark.summary.filter(v=>v.label.startsWith('observed-'));assert.equal(observed.length,6);assert(observed.every(v=>v.coldRatio>1&&v.hotRatio>1));
 assert(!fs.existsSync(root+'/qualification-native.json'));assert(!fs.existsSync(root+'/pilot'));
 save(root+'/preservation.json',{before,after:strip(snapshots()),fiveWorkspacesExact:true});
 save(root+'/review.json',{at:new Date().toISOString(),checks:{node13:true,thousandPopulationRoundTrips:true,nineNativeSavedFramesReconstructed:true,allBindingsAndLRUAndAliasesKept:true,undefinedNullTagsPortable:true,invalidScalarsRejectedAfterJSON:true,unsupportedOwnersNotSerialized:true,legacyAndDenseSchemasMutuallyRejected:true,strictDenseVectorsAndTags:true,hardenedAliasUndefinedNullCollision:true,eightClocksAnd5msKept:true,inertHostAdapterAnd4MiBBound:true,contentFingerprintLegacyUnchanged:true,smallerPacketsMeasured:true,minifiedFreshContexts120:true,CPURegressionsRetained:true,formatSemanticEquality:true,syntax:true,eslint:true,priorQualifiedSourcesUnchanged:true,noNativeAccessOrAPK:true,noNativeBindingOrPilot:true,fiveWorkspacesPreserved:true,productSourcesUnchanged:true},sources:pins,summary:benchmark.summary,sizeProof:sizes.rows,protocol:'cache-row-35-v1',functionalPrototypeQualified:true,selectedForAPK:false,selectionReason:'Smaller wire packets but slower first and repeated capture calls on all six observed-shape cases',realApplicationIntegrationQualified:false,nativeExecutionReady:false,installationAuthorized:false,nativeControlCostQualified:false,memoryComparisonAdmitted:false,performanceQualified:false,phoneAccess:false,newAPK:false,push:false});
 console.log(JSON.stringify({reviewPassed:true,nodeTests:13,nativeSavedFrames:9,benchmarkContexts:120,selectedForAPK:false,phoneAccess:false}));
}
`;
s = s.slice(0, start) + body + s.slice(end);
s = s
    .replace(
        "e.name === 'sources-before-format' ||",
        "e.name === 'checked-encoder-stage' || e.name === 'sources-before-format' ||"
    )
    .replace(
        "rel.startsWith('sources-before-format/')",
        "rel.startsWith('sources-before-format/') || rel.startsWith('checked-encoder-stage/')"
    )
    .replaceAll(
        "name.endsWith('.log')",
        "name.endsWith('.log') || name.endsWith('-bundle.mjs')"
    );
fs.writeFileSync(root + '/finish.mjs', s, { flag: 'wx' });
