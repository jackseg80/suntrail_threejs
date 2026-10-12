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
        '../normal-measurement-pilot-prepared-2026-10-12'
    ),
    runRoot = prepared + '/run-1';
const folder = 'docs/research/experiments/normal-controls-pilot-a53-2026-10-12';
const docs = [
    'docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md',
    'docs/research/NORMALES_PILOTE_CONTROLES_A53_2026-10-12.md',
];
const read = (base, name) =>
    JSON.parse(fs.readFileSync(base + '/' + name + '.json'));
const write = (file, value) =>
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
const own = (f) => docs.includes(f) || f.startsWith(folder + '/');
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
    assert.deepEqual(strip(snapshots()), before);
    assert.equal(
        git('diff', '--name-only', 'HEAD', '--', 'src', 'android'),
        ''
    );
    const q = read(prepared, 'qualification'),
        result = read(runRoot, 'pilot-result'),
        restored = read(runRoot, 'restoration'),
        checks = read(runRoot, 'restoration-checks');
    for (const p of q.sources)
        assert.equal(
            sha(fs.readFileSync(path.resolve(prepared, p.file))),
            p.sha256
        );
    assert.equal(result.completed, false);
    assert.equal(result.results.length, 0);
    assert.equal(result.failures.length, 1);
    assert.equal(result.failures[0].phase, 'reference:3d-controls');
    assert(
        result.failures[0].error.includes('Residence observer budget exceeded')
    );
    assert(
        restored.completed &&
            restored.failures.length === 0 &&
            Object.values(checks.checks).every((v) => v === true)
    );
    assert.deepEqual(result.restoration, restored);
    const pre = read(runRoot, 'preflight'),
        data = read(runRoot, 'data-backup'),
        twoD = read(runRoot, 'reference-2d-residence');
    assert.equal(twoD.observations, 16);
    assert.equal(twoD.samples.length, 3);
    assert(twoD.maxObserverMs <= 5);
    const { admitResidencePair } =
        await import('../normal-residency-local-2026-10-12/residency.mjs');
    assert(admitResidencePair(twoD.samples, twoD.samples).residenceMatched);
    assert(
        twoD.samples.every(
            (s) =>
                s.profile.mode2D === true &&
                s.cache.entries.length === 65 &&
                s.active.length === 45 &&
                s.cache.pinnedKeys.length === 45
        )
    );
    const final = read(runRoot, 'reference-final-3d-guard');
    assert.equal(final.is2D, false);
    assert.equal(final.processing, true);
    const files = fs.readdirSync(runRoot);
    assert(
        !files.some(
            (f) =>
                f.startsWith('candidate-') ||
                f.endsWith('.pftrace') ||
                f.endsWith('-window.json') ||
                f.endsWith('-prepared.json')
        )
    );
    const publicBackup = {
        settingsBytes: pre.settingsTarBytes,
        settingsSHA256: pre.settingsTarSha256,
        dataBytes: data.bytes,
        dataSHA256: data.sha256,
        incomingSHA256: pre.before['com.suntrail.threejs.diagnostic'].sha256,
        APKReused: !pre.incoming.startsWith(runRoot),
        ready: pre.ready,
    };
    write(root + '/backup-summary.json', publicBackup);
    for (const f of [
        'pilot-result',
        'reference-2d-residence',
        'reference-initial-3d-guard',
        'reference-final-3d-guard',
        'restoration',
    ])
        write(root + '/' + f + '.json', read(runRoot, f));
    write(root + '/preservation.json', {
        before,
        after: strip(snapshots()),
        nativeChecks: checks.checks,
        sourceSHA256: sha(
            fs.readFileSync(runRoot + '/restoration-checks.json')
        ),
        privateManifestsExcluded: true,
    });
    write(root + '/driver-qualification.json', q);
    fs.mkdirSync(root + '/executed-sources');
    for (const p of q.sources.filter((p) => !p.file.startsWith('../')))
        fs.copyFileSync(
            prepared + '/' + p.file,
            root + '/executed-sources/' + p.file,
            fs.constants.COPYFILE_EXCL
        );
    write(root + '/review.json', {
        at: new Date().toISOString(),
        checks: {
            expectedSingleMethodFailure: true,
            twoDResidenceAdmitted: true,
            noMeasuredWindow: true,
            noCandidateInstall: true,
            restorationVerified: true,
            qualifiedSourcesUnchanged: true,
            fiveWorkspacesPreserved: true,
            productSourcesUnchanged: true,
        },
        authorization:
            'Human explicitly authorized both verified Diagnostic APKs and this pilot after local preparation; no data clear, production/Progressive preserved and incoming APK/backed files restored',
        twoD: {
            observations: twoD.observations,
            elapsedMs: twoD.elapsedMs,
            maxObserverMs: twoD.maxObserverMs,
            cacheEntries: 65,
            activeTiles: 45,
            stableSpanMs: twoD.samples.at(-1).atMs - twoD.samples[0].atMs,
        },
        stop: {
            phase: result.failures[0].phase,
            reason: 'Residence observer budget exceeded',
            budgetMs: 5,
            exactFailedCostRecorded: false,
            subphaseAttributed: false,
            processingObservedAt3DEntry: true,
        },
        restoredAt: restored.at,
        referenceInstalled: true,
        candidateInstalled: false,
        phoneAccess: true,
        newTrace: false,
        newAPK: false,
        performanceQualified: false,
        memoryComparisonAdmitted: false,
        nativeAlignmentQualified: false,
        methodAdmission: false,
        retry: false,
        push: false,
    });
    console.log(JSON.stringify(read(root, 'review')));
}
if (process.argv[2] === 'archive') {
    assert(Object.values(read(root, 'review').checks).every((v) => v === true));
    const target = main + '/' + folder;
    assert(!fs.existsSync(target));
    fs.mkdirSync(target, { recursive: true });
    const entries = [];
    function walk(dir, rel = '') {
        for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
            const name = rel + e.name;
            if (e.isDirectory()) {
                if (e.name === 'executed-sources')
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
            entries.push({
                file,
                bytes: stored.length,
                sha256: sha(stored),
                rawSHA256: sha(raw),
            });
        }
    }
    walk(root);
    write(target + '/manifest.json', {
        files: entries,
        privateSettingsAndBackupTarsExcluded: true,
        binariesExcluded: true,
    });
    write(root + '/archive-receipt.json', {
        files: entries.length,
        bytes: entries.reduce((n, e) => n + e.bytes, 0),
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
        ...docs,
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
            'docs(terrain): record stopped A53 controls pilot and exact restoration'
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
    write(root + '/commit-receipt.json', {
        head,
        files: files.length,
        result,
        foreignWorkspacesPreserved: true,
        push: false,
    });
    write(root + '/preservation-after-commit.json', after);
    console.log(
        JSON.stringify({
            head,
            files: files.length,
            foreignWorkspacesPreserved: true,
            push: false,
        })
    );
}
