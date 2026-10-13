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
        '../normal-capture-apks-prepared-2026-10-13'
    ),
    native = prepared + '/pilot/run-1';
const folder = 'docs/research/experiments/normal-capture-a53-2026-10-13';
const documents = [
    'docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md',
    'docs/research/NORMALES_CAPTURE_PILOTE_A53_2026-10-13.md',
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
    assert.deepEqual(strip(snapshots()),before);
    assert.equal(git('diff','--name-only','HEAD','--','src','android'),'');
    const q=read(prepared,'qualification-prepared'),result=read(native,'pilot-result'),restored=read(native,'restoration'),checks=read(native,'restoration-checks'),twoD=read(native,'reference-2d-residence');
    assert(Object.values(q.checks).every(v=>v===true));
    for(const p of q.sources)assert.equal(sha(fs.readFileSync(path.resolve(prepared,p.file))),p.sha256);
    assert.equal(result.completed,false);assert.equal(result.results.length,0);assert.equal(result.failures.length,1);
    assert.equal(result.failures[0].phase,'reference:3d-controls');assert(result.failures[0].error.includes('Unsupported resident image owner'));
    assert(restored.completed&&restored.failures.length===0&&Object.values(checks.checks).every(v=>v===true));
    assert.deepEqual(result.restoration,restored);
    const names=fs.readdirSync(native);assert(!names.some(f=>f.startsWith('candidate-')||f.endsWith('.pftrace')||f.endsWith('-window.json')||f.endsWith('-prepared.json')));
    const {decodeSnapshot}=await import('../normal-capture-local-2026-10-13/decode.mjs');
    const {admitResidencePair}=await import('../normal-residency-local-2026-10-12/residency.mjs');
    const {validateReadiness}=await import('../normal-readiness-local-2026-10-12/runtime.mjs');
    const rows=[];
    for(let i=1;i<=6;i++) {
        const name='reference-raw-snapshot-'+i,r=read(native,name),canonical=decodeSnapshot(r.raw);
        assert.equal(canonical.profile.mode2D,i<=3);assert(canonical.observerMs<=5);
        assert(r.remoteRoundTripHostMs>=0&&r.transportBytes>0&&r.hostDecodeMs===null&&r.decoded===false);
        assert.equal(r.transportBytes,Buffer.byteLength(JSON.stringify(r.raw)));
        rows.push({name,canonical,receipt:r});save(root+'/'+name+'.json',r);
    }
    for(const offset of [0,3]){const samples=rows.slice(offset,offset+3).map(r=>r.canonical);assert(admitResidencePair(samples,samples).residenceMatched);}
    assert.deepEqual(twoD.samples,rows.slice(0,3).map(r=>r.canonical));assert.equal(twoD.fullObservations,3);
    assert.equal(twoD.readySamples.length,3);assert(twoD.readySamples.every(s=>validateReadiness(s,true)));
    assert.equal(twoD.maxFullMs,4);assert(twoD.captures.every(c=>c.decoded&&c.canonicalizationHostMs>=0));
    const failed=read(native,'reference-raw-fingerprint-7');assert.equal(failed.raw,null);assert.equal(failed.decoded,false);
    assert(failed.failure.includes('Unsupported resident image owner'));
    const p=read(native,'preflight'),data=read(native,'data-backup');
    save(root+'/backup-summary.json',{settingsBytes:p.settingsTarBytes,settingsSHA256:p.settingsTarSha256,dataBytes:data.bytes,dataSHA256:data.sha256,
        incomingSHA256:p.before['com.suntrail.threejs.diagnostic'].sha256,APKReused:!p.incoming.startsWith(native),ready:p.ready,privateManifestsExcluded:true});
    for(const file of ['pilot-result','restoration','reference-2d-residence','reference-raw-fingerprint-7','reference-initial-3d-guard','reference-final-3d-guard'])save(root+'/'+file+'.json',read(native,file));
    save(root+'/preservation.json',{before,after:strip(snapshots()),nativeChecks:checks.checks,sourceSHA256:sha(fs.readFileSync(native+'/restoration-checks.json')),privateManifestsExcluded:true});
    save(root+'/driver-qualification.json',q);fs.mkdirSync(root+'/executed-sources');
    for(const p of q.sources.filter(p=>!p.file.startsWith('../'))){const dest=root+'/executed-sources/'+p.file;fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(prepared+'/'+p.file,dest,fs.constants.COPYFILE_EXCL);}
    save(root+'/review.json',{at:new Date().toISOString(),checks:{singleContentReaderFailure:true,reference2DCaptureAdmission:true,
        reference3DRawStableReplay:true,captureCostsWithin5ms:true,rawTransportEvidenceRetained:true,noMeasuredWindow:true,noCandidateInstall:true,
        restorationVerified:true,qualifiedSourcesUnchanged:true,fiveWorkspacesPreserved:true,productSourcesUnchanged:true},
        authorization:'Human explicitly authorized these two new APKs and this single pilot; no data clear; incoming APK and backed files restored',
        twoD:{readyObservations:twoD.readyObservations,maxReadyMs:twoD.maxReadyMs,elapsedMs:twoD.elapsedMs,
            captureMs:twoD.samples.map(s=>s.observerMs),hostCanonicalizationMs:twoD.captures.map(c=>c.canonicalizationHostMs),
            cache:twoD.samples[0].cache.entries.length,active:twoD.samples[0].active.length},
        threeD:{captureMs:rows.slice(3).map(r=>r.canonical.observerMs),cache:rows[3].canonical.cache.entries.length,
            active:rows[3].canonical.active.length,stabilityVerifiedByReplay:true,liveReadySummaryRecorded:false,liveHostCanonicalizationCostsRecorded:false,
            reachedContentAfterCoverageGate:true},
        transport:rows.map(r=>({file:r.name,remoteRoundTripHostMs:r.receipt.remoteRoundTripHostMs,jsonSizeHostMs:r.receipt.jsonSizeHostMs,bytes:r.receipt.transportBytes})),
        stop:{phase:result.failures[0].phase,reason:'Unsupported resident image owner',exactUnsupportedTypeRecorded:false},
        restoredAt:restored.at,referenceInstalled:true,candidateInstalled:false,phoneAccess:true,newTrace:false,newAPK:false,
        methodAdmission:false,memoryComparisonAdmitted:false,performanceQualified:false,retry:false,push:false});
    console.log(JSON.stringify({reviewPassed:true,capturesWithinBudget:6,contentReaderStop:true,restored:restored.completed}));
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
            'docs(terrain): record A53 raw capture admission and content reader stop'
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
