import fs from 'node:fs';
const base = 'outputs/progressive-terrain/',
    root = base + 'normal-specialized-snapshot-local-2026-10-13';
let s = fs
    .readFileSync(
        base + 'normal-camera-gate-local-2026-10-13/finish.mjs',
        'utf8'
    )
    .replaceAll(
        'normal-camera-gate-local-2026-10-13',
        'normal-specialized-snapshot-local-2026-10-13'
    )
    .replaceAll(
        'NORMALES_CONTROLE_CAMERA_CORRECTION_LOCALE_2026-10-13.md',
        'NORMALES_CAPTURE_SPECIALISEE_LOCAL_2026-10-13.md'
    )
    .replace(
        'fix(terrain-lab): compare requested and submitted camera fields correctly',
        'test(terrain-lab): qualify specialized full capture and retain mixed cost evidence'
    );
const unused = s.indexOf('const prepared ='),
    folder = s.indexOf('const folder =');
if (unused >= 0 && folder > unused) s = s.slice(0, unused) + s.slice(folder);
const start = s.indexOf("if (process.argv[2] === 'review') {"),
    end = s.indexOf("if (process.argv[2] === 'archive') {");
if (start < 0 || end < start) throw Error('Template markers');
const body = String.raw`if(process.argv[2]==='review'){
 assert.deepEqual(strip(snapshots()),before);assert.equal(git('diff','--name-only','HEAD','--','src','android'),'');
 const prior=main+'/outputs/progressive-terrain/normal-cache-capture-local-2026-10-13',qualified=read(prior,'review'),pins=[];
 assert(Object.values(qualified.checks).every(v=>v===true));for(const p of qualified.sources){const file=path.resolve(prior,p.file);assert.equal(sha(fs.readFileSync(file)),p.sha256,p.file);pins.push({file:path.relative(root,file).replaceAll(path.sep,'/'),sha256:p.sha256});}
 const files=fs.readdirSync(root).filter(f=>f.endsWith('.mjs')&&f!=='browser-bundle.mjs');for(const file of files)pins.push({file,sha256:sha(fs.readFileSync(root+'/'+file))});
 const staticChecks=read(root,'static-review-final'),format=read(root,'format-review-final'),tap=fs.readFileSync(root+'/tests-final.tap','utf8');
 assert(staticChecks.syntax&&staticChecks.eslint);assert(format.every(p=>p.semanticEquivalent&&p.syntax&&sha(fs.readFileSync(root+'/'+p.file))===p.finalSHA256));
 assert(tap.includes('# tests 11')&&tap.includes('# pass 11')&&tap.includes('# fail 0')&&!tap.includes('not ok '));
 const integration=[],typecheck=[];
 for(const variant of ['reference','candidate']){
  const tests=read(root,'vitest-'+variant),types=read(root,'typecheck-'+variant);assert(tests.success&&tests.numTotalTests===7&&tests.numPassedTests===7&&tests.numFailedTests===0);assert.equal(types.diagnostics.length,0);assert.equal(types.changes.length,5);
  for(const file of types.changes){assert.equal(sha(fs.readFileSync(root+'/overlay-'+variant+'/'+file.file)),file.assembledSHA256);pins.push({file:'overlay-'+variant+'/'+file.file,sha256:file.assembledSHA256});}
  integration.push({variant,tests:7,passed:7});typecheck.push({variant,diagnostics:0,observerFiles:5});
 }
 const browser=read(root,'browser'),bundle=read(root,'bundle-proof');assert.equal(browser.results.length,120);assert.deepEqual(browser.errors,[]);assert(Object.values(browser.checks).every(v=>v===true));assert(browser.results.every(v=>v.fullOutputCompared&&!v.coldRefused&&v.hotRefusals.every(n=>n===0)));assert.equal(sha(fs.readFileSync(root+'/browser-bundle.mjs')),bundle.sha256);
 for(const p of bundle.sources){const formatted=format.find(f=>path.resolve(main,p.file)===path.resolve(root,f.file));assert.equal(formatted?formatted.originalSHA256:sha(fs.readFileSync(main+'/'+p.file)),p.sha256,p.file);}
 for(const fixture of browser.fixtures)if(fixture.file)assert.equal(sha(fs.readFileSync(main+'/'+fixture.file)),fixture.sha256);
 const observed=browser.summary.filter(v=>v.label.startsWith('observed-')),bounds=browser.summary.filter(v=>v.label.startsWith('synthetic-'));assert.equal(observed.length,6);assert(observed.every(v=>v.coldRatio<1));assert(observed.some(v=>v.hotRatio>1.09));assert(bounds.some(v=>v.coldRatio>1.1));
 const nativeStops=[];for(const file of ['normal-compact-apks-prepared-2026-10-13/pilot/run-1/reference-raw-snapshot-1.json','normal-camera-pair-local-2026-10-13/pilot/run-1/reference-raw-snapshot-1.json']){
  const p=main+'/outputs/progressive-terrain/'+file,raw=fs.readFileSync(p),r=JSON.parse(raw),needle='RESIDENCE_BUDGET ',at=r.failure.indexOf(needle),detail=JSON.parse(r.failure.slice(at+needle.length).split('\n')[0]);assert.equal(r.raw,null);assert.equal(r.decoded,false);assert.equal(detail.budgetMs,5);assert(detail.elapsedMs>5);nativeStops.push({file,sha256:sha(raw),...detail});
 }assert(nativeStops.some(v=>v.phases.cache>5));
 save(root+'/native-stop-context.json',{stops:nativeStops,newPhoneAccess:false,causeNotIdentified:true});
 save(root+'/preservation.json',{before,after:strip(snapshots()),fiveWorkspacesExact:true});
 save(root+'/review.json',{at:new Date().toISOString(),checks:{node11:true,thousandPopulationComparisons:true,rawAndCanonicalExact:true,perBindingMetadataReread:true,LRUAliasesAndPinsPreserved:true,readonlyBoundedCacheTraversalActual:true,noMutableMapExposed:true,twoVariantModules7Each:true,typeScriptZeroBoth:true,eightClockReadsAnd5msRetained:true,readerFailurePhasesUnchanged:true,minifiedFreshContexts120:true,allFirstCallAndWarmCostsRetained:true,sixObservedColdMediansLower:true,warmAndBoundaryRegressionsRetained:true,noBudgetRetryOrGC:true,priorQualifiedSourcesUnchanged:true,noNewAPK:true,noPhoneAccess:true,syntax:true,eslint:true,formatSemanticEquality:true,fiveWorkspacesPreserved:true,productSourcesUnchanged:true},sources:pins,integration,typecheck,summary:browser.summary,nativeStops,selectedForAPK:false,selectionReason:'Warm regressions and boundary first-call regression; no demonstrated robust native 5ms margin',functionalLocalQualified:true,nativeControlCostQualified:false,memoryComparisonAdmitted:false,performanceQualified:false,phoneAccess:false,newAPK:false,installationAuthorized:false,nativeExecutionReady:false,push:false});
 console.log(JSON.stringify({reviewPassed:true,node:11,moduleTests:integration,typecheck,selectedForAPK:false,phoneAccess:false}));
}
`;
s = s.slice(0, start) + body + s.slice(end);
s = s
    .replace(
        "e.name === 'sources-before-format' ||",
        "e.name === 'sources-before-format-final' || e.name === 'snapshot-only-stage' || e.name === 'direct-map-model-stage' || e.name.startsWith('overlay-') || e.name === 'sources-before-format' ||"
    )
    .replace(
        "rel.startsWith('sources-before-format/')",
        "rel.startsWith('sources-before-format/') || rel.startsWith('sources-before-format-final/') || rel.startsWith('snapshot-only-stage/') || rel.startsWith('direct-map-model-stage/') || rel.startsWith('overlay-')"
    )
    .replace('mjs|py|json|md|tap|log', 'mjs|py|json|md|tap|log|ts')
    .replace(
        'if (!/',
        "if (name==='browser-bundle.mjs') continue;\n            if (!/"
    )
    .replace(
        "name.endsWith('.log')",
        "name.endsWith('.log') || name.endsWith('.ts')"
    );
fs.writeFileSync(root + '/finish.mjs', s, { flag: 'wx' });
