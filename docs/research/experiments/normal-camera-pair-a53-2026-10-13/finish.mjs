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
        '../normal-cache-reference-apk-prepared-2026-10-13'
    ),
    native =
        main +
        '/outputs/progressive-terrain/normal-camera-pair-local-2026-10-13/pilot/run-1';
const folder = 'docs/research/experiments/normal-camera-pair-a53-2026-10-13';
const documents = [
    'docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md',
    'docs/research/NORMALES_COMPARAISON_CAMERA_PILOTE_A53_2026-10-13.md',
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
const before = read(
    main + '/outputs/progressive-terrain/normal-camera-pair-local-2026-10-13',
    'preservation-after-commit'
);
if (process.argv[2] === 'review') {
    assert.deepEqual(strip(snapshots()), before);
    assert.equal(
        git('diff', '--name-only', 'HEAD', '--', 'src', 'android'),
        ''
    );
    const driver =
            main +
            '/outputs/progressive-terrain/normal-camera-pair-local-2026-10-13',
        q = read(driver, 'review'),
        binding = read(driver, 'qualification-native');
    assert(Object.values(q.checks).every((v) => v === true));
    for (const p of q.sources)
        assert.equal(
            sha(fs.readFileSync(path.resolve(driver, p.file))),
            p.sha256,
            p.file
        );
    assert.equal(
        binding.driverQualificationSHA256,
        sha(fs.readFileSync(driver + '/review.json'))
    );
    const { validateNativeQualification } =
        await import('../normal-camera-pair-local-2026-10-13/pilot/admission.mjs');
    assert(validateNativeQualification(binding, q));
    const result = read(native, 'pilot-result'),
        restored = read(native, 'restoration'),
        checks = read(native, 'restoration-checks');
    assert(
        !result.completed && result.backupsReady && result.results.length === 0
    );
    assert.equal(result.scope, 'camera-checked-compact-pair');
    assert.equal(result.failures.length, 1);
    assert.equal(result.failures[0].phase, 'reference:2d-residence');
    assert(
        restored.completed &&
            restored.failures.length === 0 &&
            Object.values(checks.checks).every((v) => v === true)
    );
    assert.deepEqual(result.restoration, restored);
    const names = fs.readdirSync(native);
    assert(
        !names.some(
            (f) =>
                f.startsWith('candidate-') ||
                f.endsWith('.pftrace') ||
                f.endsWith('-window.json') ||
                f.includes('3d') ||
                f.includes('fingerprint')
        )
    );
    const failed = read(native, 'reference-raw-snapshot-1'),
        capture = read(native, 'reference-settle-failure-2d');
    assert.equal(failed.raw, null);
    assert.equal(failed.decoded, false);
    assert.equal(failed.transportBytes, null);
    assert.equal(capture.fullObservations, 0);
    assert.equal(capture.samples.length, 0);
    assert.equal(capture.captures.length, 0);
    assert(capture.elapsedMs < 60000);
    assert.equal(capture.maxFullMs, 0);
    const { parseFailureTelemetry } =
        await import('../normal-cache-diagnostic-pilot-local-2026-10-13/pilot/failure-telemetry.mjs');
    const stop = parseFailureTelemetry(failed.failure);
    assert.equal(stop.kind, 'legacy-budget');
    assert.equal(stop.complete, false);
    assert.equal(stop.details.code, 'RESIDENCE_BUDGET');
    assert.equal(stop.details.budgetMs, 5);
    assert(stop.details.elapsedMs > 5);
    assert.equal(stop.details.phase, 'total');
    assert.equal(
        parseFailureTelemetry(result.failures[0].error).details.elapsedMs,
        stop.details.elapsedMs
    );
    assert.equal(
        parseFailureTelemetry(capture.reason).details.elapsedMs,
        stop.details.elapsedMs
    );
    const summary = {
        stop,
        readyObservations: capture.readyObservations,
        maxReadyMs: capture.maxReadyMs,
        fullObservations: 0,
        admittedComplete2D: false,
        elapsedMs: capture.elapsedMs,
        lastReadyActive: capture.readySamples.map((s) => s.activeCount),
        cacheEntryCount: null,
        candidateInstalled: false,
        threeDReached: false,
        traceStarted: false,
        windows: 0,
        cameraGateReached: false,
    };
    for (const name of [
        'reference-raw-snapshot-1.json',
        'reference-settle-failure-2d.json',
        'pilot-result.json',
        'restoration.json',
    ])
        fs.copyFileSync(
            native + '/' + name,
            root + '/' + name,
            fs.constants.COPYFILE_EXCL
        );
    const pre = read(native, 'preflight'),
        data = read(native, 'data-backup');
    save(root + '/backup-summary.json', {
        settingsBytes: pre.settingsTarBytes,
        settingsSHA256: pre.settingsTarSha256,
        dataBytes: data.bytes,
        dataSHA256: data.sha256,
        incomingSHA256: pre.before['com.suntrail.threejs.diagnostic'].sha256,
        APKReused: !pre.incoming.startsWith(native),
        ready: pre.ready,
        privateManifestsExcluded: true,
    });
    save(root + '/preservation.json', {
        before,
        after: strip(snapshots()),
        nativeChecks: checks.checks,
        sourceSHA256: sha(fs.readFileSync(native + '/restoration-checks.json')),
        privateManifestsExcluded: true,
    });
    save(root + '/driver-qualification.json', q);
    save(root + '/native-binding.json', binding);
    fs.mkdirSync(root + '/executed-sources/pilot', { recursive: true });
    for (const p of q.sources.filter((p) => p.file.startsWith('pilot/'))) {
        const target = root + '/executed-sources/' + p.file;
        fs.copyFileSync(
            driver + '/' + p.file,
            target,
            fs.constants.COPYFILE_EXCL
        );
    }
    save(root + '/review.json', {
        at: new Date().toISOString(),
        checks: {
            authorizedFreshPair: true,
            qualifiedSourcesUnchanged: true,
            firstBudgetFailureReparsed: true,
            zeroAdmittedCompleteCaptures: true,
            noCandidate3DTraceOrWindow: true,
            cameraControlNotReached: true,
            sixRestorationChecks: true,
            fiveWorkspacesPreserved: true,
            productSourcesUnchanged: true,
        },
        authorization:
            'Human explicitly authorized the two existing Diagnostic APKs and the camera-checked pair pilot, with stop and restoration',
        completed: false,
        summary,
        failures: result.failures,
        restoredAt: restored.at,
        newAPK: false,
        methodAdmission: false,
        memoryComparisonAdmitted: false,
        performanceQualified: false,
        nativeControlCostQualified: false,
        phoneAccess: true,
        retry: false,
        push: false,
    });
    console.log(
        JSON.stringify({
            reviewPassed: true,
            completed: false,
            summary,
            restoredAt: restored.at,
            restored: true,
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
            'docs(terrain): close A53 camera pair pilot after first capture budget stop'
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
