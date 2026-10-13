import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import zlib from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { snapshots } from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
const root = path.dirname(fileURLToPath(import.meta.url)),
    main = 'D:/Python/suntrail_threejs';
const prepared = path.resolve(
        root,
        '../normal-canvas-apks-prepared-2026-10-13'
    ),
    native = prepared + '/pilot/run-1';
const folder = 'docs/research/experiments/normal-canvas-a53-2026-10-13';
const documents = [
    'docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md',
    'docs/research/NORMALES_CANVAS_PILOTE_A53_2026-10-13.md',
];
const read = (dir, name) =>
    JSON.parse(fs.readFileSync(dir + '/' + name + '.json'));
const save = (file, value) =>
    fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n', {
        flag: 'wx',
    });
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const git = (...args) =>
    execFileSync(
        'git',
        [
            '-C',
            main,
            '-c',
            'core.quotepath=false',
            '-c',
            'gc.auto=0',
            '-c',
            'maintenance.auto=false',
            ...args,
        ],
        { encoding: 'utf8', windowsHide: true, maxBuffer: 1024 * 1024 }
    ).trim();
const own = (f) => documents.includes(f) || f.startsWith(folder + '/');
const strip = (rows) =>
    rows.map((r, i) =>
        i
            ? r
            : {
                  ...r,
                  status: r.status
                      .split('\n')
                      .filter((l) => !own(l.slice(3)))
                      .join('\n'),
                  files: r.files.filter((f) => !own(f.file)),
              }
    );
