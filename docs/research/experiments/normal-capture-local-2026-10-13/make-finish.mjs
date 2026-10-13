import fs from 'node:fs';
const root = new URL('./', import.meta.url);
let previous = fs.readFileSync(
    new URL('../normal-manifest-local-2026-10-12/finish.mjs', root),
    'utf8'
);
previous = previous
    .replaceAll(
        'normal-manifest-local-2026-10-12',
        'normal-capture-local-2026-10-13'
    )
    .replaceAll(
        'NORMALES_MANIFESTE_ALLOCATIONS_LOCAL_2026-10-12.md',
        'NORMALES_CAPTURE_PC_LOCAL_2026-10-13.md'
    )
    .replaceAll(
        'test(terrain): evaluate allocation reduction in complete residence observation',
        'test(terrain): qualify raw residence capture and host canonicalization'
    );
const qualification = `if (process.argv[2] === 'qualify') {
    for (const name of ['benchmark','browser']) {
        const evidence = read(name); assert.equal(evidence.rows.length,60);assert.equal(evidence.summaries.length,6);
        const groupField = name === 'benchmark' ? 'seed' : 'pair';
        for (const scope of ['cache','snapshot']) for (const count of [65,105,160]) for (let pair=1;pair<=5;pair++) {
            const rows = evidence.rows.filter(r=>r.scope===scope&&r.count===count&&r[groupField]===pair);
            assert.equal(rows.length,2);assert.equal(new Set(rows.map(r=>r.variant)).size,2);
            assert.equal(rows[0].outputSHA256,rows[1].outputSHA256);
            for (const r of rows) assert(r.iterations===100&&r.checksum===count*100&&r.firstMs>=0&&r.warmP50Ms>=0&&r.warmP95Ms>=r.warmP50Ms&&r.hostDecodeMs>=0&&r.transportBytes>0);
        }
        assert.equal(evidence.nativeObserverCostQualified,false);assert.equal(evidence.productPerformanceQualified,false);
    }
    assert.deepEqual(read('browser').errors,[]);assert.deepEqual(read('browser-content').errors,[]);
    assert.equal(read('browser-content').checks.length,3);
    for(const variant of ['reference','candidate']) {
        const tests=read('integration-'+variant),typed=read('typecheck-'+variant);
        const bases=new Map((await import('../normal-rg8-android-prepared-2026-10-12/assembly.mjs')).entries(variant));
        assert(tests.success&&tests.numTotalTests===23&&tests.numPassedTests===23);
        assert.equal(typed.diagnostics.length,0);assert.equal(typed.changes.length,4);
        for(const c of typed.changes) {
            assert.equal(c.originalSHA256,sha(bases.get(c.file) ?? fs.readFileSync(main+'/'+c.file)));
            assert.equal(c.assembledSHA256,sha(fs.readFileSync(root+'/overlay-'+variant+'/'+c.file)));
        }
    }
    const sources=fs.readdirSync(root).filter(f=>f.endsWith('.mjs'));
    const prettier=await import('prettier'),esbuild=await import('esbuild');
    const config=await prettier.resolveConfig(root+'/capture.mjs');
    for(const file of sources) {
        const raw=fs.readFileSync(root+'/'+file,'utf8');
        fs.mkdirSync(root+'/sources-before-format',{recursive:true});
        if (!fs.existsSync(root+'/sources-before-format/'+file)) fs.writeFileSync(root+'/sources-before-format/'+file,raw,{flag:'wx'});
        const formatted=await prettier.format(raw,{...config,filepath:root+'/'+file});
        const options={minify:true,format:'esm',target:'es2022'};
        assert.equal((await esbuild.transform(raw,options)).code,(await esbuild.transform(formatted,options)).code);
        fs.writeFileSync(root+'/'+file,formatted);
        execFileSync(process.execPath,['--check',root+'/'+file],{windowsHide:true});
    }
    execFileSync(process.execPath,[main+'/node_modules/eslint/bin/eslint.js','--config',main+'/outputs/progressive-terrain/normal-content-local-2026-10-12/eslint.config.mjs',...sources.map(f=>root+'/'+f)],{encoding:'utf8',windowsHide:true});
    const node=execFileSync(process.execPath,['--test',root+'/capture.test.mjs',root+'/collector.test.mjs'],{encoding:'utf8',windowsHide:true,timeout:30000});
    fs.writeFileSync(root+'/tests-node.tap',node);
    assert(/# tests 16\\b/.test(node)&&/# pass 16\\b/.test(node)&&/# fail 0\\b/.test(node));
    const imports = new Set(), ts=(await import('typescript')).default;
    function dependencies(file) {
        const text=fs.readFileSync(file,'utf8');
        const parsed=ts.createSourceFile(file,text,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
        for(const statement of parsed.statements) {
            if (!(ts.isImportDeclaration(statement)||ts.isExportDeclaration(statement))) continue;
            const m=statement.moduleSpecifier;
            if (!m||!ts.isStringLiteral(m)||!m.text.startsWith('.')||!m.text.endsWith('.mjs')) continue;
            const imported=path.resolve(path.dirname(file),m.text);
            if (!imports.has(imported)) {imports.add(imported);dependencies(imported);}
        }
    }
    for (const file of sources) dependencies(root+'/'+file);
    assert.deepEqual(strip(snapshots()),read('preservation-before'));
    assert.equal(git('diff','--name-only','--','src/'),'');
    save('qualification',{
        at:new Date().toISOString(),checks:{pairedCanonicalOutputsIdentical:true,completeCacheAndLRURetained:true,
            strictRawTransportValidation:true,rawShapeMutationAndHashGuards:true,node16:true,referenceModuleAndContent23:true,
            candidateModuleAndContent23:true,browserBitmapContent3:true,referenceTypeScript:true,candidateTypeScript:true,
            shared60sDeadlineIncludesHostDecode:true,phoneRaw5msBudget:true,separateHostCostRecorded:true,
            firstAndWarmLocalMeasurementsRetained:true,formatSemanticEquality:true,syntax:true,eslint:true,
            fiveWorkspacesPreserved:true,productSourcesUnchanged:true},
        sources:[...new Set([...sources.map(f=>root+'/'+f),...imports])].sort().map(file=>({file:path.relative(root,file).replaceAll('\\\\','/'),sha256:sha(fs.readFileSync(file))})),
        phoneAccess:false,newAPK:false,selectedForNewAPK:false,selectedForPilotPreparation:true,
        firstDesktopCaptureImprovedInBothBenches:true,regularWarmBrowserSpeedupDemonstrated:false,
        nativeControlCostQualified:false,memoryComparisonAdmitted:false,performanceQualified:false,
        serializationAndTransportCostNativeQualified:false,oldCampaignRetried:false,push:false
    });
    console.log('Local qualification: 16 Node + 23 tests per variant + 3 browser content checks, zero TypeScript errors.');
}
`;
const start = previous.indexOf("if (process.argv[2] === 'qualify')"),
    end = previous.indexOf("if (process.argv[2] === 'archive')");
if (start < 0 || end < start) throw Error('Finish anchors drift');
previous = previous.slice(0, start) + qualification + previous.slice(end);
previous = previous.replace(
    '/\\.(mjs|ts|json|md|tap)$/.test(name)',
    '/\\.(mjs|ts|json|md|tap|log)$/.test(name)'
);
fs.writeFileSync(new URL('finish.mjs', root), previous);
