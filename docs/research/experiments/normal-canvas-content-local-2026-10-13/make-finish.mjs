import fs from 'node:fs';
import assert from 'node:assert/strict';
const root = new URL('./', import.meta.url);
let prior = fs.readFileSync(
    new URL('../normal-capture-a53-2026-10-13/finish.mjs', root),
    'utf8'
);
prior = prior
    .replaceAll(
        'normal-capture-a53-2026-10-13',
        'normal-canvas-content-local-2026-10-13'
    )
    .replaceAll(
        'NORMALES_CAPTURE_PILOTE_A53_2026-10-13.md',
        'NORMALES_CANVAS_CONTENU_LOCAL_2026-10-13.md'
    )
    .replace(
        "const before = read(prepared, 'preservation-after-commit');",
        "const before = read(root, 'preservation-before');"
    )
    .replace(
        'docs(terrain): record A53 raw capture admission and content reader stop',
        'test(terrain): validate canvas fingerprints and early 3D evidence'
    );
// The old prepared folder remains a pinned dependency, never a native target.
prior = prior
    .replace(
        "e.name === 'executed-sources' ||",
        "['pilot','overlay-reference','overlay-candidate','sources-before-format'].includes(e.name) ||"
    )
    .replace(
        "rel.startsWith('executed-sources/')",
        "rel.startsWith('overlay-') || rel.startsWith('sources-before-format/')"
    )
    .replace(
        '/\\.(mjs|py|json|md)$/.test(name)',
        '/\\.(mjs|py|ts|json|md|tap|log)$/.test(name)'
    )
    .replace(
        "compressed = name.endsWith('.json'),",
        "compressed = /\\.(json|log|tap|ts)$/.test(name)||name.startsWith('sources-before-format/'),"
    );
const unusedStart = prior.indexOf('const prepared = path.resolve('),
    unusedEnd = prior.indexOf('const folder =');
assert(unusedStart >= 0 && unusedEnd > unusedStart);
prior = prior.slice(0, unusedStart) + prior.slice(unusedEnd);
const start = prior.indexOf("if (process.argv[2] === 'review')"),
    end = prior.indexOf("if (process.argv[2] === 'archive')");
