import fs from 'node:fs';
import assert from 'node:assert/strict';
import {
    root,
    main,
} from '../normal-cache-capture-local-2026-10-13/assembly.mjs';
import { snapshots } from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
const target = root.replace(
    'normal-cache-capture-local-2026-10-13',
    'normal-cache-diagnostic-pilot-local-2026-10-13'
);
assert(target.startsWith(main + '/outputs/progressive-terrain/'));
fs.writeFileSync(
    target + '/preservation-before.json',
    JSON.stringify(snapshots(), null, 2) + '\n',
    { flag: 'wx' }
);
let source = fs
    .readFileSync(root + '/finish.mjs', 'utf8')
    .replaceAll(
        'normal-cache-capture-local-2026-10-13',
        'normal-cache-diagnostic-pilot-local-2026-10-13'
    )
    .replaceAll(
        'NORMALES_CACHE_CAPTURE_DIAGNOSTIC_LOCAL_2026-10-13.md',
        'NORMALES_CACHE_DIAGNOSTIC_PILOTE_LOCAL_2026-10-13.md'
    )
    .replaceAll(
        'test(terrain): profile cache capture and retain strict failure telemetry',
        'test(terrain): prepare bounded reference-only cache diagnostic driver'
    );
const start = source.indexOf("if (process.argv[2] === 'qualify') {"),
    end = source.indexOf("if (process.argv[2] === 'archive') {");
