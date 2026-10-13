import fs from 'node:fs';
import assert from 'node:assert/strict';
const root = new URL('./', import.meta.url);
let prior = fs.readFileSync(
    new URL('../normal-canvas-content-local-2026-10-13/finish.mjs', root),
    'utf8'
);
prior = prior
    .replaceAll(
        'normal-canvas-content-local-2026-10-13',
        'normal-compact-witness-local-2026-10-13'
    )
    .replaceAll(
        'NORMALES_CANVAS_CONTENU_LOCAL_2026-10-13.md',
        'NORMALES_TEMOINS_COMPACTS_LOCAL_2026-10-13.md'
    )
    .replace(
        'test(terrain): validate canvas fingerprints and early 3D evidence',
        'test(terrain): validate compact SHA witnesses for mutable canvases'
    )
    .replace(
        '/\\.(mjs|py|ts|json|md|tap|log)$/.test(name)',
        '/\\.(mjs|py|ts|json|md|tap|log|txt)$/.test(name)'
    );
const start = prior.indexOf("if (process.argv[2] === 'qualify')"),
    end = prior.indexOf("if (process.argv[2] === 'archive')");
assert(start >= 0 && end > start);
const qualify = `if (process.argv[2] === 'qualify') {
    const browser=read(root,'browser'),bench=read(root,'benchmark'),bundle=read(root,'sha-bundle');
    assert(browser.externalRequestsBlocked);assert.equal(browser.results.length,2);assert.equal(bench.rows.length,40);assert.deepEqual(bench.errors,[]);
    assert(!bench.nativeQualified&&!bench.physicalMemoryMeasured&&!bench.productPerformanceQualified);
    for(const count of [16,65,120,160])for(let pair=1;pair<=5;pair++) {
        const rows=bench.rows.filter(r=>r.count===count&&r.pair===pair);assert.equal(rows.length,2);
        const compact=rows.find(r=>r.variant==='compact'),old=rows.find(r=>r.variant==='old');
        assert(compact.complete&&compact.mutableWitnessBytes===count*32&&compact.mutableChecks===count);
        assert.equal(compact.verificationBytes,count*256*256*4);assert.equal(compact.initialAndVerificationBytes,2*count*256*256*4+4);
        assert(compact.elapsedMs>=compact.mutableFinalPassMs&&compact.mutableFinalPassMs>=compact.mutableSyncHashMs&&compact.elapsedMs<30000);
        if(count===16){assert(old.complete);assert.equal(old.entrySHA256,compact.entrySHA256);}
        else{assert(!old.complete);assert.equal(old.failure,'Mutable canvas witness 4MiB bound exceeded');}
    }
    for(const variant of ['reference','candidate']) {
        const tests=read(root,'integration-'+variant),typed=read(root,'typecheck-'+variant),b=browser.results.find(r=>r.variant===variant);
        assert(tests.success&&tests.numPassedTests===23&&tests.numTotalTests===23);assert.deepEqual(typed.diagnostics,[]);assert.equal(typed.changes.length,4);
        assert.equal(b.checks.length,39);assert.deepEqual(b.errors,[]);assert(!b.nativeQualified&&!b.performanceQualified);
        for(const c of typed.changes)assert.equal(sha(fs.readFileSync(root+'/overlay-'+variant+'/'+c.file)),c.assembledSHA256);
    }
    const sources=fs.readdirSync(root).filter(f=>f.endsWith('.mjs')),owned=sources.filter(f=>f!=='sync-browser.mjs');
    const prettier=await import('prettier'),esbuild=await import('esbuild'),config=await prettier.resolveConfig(main+'/src/main.ts');
    const formatting=[];
    for(const file of owned) {
        const raw=fs.readFileSync(root+'/'+file,'utf8'),formatted=await prettier.format(raw,{...config,filepath:root+'/'+file}),options={minify:true,format:'esm',target:'es2022'};
        assert.equal((await esbuild.transform(raw,options)).code,(await esbuild.transform(formatted,options)).code);
        const target=root+'/sources-before-format/'+file;fs.mkdirSync(path.dirname(target),{recursive:true});
        if(!fs.existsSync(target))fs.writeFileSync(target,raw,{flag:'wx'});fs.writeFileSync(root+'/'+file,formatted);
        formatting.push({file,formattedSHA256:sha(formatted),semanticEquality:true});
    }
    for(const file of sources)execFileSync(process.execPath,['--check',root+'/'+file],{windowsHide:true});
    execFileSync(process.execPath,[main+'/node_modules/eslint/bin/eslint.js','--config',main+'/outputs/progressive-terrain/normal-content-local-2026-10-12/eslint.config.mjs',...owned.map(f=>root+'/'+f)],{encoding:'utf8',windowsHide:true});
    const tap=execFileSync(process.execPath,['--test',root+'/hash.test.mjs'],{encoding:'utf8',windowsHide:true,timeout:30000});
    assert(/# tests 3\\b/.test(tap)&&/# pass 3\\b/.test(tap)&&/# fail 0\\b/.test(tap));fs.writeFileSync(root+'/tests-hash-qualified.tap',tap);
    const provenance=read(root,'source-provenance');for(const p of provenance.files){assert.equal(sha(fs.readFileSync(path.resolve(root,p.source))),p.originalSHA256);p.finalSHA256=sha(fs.readFileSync(root+'/'+p.file));}
    save(root+'/source-provenance-final.json',provenance);save(root+'/format-evidence.json',{formatting});
    const deps=new Set(),ts=(await import('typescript')).default;
    function walk(file){const parsed=ts.createSourceFile(file,fs.readFileSync(file,'utf8'),ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
        for(const s of parsed.statements){if(!(ts.isImportDeclaration(s)||ts.isExportDeclaration(s)))continue;const m=s.moduleSpecifier;
            if(!m||!ts.isStringLiteral(m)||!m.text.startsWith('.')||!m.text.endsWith('.mjs'))continue;const target=path.resolve(path.dirname(file),m.text);
            if(!deps.has(target)){deps.add(target);walk(target);}}}
    for(const file of owned)walk(root+'/'+file);
    for(const input of bundle.inputs){const file=path.resolve(root,input.file);
        if(sha(fs.readFileSync(file))!==input.sha256){
            assert.equal(path.dirname(file),path.resolve(root));const original=root+'/sources-before-format/'+path.basename(file);
            assert.equal(sha(fs.readFileSync(original)),input.sha256);const options={minify:true,format:'esm',target:'es2022'};
            assert.equal((await esbuild.transform(fs.readFileSync(original,'utf8'),options)).code,(await esbuild.transform(fs.readFileSync(file,'utf8'),options)).code);
        }deps.add(file);}
    for(const file of ['package.json','LICENSE','dist-cjs/submodules/checksum/index.js','dist-cjs/submodules/serde/index.js'])deps.add(main+'/node_modules/@smithy/core/'+file);
    deps.add(main+'/package-lock.json');assert.equal(fs.statSync(root+'/sync-browser.mjs').size,bundle.browserBytes);assert.equal(bundle.package,'3.31.1');
    assert.deepEqual(strip(snapshots()),before);assert.equal(git('diff','--name-only','HEAD','--','src','android','package.json','package-lock.json'),'');
    save(root+'/review.json',{at:new Date().toISOString(),checks:{compactShaWitnessesBounded:true,mutableFinalPassSynchronous:true,
        originalMutationOwnerAndContentGatesRetained:true,finalHashBytesCountedIn384MiBBudget:true,content30sDeadlineRetained:true,
        oldWitnessRepresentationRejected:true,nodeSha3And500Views:true,referenceModulesAndContent23:true,candidateModulesAndContent23:true,
        browser39PerVariant:true,benchmark40Cases:true,oldAndNewContentIdenticalWhenComplete:true,partialOldCasesNotComparedAsSpeedups:true,
        typeScriptOverlaysValid:true,installedHashImplementationPinned:true,licensePreserved:true,noDependencyChange:true,formatSemanticEquality:true,
        syntax:true,eslint:true,fiveWorkspacesPreserved:true,productSourcesUnchanged:true},
        sources:[...new Set([...sources.map(f=>root+'/'+f),...deps])].sort().map(file=>({file:path.relative(root,file).replaceAll('\\\\','/'),sha256:sha(fs.readFileSync(file))})),
        hashImplementation:{package:'@smithy/core',version:bundle.package,algorithm:'SHA-256',syncDigest:true,license:bundle.license,browserBytes:bundle.browserBytes},
        phoneAccess:false,newAPK:false,newTrace:false,nativeControlCostQualified:false,methodAdmission:false,memoryComparisonAdmitted:false,
        performanceQualified:false,witnessRepresentation:'sha256-32',mutableWitnessLimitBytes:4*1024*1024,
        selectedForPilotPreparation:true,smallWholeDesktopCaseFaster:false,oldCampaignRetried:false,push:false});
    console.log('Compact witnesses qualified locally: 3 SHA tests, 23 module/content and 39 browser cases per variant, 40 benchmark cases.');
}
`;
fs.writeFileSync(
    new URL('finish.mjs', root),
    prior.slice(0, start) + qualify + prior.slice(end),
    { flag: 'wx' }
);
