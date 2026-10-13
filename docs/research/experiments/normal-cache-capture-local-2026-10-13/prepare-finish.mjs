import fs from 'node:fs';
import assert from 'node:assert/strict';
import { root, main } from './assembly.mjs';
let donor = fs
    .readFileSync(
        main +
            '/outputs/progressive-terrain/normal-compact-witness-local-2026-10-13/finish.mjs',
        'utf8'
    )
    .replaceAll(
        'normal-compact-witness-local-2026-10-13',
        'normal-cache-capture-local-2026-10-13'
    )
    .replaceAll(
        'NORMALES_TEMOINS_COMPACTS_LOCAL_2026-10-13.md',
        'NORMALES_CACHE_CAPTURE_DIAGNOSTIC_LOCAL_2026-10-13.md'
    )
    .replaceAll(
        'test(terrain): validate compact SHA witnesses for mutable canvases',
        'test(terrain): profile cache capture and retain strict failure telemetry'
    );
const start = donor.indexOf("if (process.argv[2] === 'qualify') {"),
    end = donor.indexOf("if (process.argv[2] === 'archive') {");
assert(start > 0 && end > start);
const body = `if(process.argv[2]==='qualify'){
    assert.deepEqual(strip(snapshots()),before);assert.equal(git('diff','--name-only','HEAD','--','src','android'),'');
    const priorRoot=main+'/outputs/progressive-terrain/normal-compact-witness-local-2026-10-13',prior=read(priorRoot,'review');
    assert(Object.values(prior.checks).every(v=>v===true));
    for(const p of prior.sources)assert.equal(sha(fs.readFileSync(path.resolve(priorRoot,p.file))),p.sha256,p.file);
    const browser=read(root,'browser'),canvas=read(root,'browser-canvas');
    assert.equal(browser.results.length,60);assert.equal(canvas.results.length,40);
    for(const b of [browser,canvas]){assert.deepEqual(b.errors,[]);assert(b.results.every(r=>r.rawAndCanonicalExact));assert(!b.phoneAccess&&!b.nativeCostQualified&&!b.performanceQualified);}
    assert.equal(browser.profiles.length,2);assert(browser.profiles.every(p=>p.calls===12000));
    const corrections=[];
    for(const name of ['browser','browser-canvas']){
        const original=fs.readFileSync(root+'/'+name+'.json'),value=JSON.parse(original);
        if(value.checks.noGCOrOwnerMutationDuringTiming){
            const dataSHA256=sha(JSON.stringify({results:value.results,summary:value.summary,profiles:value.profiles}));
            fs.writeFileSync(root+'/'+name+'-before-metadata-correction.json',original,{flag:'wx'});
            delete value.checks.noGCOrOwnerMutationDuringTiming;value.checks.noForcedGCOrOwnerMutationDuringTiming=true;
            assert.equal(sha(JSON.stringify({results:value.results,summary:value.summary,profiles:value.profiles})),dataSHA256);
            fs.writeFileSync(root+'/'+name+'.json',JSON.stringify(value,null,2)+'\\n');
            corrections.push({file:name+'.json',originalSHA256:sha(original),dataSHA256,reason:'No forced GC; automatic GC is present in recorded CPU profiles. Timing rows unchanged.'});
        }
    }
    save(root+'/metadata-correction.json',{corrections});
    const prettier=await import('prettier'),esbuild=await import('esbuild'),config=await prettier.resolveConfig(main+'/src/main.ts');
    const files=fs.readdirSync(root).filter(f=>f.endsWith('.mjs'));
    const format=[];
    for(const file of files){
        const absolute=root+'/'+file,raw=fs.readFileSync(absolute,'utf8');
        if(!file.endsWith('-browser.mjs')){
            const formatted=await prettier.format(raw,{...config,filepath:absolute}),options={minify:true,format:'esm',target:'es2022'};
            assert.equal((await esbuild.transform(raw,options)).code,(await esbuild.transform(formatted,options)).code,file);
            fs.mkdirSync(root+'/sources-before-format',{recursive:true});fs.writeFileSync(root+'/sources-before-format/'+file,raw,{flag:'wx'});fs.writeFileSync(absolute,formatted);
        }
        execFileSync(process.execPath,['--check',absolute],{windowsHide:true});format.push({file,finalSHA256:sha(fs.readFileSync(absolute)),semanticEquality:true});
    }
    execFileSync(process.execPath,[main+'/node_modules/eslint/bin/eslint.js','--config',main+'/outputs/progressive-terrain/normal-content-local-2026-10-12/eslint.config.mjs',...files.filter(f=>!f.endsWith('-browser.mjs')).map(f=>root+'/'+f)],{encoding:'utf8',windowsHide:true});
    const node=execFileSync(process.execPath,['--test',...['capture.test.mjs','lookup.test.mjs','telemetry.test.mjs'].map(f=>root+'/'+f)],{encoding:'utf8',windowsHide:true});
    fs.writeFileSync(root+'/tests-node.tap',node,{flag:'wx'});assert(/# tests 19\\b/.test(node)&&/# pass 19\\b/.test(node)&&/# fail 0\\b/.test(node));
    const modules=[];
    for(const variant of ['reference','candidate']){
        const log=execFileSync(process.execPath,[main+'/node_modules/vitest/vitest.mjs','run','--config',root+'/vitest.config.mjs'],{cwd:main,env:{...process.env,CACHE_VARIANT:variant},encoding:'utf8',windowsHide:true});
        fs.writeFileSync(root+'/tests-modules-'+variant+'.log',log,{flag:'wx'});assert(/Tests\\s+6 passed/.test(log));
        const typed=read(root,'typecheck-'+variant);assert.equal(typed.diagnostics.length,0);
        for(const c of typed.changes)assert.equal(sha(fs.readFileSync(root+'/overlay-'+variant+'/'+c.file)),c.assembledSHA256);
        modules.push({variant,tests:6,diagnostics:0});
    }
    const provenance=read(root,'source-provenance');
    for(const p of provenance.files){assert.equal(sha(fs.readFileSync(path.resolve(root,'..',p.source))),p.originalSHA256);p.finalSHA256=sha(fs.readFileSync(root+'/'+p.file));}
    save(root+'/source-provenance-final.json',provenance);save(root+'/format-evidence.json',{files:format,semanticEquality:true,syntax:true,eslint:true});
    for(const variant of ['old','candidate']){
        const bundle=read(root,'bundle-'+variant),source=variant==='old'?main+'/outputs/progressive-terrain/normal-capture-local-2026-10-13/capture.mjs':root+'/capture.mjs';
        assert.equal(sha(fs.readFileSync(root+'/capture-'+variant+'-browser.mjs')),bundle.outputSHA256);
        if(variant==='old')assert.equal(sha(fs.readFileSync(source)),bundle.inputSHA256);else assert.equal(sha(fs.readFileSync(root+'/sources-before-format/capture.mjs')),bundle.inputSHA256);
    }
    for(const p of read(root,'fixture-inputs'))assert.equal(sha(fs.readFileSync(p.file)),p.sha256);
    const telemetry=read(root,'telemetry-provenance');assert.equal(sha(fs.readFileSync(telemetry.source)),telemetry.sourceSHA256);assert.equal(sha(fs.readFileSync(root+'/sources-before-format/snapshot.mjs')),telemetry.generatedSHA256);
    for(const f of [documents[1],root+'/HANDOFF.md']){const absolute=f.startsWith('docs/')?main+'/'+f:f;fs.writeFileSync(absolute,await prettier.format(fs.readFileSync(absolute,'utf8'),{...config,filepath:absolute}));}
    const deps=['../normal-capture-local-2026-10-13/capture.mjs','../normal-capture-local-2026-10-13/snapshot.mjs','../normal-capture-local-2026-10-13/decode.mjs','../normal-capture-local-2026-10-13/content.mjs','../normal-residency-local-2026-10-12/residency.mjs','../normal-manifest-local-2026-10-12/corpus.mjs','../normal-compact-witness-local-2026-10-13/assembly.mjs','../normal-compact-witness-local-2026-10-13/review.json','../loading-pilot-prepared-local-2026-10-09/workspaces.mjs','../../../src/modules/tileCache.ts','../../../src/modules/boundedCache.ts','../../../package-lock.json'];
    const sources=[...files,...deps].map(file=>({file,sha256:sha(fs.readFileSync(path.resolve(root,file)))}));
    assert.deepEqual(strip(snapshots()),before);git('diff','--check','--',...documents);
    save(root+'/review.json',{at:new Date().toISOString(),checks:{node19:true,actualModules6PerVariant:true,typeScriptBothVariants:true,metadataAndAliasesExact:true,mutationDetectionRetained:true,lookupCountHalved:true,oneHundredBrowserCases:true,coldAndHotSeparated:true,strict5msAnd60sRetained:true,failureCountsOnlyAfterRefusal:true,noExtraClockReadsOrTraversals:true,compactContentUnchanged:true,formatSemanticEquality:true,syntax:true,eslint:true,fiveWorkspacesPreserved:true,productSourcesUnchanged:true},sources,modules,browserSummary:browser.summary,canvasSummary:canvas.summary,profiles:browser.profiles,decision:{lookupCandidateSelected:false,newAPKJustifiedByLookup:false,telemetrySelectedForLocalPilotPreparation:true,A53CauseIdentified:false,A53CacheCountStillUnknown:true,native5msQualification:false},phoneAccess:false,newAPK:false,newTrace:false,methodAdmission:false,memoryComparisonAdmitted:false,performanceQualified:false,push:false});
    console.log('Local cache lot qualified: 19 Node, 6 actual-module cases per variant, 100 browser cases; no new APK or device access.');
}
`;
fs.writeFileSync(
    root + '/finish.mjs',
    donor.slice(0, start) + body + donor.slice(end),
    { flag: 'wx' }
);