assert(start >= 0 && end > start);
const qualify = `if (process.argv[2] === 'qualify') {
    const browser=read(root,'browser');assert(browser.externalRequestsBlocked);assert.equal(browser.results.length,2);
    for(const variant of ['reference','candidate']) {
        const tested=read(root,'integration-'+variant),typed=read(root,'typecheck-'+variant),b=browser.results.find(r=>r.variant===variant);
        assert(tested.success&&tested.numPassedTests===23&&tested.numTotalTests===23);
        assert.deepEqual(typed.diagnostics,[]);assert.equal(typed.changes.length,4);assert.equal(b.checks.length,35);assert.deepEqual(b.errors,[]);
        assert.equal(b.nativeQualified,false);assert.equal(b.performanceQualified,false);
        for(const c of typed.changes)assert.equal(sha(fs.readFileSync(root+'/overlay-'+variant+'/'+c.file)),c.assembledSHA256);
    }
    const sources=[...fs.readdirSync(root).filter(f=>f.endsWith('.mjs')),...fs.readdirSync(root+'/pilot').filter(f=>f.endsWith('.mjs')).map(f=>'pilot/'+f)];
    const prettier=await import('prettier'),esbuild=await import('esbuild'),config=await prettier.resolveConfig(main+'/src/main.ts');
    const formatting=[];
    for(const file of sources) {
        const raw=fs.readFileSync(root+'/'+file,'utf8'),formatted=await prettier.format(raw,{...config,filepath:root+'/'+file}),options={minify:true,format:'esm',target:'es2022'};
        assert.equal((await esbuild.transform(raw,options)).code,(await esbuild.transform(formatted,options)).code);
        const target=root+'/sources-before-format/'+file;fs.mkdirSync(path.dirname(target),{recursive:true});
        if(!fs.existsSync(target))fs.writeFileSync(target,raw,{flag:'wx'});fs.writeFileSync(root+'/'+file,formatted);
        execFileSync(process.execPath,['--check',root+'/'+file],{windowsHide:true});formatting.push({file,formattedSHA256:sha(formatted),semanticEquality:true});
    }
    execFileSync(process.execPath,[main+'/node_modules/eslint/bin/eslint.js','--config',main+'/outputs/progressive-terrain/normal-content-local-2026-10-12/eslint.config.mjs',...sources.map(f=>root+'/'+f)],{encoding:'utf8',windowsHide:true});
    const tap=execFileSync(process.execPath,['--test',...fs.readdirSync(root+'/pilot').filter(f=>f.endsWith('.test.mjs')).map(f=>root+'/pilot/'+f)],{encoding:'utf8',windowsHide:true,timeout:30000});
    assert(/# tests 44\\b/.test(tap)&&/# pass 44\\b/.test(tap)&&/# fail 0\\b/.test(tap));fs.writeFileSync(root+'/tests-pilot-qualified.tap',tap);
    const provenance=read(root,'source-provenance');
    for(const p of provenance.files){assert.equal(sha(fs.readFileSync(path.resolve(root,p.source))),p.originalSHA256);p.finalSHA256=sha(fs.readFileSync(root+'/'+p.file));}
    save(root+'/source-provenance-final.json',provenance);save(root+'/format-evidence.json',{formatting});
    const deps=new Set(),ts=(await import('typescript')).default;
    function walk(file){const parsed=ts.createSourceFile(file,fs.readFileSync(file,'utf8'),ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
        for(const s of parsed.statements){if(!(ts.isImportDeclaration(s)||ts.isExportDeclaration(s)))continue;const m=s.moduleSpecifier;
            if(!m||!ts.isStringLiteral(m)||!m.text.startsWith('.')||!m.text.endsWith('.mjs'))continue;
            const target=path.resolve(path.dirname(file),m.text);if(!deps.has(target)){deps.add(target);walk(target);}}}
    for(const file of sources)walk(root+'/'+file);
    deps.add(main+'/src/modules/terrain/Tile.ts');
    assert.deepEqual(strip(snapshots()),before);assert.equal(git('diff','--name-only','HEAD','--','src','android'),'');
    assert(!fs.existsSync(root+'/pilot/run-1'));assert(!fs.existsSync(root+'/pilot/run.mjs'));
    save(root+'/review.json',{at:new Date().toISOString(),checks:{canvasBitmapOffscreenExactPixels:true,productFallbackPixelsExact:true,
        mutableCanvasPixelsRecheckedSynchronously:true,mutableWitness4MiBBoundaryEnforced:true,ownerKindsComparedAcrossPair:true,
        originalContentAndResidencyGatesRetained:true,unreadableAndUnsupportedRejected:true,early3DEvidenceBeforeContent:true,
        persistenceFailureAborts:true,node44:true,referenceModulesAndContent23:true,candidateModulesAndContent23:true,
        browser35PerVariant:true,typeScriptOverlaysUnchangedAndValid:true,formatSemanticEquality:true,syntax:true,eslint:true,
        fiveWorkspacesPreserved:true,productSourcesUnchanged:true,noNativeEntryPointOrCampaign:true},
        sources:[...new Set([...sources.map(f=>root+'/'+f),...deps])].sort().map(file=>({file:path.relative(root,file).replaceAll('\\\\','/'),sha256:sha(fs.readFileSync(file))})),
        phoneAccess:false,newAPK:false,newTrace:false,nativeControlCostQualified:false,methodAdmission:false,memoryComparisonAdmitted:false,
        performanceQualified:false,mutableWitnessLimitBytes:4*1024*1024,unsupportedA53TypeIdentified:false,oldCampaignRetried:false,push:false});
    console.log('Canvas reader and persistence qualified locally: 44 Node, 23 module/content per variant, 35 browser per variant.');
}
`;
fs.writeFileSync(
    new URL('finish.mjs', root),
    prior.slice(0, start) + qualify + prior.slice(end),
    { flag: 'w' }
);