const before = read(prepared, 'preservation-after-commit');
if (process.argv[2] === 'review') {
    assert.deepEqual(strip(snapshots()),before);assert.equal(git('diff','--name-only','HEAD','--','src','android'),'');
    const q=read(prepared,'qualification-prepared'),result=read(native,'pilot-result'),restored=read(native,'restoration'),checks=read(native,'restoration-checks'),
        twoD=read(native,'reference-2d-residence'),threeD=read(native,'reference-3d-residence'),coverage=read(native,'reference-coverage-before-content'),failure=read(native,'reference-raw-fingerprint-7');
    assert(Object.values(q.checks).every(v=>v===true));for(const p of q.sources)assert.equal(sha(fs.readFileSync(path.resolve(prepared,p.file))),p.sha256);
    assert.equal(result.completed,false);assert.equal(result.results.length,0);assert.equal(result.failures.length,1);
    assert.equal(result.failures[0].phase,'reference:3d-controls');assert(result.failures[0].error.includes('Mutable canvas witness 4MiB bound exceeded'));
    assert(restored.completed&&restored.failures.length===0&&Object.values(checks.checks).every(v=>v===true));assert.deepEqual(result.restoration,restored);
    const names=fs.readdirSync(native);assert(!names.some(f=>f.startsWith('candidate-')||f.endsWith('.pftrace')||f.endsWith('-window.json')||f.endsWith('-prepared.json')));
    const {decodeSnapshot}=await import('../normal-capture-local-2026-10-13/decode.mjs'),{admitResidencePair}=await import('../normal-residency-local-2026-10-12/residency.mjs'),
        {validateReadiness}=await import('../normal-readiness-local-2026-10-12/runtime.mjs');
    const transport=[];
    for(let i=1;i<=6;i++){
        const name='reference-raw-snapshot-'+i,r=read(native,name),s=decodeSnapshot(r.raw),j=(i-1)%3,mode=i<=3?twoD:threeD;
        assert.deepEqual(s,mode.samples[j]);assert.equal(s.profile.mode2D,i<=3);assert(s.observerMs<=5);
        assert.equal(r.transportBytes,Buffer.byteLength(JSON.stringify(r.raw)));assert(r.remoteRoundTripHostMs>=0&&r.hostDecodeMs===null&&!r.decoded);
        transport.push({file:name,remoteRoundTripHostMs:r.remoteRoundTripHostMs,jsonSizeHostMs:r.jsonSizeHostMs,bytes:r.transportBytes});save(root+'/'+name+'.json',r);
    }
    for(const [mode,mode2D] of [[twoD,true],[threeD,false]]) {
        assert.equal(mode.fullObservations,3);assert.equal(mode.captures.length,3);assert.equal(mode.readySamples.length,3);
        assert(mode.readySamples.every(s=>validateReadiness(s,mode2D)));assert(admitResidencePair(mode.samples,mode.samples).residenceMatched);
        assert(mode.captures.every(c=>c.decoded&&c.canonicalizationHostMs>=0));assert(mode.maxFullMs<=5&&mode.maxReadyMs<=5&&mode.elapsedMs<60000);
    }
    assert.equal(coverage.ratio,1);assert.equal(coverage.validPixels,coverage.totalPixels);assert.equal(coverage.invalidPixels,0);
    assert(coverage.admitted&&coverage.actualDrawingBuffer&&coverage.elapsedMs<=1500&&!coverage.performanceWindow);
    assert.equal(failure.raw,null);assert(!failure.decoded);assert(failure.failure.includes('Mutable canvas witness 4MiB bound exceeded'));
    const p=read(native,'preflight'),data=read(native,'data-backup');
    save(root+'/backup-summary.json',{settingsBytes:p.settingsTarBytes,settingsSHA256:p.settingsTarSha256,dataBytes:data.bytes,dataSHA256:data.sha256,
        incomingSHA256:p.before['com.suntrail.threejs.diagnostic'].sha256,APKReused:!p.incoming.startsWith(native),ready:p.ready,privateManifestsExcluded:true});
    for(const name of ['pilot-result','restoration','reference-2d-residence','reference-3d-residence','reference-coverage-before-content','reference-raw-fingerprint-7','reference-initial-3d-guard','reference-final-3d-guard'])
        save(root+'/'+name+'.json',read(native,name));
    save(root+'/preservation.json',{before,after:strip(snapshots()),nativeChecks:checks.checks,sourceSHA256:sha(fs.readFileSync(native+'/restoration-checks.json')),privateManifestsExcluded:true});
    save(root+'/driver-qualification.json',q);fs.mkdirSync(root+'/executed-sources');
    for(const p of q.sources.filter(p=>!p.file.startsWith('../'))){const dest=root+'/executed-sources/'+p.file;fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(prepared+'/'+p.file,dest,fs.constants.COPYFILE_EXCL);}
    const summary=r=>({readyObservations:r.readyObservations,maxReadyMs:r.maxReadyMs,elapsedMs:r.elapsedMs,
        captureMs:r.samples.map(s=>s.observerMs),hostCanonicalizationMs:r.captures.map(c=>c.canonicalizationHostMs),cache:r.samples[0].cache.entries.length,active:r.samples[0].active.length});
    save(root+'/review.json',{at:new Date().toISOString(),checks:{singleWitnessBudgetStop:true,reference2DCompleteCaptureAdmission:true,
        reference3DCompleteCaptureAdmission:true,referenceCoverageExact:true,early3DProofsRetained:true,captureCostsWithin5ms:true,
        noPartialFingerprintAdmitted:true,noMeasuredWindow:true,noCandidateInstall:true,restorationVerified:true,
        qualifiedSourcesUnchanged:true,fiveWorkspacesPreserved:true,productSourcesUnchanged:true},
        authorization:'Human explicitly authorized these exact two APKs and this single pilot; incoming APK and backed files restored without data clear',
        twoD:summary(twoD),threeD:summary(threeD),coverage,transport,
        stop:{phase:result.failures[0].phase,reason:'Mutable canvas witness 4MiB bound exceeded',limitBytes:4*1024*1024,
            observedWitnessBytesRecorded:false,ownerKindsAndCountRecorded:false,supportedMutableCanvasRecognizedBeforeLimit:true},
        restoredAt:restored.at,referenceInstalled:true,candidateInstalled:false,phoneAccess:true,newTrace:false,newAPK:false,
        methodAdmission:false,memoryComparisonAdmitted:false,performanceQualified:false,retry:false,push:false});
    console.log(JSON.stringify({reviewPassed:true,capturesWithinBudget:6,coverage:coverage.ratio,witnessBudgetStop:true,restored:restored.completed}));
}
if (process.argv[2] === 'archive') {
    assert(Object.values(read(root, 'review').checks).every((v) => v === true));
    const target = main + '/' + folder;
    assert(!fs.existsSync(target));
    fs.mkdirSync(target, { recursive: true });
    const files = [];
    function walk(dir, rel = '') {
        for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
            const name = rel + e.name;
            if (e.isDirectory()) {
                if (
                    e.name === 'executed-sources' ||
                    rel.startsWith('executed-sources/')
                )
                    walk(dir + '/' + e.name, name + '/');
                continue;
            }
            if (!/\.(mjs|py|json|md)$/.test(name) || name.includes('private'))
                continue;
            const raw = fs.readFileSync(dir + '/' + e.name),
                compressed = name.endsWith('.json'),
                file = name + (compressed ? '.gz' : ''),
                stored = compressed
                    ? zlib.gzipSync(raw, { level: 9, mtime: 0 })
                    : raw;
            fs.mkdirSync(path.dirname(target + '/' + file), {
                recursive: true,
            });
            fs.writeFileSync(target + '/' + file, stored, { flag: 'wx' });
            assert.equal(
                sha(compressed ? zlib.gunzipSync(stored) : stored),
                sha(raw)
            );
            files.push({
                file,
                bytes: stored.length,
                sha256: sha(stored),
                rawSHA256: sha(raw),
            });
        }
    }
    walk(root);
    save(target + '/manifest.json', {
        files,
        binariesAndPrivateDataExcluded: true,
    });
    save(root + '/archive-receipt.json', {
        files: files.length,
        bytes: files.reduce((n, f) => n + f.bytes, 0),
    });
}
if (process.argv[2] === 'commit') {
    assert(Object.values(read(root, 'review').checks).every((v) => v === true));
    assert.equal(git('rev-parse', 'HEAD'), before[0].head);
    assert.equal(git('diff', '--cached', '--name-only'), '');
    assert.deepEqual(strip(snapshots()), before);
    const manifest = JSON.parse(
        fs.readFileSync(main + '/' + folder + '/manifest.json')
    );
    for (const f of manifest.files) {
        const b = fs.readFileSync(main + '/' + folder + '/' + f.file);
        assert.equal(sha(b), f.sha256);
        assert.equal(
            sha(f.file.endsWith('.gz') ? zlib.gunzipSync(b) : b),
            f.rawSHA256
        );
    }
    const files = [
        ...documents,
        folder + '/manifest.json',
        ...manifest.files.map((f) => folder + '/' + f.file),
    ].sort();
    git('add', '--', ...files);
    assert.deepEqual(
        git('diff', '--cached', '--name-only').split('\n').sort(),
        files
    );
    git('diff', '--cached', '--check');
    const result = git(
            'commit',
            '-m',
            'docs(terrain): record A53 canvas witness budget stop and restoration'
        ),
        head = git('rev-parse', 'HEAD'),
        after = snapshots();
    assert.deepEqual(after.slice(1), before.slice(1));
    assert.deepEqual(after[0], { ...before[0], head });
    assert.deepEqual(
        git('diff-tree', '--no-commit-id', '--name-only', '-r', 'HEAD')
            .split('\n')
            .sort(),
        files
    );
    save(root + '/commit-receipt.json', {
        head,
        files: files.length,
        result,
        foreignWorkspacesPreserved: true,
        push: false,
    });
    save(root + '/preservation-after-commit.json', after);
    console.log(
        JSON.stringify({
            head,
            files: files.length,
            foreignWorkspacesPreserved: true,
            push: false,
        })
    );
}