assert(start > 0 && end > start);
const body = `if(process.argv[2]==='qualify'){
    assert.deepEqual(strip(snapshots()),before);assert.equal(git('diff','--name-only','HEAD','--','src','android'),'');
    assert(!fs.existsSync(root+'/pilot/run-1'));assert(!fs.existsSync(root+'/qualification-native.json'));
    const reused=[];
    for(const [folder,name] of [['normal-cache-capture-local-2026-10-13','review'],['normal-compact-witness-local-2026-10-13','review'],['normal-compact-apks-prepared-2026-10-13','qualification-prepared']]){
        const base=path.resolve(root,'..',folder),q=read(base,name);
        assert(Object.values(q.checks).every(v=>v===true));for(const pin of q.sources)assert.equal(sha(fs.readFileSync(path.resolve(base,pin.file))),pin.sha256,pin.file);
        reused.push({folder,qualificationSHA256:sha(fs.readFileSync(base+'/'+name+'.json')),sourcePins:q.sources.length});
    }
    const prettier=await import('prettier'),esbuild=await import('esbuild'),config=await prettier.resolveConfig(main+'/src/main.ts');
    const files=[...fs.readdirSync(root).filter(f=>f.endsWith('.mjs')),...fs.readdirSync(root+'/pilot').filter(f=>f.endsWith('.mjs')).map(f=>'pilot/'+f)];
    const formats=[];
    for(const file of files){const absolute=root+'/'+file,raw=fs.readFileSync(absolute,'utf8'),formatted=await prettier.format(raw,{...config,filepath:absolute}),options={format:'esm',minify:true,target:'es2022'};assert.equal((await esbuild.transform(raw,options)).code,(await esbuild.transform(formatted,options)).code,file);const backup=root+'/sources-before-format/'+file;fs.mkdirSync(path.dirname(backup),{recursive:true});fs.writeFileSync(backup,raw,{flag:'wx'});fs.writeFileSync(absolute,formatted);execFileSync(process.execPath,['--check',absolute],{windowsHide:true});formats.push({file,sha256:sha(fs.readFileSync(absolute)),semanticEquality:true});}
    execFileSync(process.execPath,[main+'/node_modules/eslint/bin/eslint.js','--config',main+'/outputs/progressive-terrain/normal-content-local-2026-10-12/eslint.config.mjs',...files.map(f=>root+'/'+f)],{windowsHide:true,encoding:'utf8'});
    const tests=fs.readdirSync(root+'/pilot').filter(f=>f.endsWith('.test.mjs')).map(f=>root+'/pilot/'+f);
    const log=execFileSync(process.execPath,['--test',...tests],{encoding:'utf8',windowsHide:true,timeout:30000});
    fs.writeFileSync(root+'/tests-node.tap',log,{flag:'wx'});assert(/# tests 48\\b/.test(log)&&/# pass 48\\b/.test(log)&&/# fail 0\\b/.test(log));
    const provenance=read(root,'source-provenance');for(const p of provenance.files){assert.equal(sha(fs.readFileSync(path.resolve(root,'..',p.source))),p.originalSHA256);p.finalSHA256=sha(fs.readFileSync(root+'/'+p.file));}
    save(root+'/source-provenance-final.json',provenance);save(root+'/format-evidence.json',{files:formats,semanticEquality:true,syntax:true,eslint:true});
    const preflight=fs.readFileSync(root+'/pilot/preflight.mjs','utf8');assert(!preflight.includes('q.candidate'));assert(preflight.includes('qualification-native.json'));
    const orchestration=fs.readFileSync(root+'/pilot/pilot.mjs','utf8');assert(orchestration.includes("io.install('reference')"));assert(!/io\\.(prepare3D|startTrace|measure|finishTrace|matchPrepared)\\(/.test(orchestration));
    const admission=fs.readFileSync(root+'/pilot/run.mjs','utf8');assert(admission.indexOf('validateNativeQualification(native, local)')<admission.indexOf("fs.mkdirSync(root + '/run-1')"));assert(admission.indexOf('qualification-native.json')<admission.indexOf("await import('./native.mjs')"));
    const deps=['../normal-cache-capture-local-2026-10-13/snapshot.mjs','../normal-cache-capture-local-2026-10-13/assembly.mjs','../normal-cache-capture-local-2026-10-13/review.json','../normal-capture-local-2026-10-13/capture.mjs','../normal-capture-local-2026-10-13/snapshot.mjs','../normal-capture-local-2026-10-13/decode.mjs','../normal-capture-local-2026-10-13/collector.mjs','../normal-readiness-local-2026-10-12/collector.mjs','../normal-readiness-local-2026-10-12/runtime.mjs','../normal-residency-local-2026-10-12/residency.mjs','../normal-compact-witness-local-2026-10-13/content.mjs','../normal-compact-witness-local-2026-10-13/review.json','../normal-compact-apks-prepared-2026-10-13/qualification-prepared.json','../normal-compact-apks-prepared-2026-10-13/pilot/run-1/reference-raw-snapshot-1.json','../loading-pilot-prepared-local-2026-10-09/workspaces.mjs','../../../package-lock.json'];
    const sources=[...files,...deps].map(file=>({file,sha256:sha(fs.readFileSync(path.resolve(root,file)))}));
    for(const f of [documents[1],root+'/HANDOFF.md',root+'/PROTOCOL.md']){const absolute=f.startsWith('docs/')?main+'/'+f:f;fs.writeFileSync(absolute,await prettier.format(fs.readFileSync(absolute,'utf8'),{...config,filepath:absolute}));}
    assert(!fs.existsSync(root+'/pilot/run-1'));assert.deepEqual(strip(snapshots()),before);git('diff','--check','--',...documents);
    save(root+'/review.json',{at:new Date().toISOString(),checks:{node48:true,referenceOnly2D:true,completeCanonicalResidenceRequired:true,shared60sAnd5msRetained:true,newFailureCountsParsed:true,actualAdapterAndSnapshotFailureCovered:true,oldErrorNotUpgraded:true,malformedOrPartialTelemetryRejected:true,independentCleanupAndRestoration:true,restorationSixChecksRequired:true,noRetryOfBudgetFailure:true,successfulReceiptUnchanged:true,explicitFreshAuthorizationRequired:true,nativeQualificationRequiredBeforeEffects:true,priorDriverAndObserverSourcesVerified:true,formatSemanticEquality:true,syntax:true,eslint:true,fiveWorkspacesPreserved:true,productSourcesUnchanged:true},sources,reused,scope:'reference-only-2d-cache-counts',newAPK:false,phoneAccess:false,nativeExecutionReady:false,installationAuthorized:false,methodAdmission:false,nativeControlCostQualified:false,memoryComparisonAdmitted:false,performanceQualified:false,newTrace:false,push:false});
    console.log('Reference-only diagnostic prepared locally: 48 tests, no APK, no device, native launch disabled pending a verified artifact.');
}
`;
fs.writeFileSync(
    target + '/finish.mjs',
    source.slice(0, start) + body + source.slice(end),
    { flag: 'wx' }
);
