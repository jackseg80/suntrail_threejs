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
        '../normal-compact-apks-prepared-2026-10-13'
    ),
    native = prepared + '/pilot/run-1';
const folder = 'docs/research/experiments/normal-compact-a53-2026-10-13';
const documents = [
    'docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md',
    'docs/research/NORMALES_TEMOINS_COMPACTS_PILOTE_A53_2026-10-13.md',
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
    assert.deepEqual(strip(snapshots()), before);
    assert.equal(
        git('diff', '--name-only', 'HEAD', '--', 'src', 'android'),
        ''
    );
    const q = read(prepared, 'qualification-prepared'),
        result = read(native, 'pilot-result'),
        restored = read(native, 'restoration'),
        checks = read(native, 'restoration-checks');
    assert(Object.values(q.checks).every((v) => v === true));
    for (const p of q.sources)
        assert.equal(
            sha(fs.readFileSync(path.resolve(prepared, p.file))),
            p.sha256,
            p.file
        );
    assert(
        restored.completed &&
            restored.failures.length === 0 &&
            Object.values(checks.checks).every((v) => v === true)
    );
    assert.deepEqual(result.restoration, restored);
    assert.equal(result.completed, false);
    assert.equal(result.results.length, 0);
    assert.equal(result.failures.length, 1);
    assert.equal(result.failures[0].phase, 'reference:2d-residence');
    const failed = read(native, 'reference-raw-snapshot-1'),
        settleFailure = read(native, 'reference-settle-failure-2d');
    const matched = failed.failure.match(/RESIDENCE_BUDGET (\{[^\n]+\})/);
    assert(matched);
    const cost = JSON.parse(matched[1]);
    assert.equal(cost.code, 'RESIDENCE_BUDGET');
    assert.equal(cost.budgetMs, 5);
    assert(cost.elapsedMs > 5 && cost.phases.cache > 5);
    assert.equal(failed.raw, null);
    assert.equal(failed.decoded, false);
    assert.equal(failed.transportBytes, null);
    assert.equal(settleFailure.fullObservations, 0);
    assert.equal(settleFailure.samples.length, 0);
    assert.equal(settleFailure.captures.length, 0);
    assert.equal(settleFailure.readyObservations, 18);
    assert(settleFailure.elapsedMs < 60000);
    assert(
        !fs
            .readdirSync(native)
            .some(
                (f) =>
                    f.startsWith('candidate-') ||
                    f.endsWith('.pftrace') ||
                    f.endsWith('-window.json') ||
                    f.endsWith('-prepared.json') ||
                    f.endsWith('-3d-residence.json') ||
                    f.includes('fingerprint')
            )
    );
    save(root + '/stop-summary.json', {
        phase: result.failures[0].phase,
        cost,
        readyObservations: settleFailure.readyObservations,
        maxReadyMs: settleFailure.maxReadyMs,
        elapsedMs: settleFailure.elapsedMs,
        fullObservations: 0,
        completeResidenceAdmitted: false,
        compactFingerprintReached: false,
        candidateInstalled: false,
        rawFailureRecorded: true,
        partialCaptureAdmitted: false,
    });
    const p = read(native, 'preflight'),
        data = read(native, 'data-backup');
    save(root + '/backup-summary.json', {
        settingsBytes: p.settingsTarBytes,
        settingsSHA256: p.settingsTarSha256,
        dataBytes: data.bytes,
        dataSHA256: data.sha256,
        incomingSHA256: p.before['com.suntrail.threejs.diagnostic'].sha256,
        APKReused: !p.incoming.startsWith(native),
        ready: p.ready,
        privateManifestsExcluded: true,
    });
    const names = fs
        .readdirSync(native)
        .filter(
            (f) =>
                /^(reference|candidate)-.*\.json$/.test(f) &&
                !f.includes('private')
        );
    for (const name of [...names, 'pilot-result.json', 'restoration.json'])
        fs.copyFileSync(
            native + '/' + name,
            root + '/' + name,
            fs.constants.COPYFILE_EXCL
        );
    save(root + '/preservation.json', {
        before,
        after: strip(snapshots()),
        nativeChecks: checks.checks,
        sourceSHA256: sha(fs.readFileSync(native + '/restoration-checks.json')),
        privateManifestsExcluded: true,
    });
    save(root + '/driver-qualification.json', q);
    fs.mkdirSync(root + '/executed-sources');
    for (const p of q.sources.filter((p) => !p.file.startsWith('../'))) {
        const dest = root + '/executed-sources/' + p.file;
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        fs.copyFileSync(
            prepared + '/' + p.file,
            dest,
            fs.constants.COPYFILE_EXCL
        );
    }
    const modes = [];
    const { decodeSnapshot, decodeFingerprint } =
        await import('../normal-capture-local-2026-10-13/decode.mjs');
    const { admitResidencePair } =
        await import('../normal-residency-local-2026-10-12/residency.mjs');
    const { admitContentPair } =
        await import('../normal-compact-witness-local-2026-10-13/content.mjs');
    const { validateReadiness } =
        await import('../normal-readiness-local-2026-10-12/runtime.mjs');
    assert(settleFailure.readySamples.every((s) => validateReadiness(s, true)));
    for (const name of names.filter((f) =>
        /^.*-[23]d-residence\.json$/.test(f)
    )) {
        const r = JSON.parse(fs.readFileSync(native + '/' + name)),
            mode2D = name.includes('-2d-');
        assert.equal(r.fullObservations, 3);
        assert.equal(r.samples.length, 3);
        assert.equal(r.captures.length, 3);
        assert(r.readySamples.every((s) => validateReadiness(s, mode2D)));
        assert(admitResidencePair(r.samples, r.samples).residenceMatched);
        assert(
            r.samples.every(
                (s) => s.observerMs <= 5 && s.profile.mode2D === mode2D
            )
        );
        assert(r.elapsedMs < 60000);
        const variant = name.split('-')[0],
            bruts = names
                .filter((f) => f.startsWith(variant + '-raw-snapshot-'))
                .map((f) => ({
                    file: f,
                    value: JSON.parse(fs.readFileSync(native + '/' + f)),
                }));
        for (const sample of r.samples)
            assert(
                bruts.some(
                    (b) =>
                        JSON.stringify(decodeSnapshot(b.value.raw)) ===
                        JSON.stringify(sample)
                )
            );
        modes.push({
            file: name,
            cache: r.samples[0].cache.entries.length,
            active: r.samples[0].active.length,
            captureMs: r.samples.map((s) => s.observerMs),
            hostCanonicalizationMs: r.captures.map(
                (c) => c.canonicalizationHostMs
            ),
            elapsedMs: r.elapsedMs,
            maxReadyMs: r.maxReadyMs,
        });
    }
    const fingerprints = [];
    for (const name of names.filter((f) =>
        /-raw-fingerprint-\d+\.json$/.test(f)
    )) {
        const r = JSON.parse(fs.readFileSync(native + '/' + name));
        if (!r.raw) {
            assert(r.failure);
            fingerprints.push({ file: name, failure: r.failure });
            continue;
        }
        const value = decodeFingerprint(r.raw),
            variant = name.split('-')[0];
        const mode = JSON.parse(
            fs.readFileSync(native + '/' + variant + '-3d-residence.json')
        );
        const admission = admitContentPair(
            value,
            value,
            mode.samples,
            mode.samples
        );
        assert(admission.contentMatched);
        fingerprints.push({
            file: name,
            entries: value.entries.length,
            resources: value.resources,
            totalBytes: value.totalBytes,
            durationMs: value.durationMs,
            mutableWitnessRepresentation: value.mutableWitnessRepresentation,
            mutableWitnessBytes: value.mutableWitnessBytes,
            mutableVerificationBytes: value.mutableVerificationBytes,
            mutableVerificationMs: value.mutableVerificationMs,
            mutableSyncHashMs: value.mutableSyncHashMs,
            admission,
        });
    }
    save(root + '/review.json', {
        at: new Date().toISOString(),
        checks: {
            qualifiedSourcesUnchanged: true,
            restorationVerified: true,
            singleFirstCaptureBudgetStop: true,
            partialCaptureNotAdmitted: true,
            coarseReadinessOnly: true,
            noCandidateInstall: true,
            noMeasuredWindow: true,
            noFingerprintReached: true,
            fiveWorkspacesPreserved: true,
            productSourcesUnchanged: true,
        },
        authorization:
            'Human explicitly authorized these exact APKs and this single pilot; incoming APK and backed files restored without data clear',
        completed: result.completed,
        failures: result.failures,
        cost,
        modes,
        fingerprints,
        restoredAt: restored.at,
        phoneAccess: true,
        newTrace: false,
        newAPK: false,
        methodAdmission: false,
        memoryComparisonAdmitted: false,
        performanceQualified: false,
        retry: false,
        push: false,
    });
    console.log(
        JSON.stringify({
            reviewPassed: true,
            completed: result.completed,
            modes,
            fingerprints,
            restored: restored.completed,
        })
    );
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
            'docs(terrain): record A53 compact witness pilot and restoration'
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
