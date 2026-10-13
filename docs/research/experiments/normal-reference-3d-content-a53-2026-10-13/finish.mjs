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
        '/outputs/progressive-terrain/normal-reference-3d-content-local-2026-10-13/pilot/run-1';
const folder =
    'docs/research/experiments/normal-reference-3d-content-a53-2026-10-13';
const documents = [
    'docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md',
    'docs/research/NORMALES_REFERENCE_3D_CONTENU_A53_2026-10-13.md',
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
    main +
        '/outputs/progressive-terrain/normal-reference-3d-content-local-2026-10-13',
    'preservation-before-native'
);
if (process.argv[2] === 'review') {
    assert.deepEqual(strip(snapshots()), before);
    assert.equal(
        git('diff', '--name-only', 'HEAD', '--', 'src', 'android'),
        ''
    );
    const driver =
            main +
            '/outputs/progressive-terrain/normal-reference-3d-content-local-2026-10-13',
        local = read(driver, 'review'),
        q = read(prepared, 'qualification-prepared'),
        binding = read(driver, 'qualification-native');
    for (const [dir, proof] of [
        [driver, local],
        [prepared, q],
    ]) {
        assert(Object.values(proof.checks).every((v) => v === true));
        for (const p of proof.sources)
            assert.equal(
                sha(fs.readFileSync(path.resolve(dir, p.file))),
                p.sha256,
                p.file
            );
    }
    assert.equal(
        binding.driverQualificationSHA256,
        sha(fs.readFileSync(driver + '/review.json'))
    );
    assert.equal(binding.reference.sha256, q.reference.sha256);
    const result = read(native, 'pilot-result'),
        restored = read(native, 'restoration'),
        checks = read(native, 'restoration-checks');
    assert(
        result.backupsReady &&
            result.threeDStarted &&
            !result.completed &&
            !result.contentFingerprintAdmitted
    );
    assert.equal(result.scope, 'reference-only-3d-compact-content');
    assert.equal(result.failures.length, 1);
    assert.equal(result.failures[0].phase, 'reference:3d-content');
    assert(result.failures[0].error.includes('content-gate.mjs:78:12'));
    assert(!Object.hasOwn(result, 'prepared'));
    for (const f of [
        'candidateInstalled',
        'newTrace',
        'performanceQualified',
        'nativeControlCostQualified',
        'methodAdmission',
        'memoryComparisonAdmitted',
        'dataClear',
    ])
        assert.equal(result[f], false);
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
                f.endsWith('-window.json')
        )
    );
    const publicNames = names.filter(
        (f) =>
            f.startsWith('reference-') &&
            f.endsWith('.json') &&
            !f.includes('private')
    );
    const { decodeSnapshot, decodeFingerprint } =
        await import('../normal-capture-local-2026-10-13/decode.mjs');
    const { requireCompleteResidence } =
        await import('../normal-reference-3d-content-local-2026-10-13/pilot/residence.mjs');
    const { requireComplete3D } =
        await import('../normal-reference-3d-content-local-2026-10-13/pilot/content-gate.mjs');
    const { admitResidencePair } =
        await import('../normal-residency-local-2026-10-12/residency.mjs');
    const { admitContentPair } =
        await import('../normal-compact-witness-local-2026-10-13/content.mjs');
    const receipts = publicNames
        .filter((f) => f.startsWith('reference-raw-'))
        .map((f) => read(native, f.slice(0, -5)));
    assert.equal(receipts.length, 10);
    for (const r of receipts) {
        assert(!r.failure);
        assert.equal(
            r.transportBytes,
            Buffer.byteLength(JSON.stringify(r.raw))
        );
        assert(r.transportBytes <= 4 * 1024 * 1024);
        assert.equal(r.nativeSerializationCostQualified, false);
    }
    const two = read(native, 'reference-2d-residence'),
        three = read(native, 'reference-3d-residence'),
        p = read(native, 'reference-prepared');
    assert.deepEqual(result.result, two);
    assert.deepEqual(p.settle, three);
    for (const [v, mode] of [
        [two, true],
        [three, false],
    ]) {
        assert(requireCompleteResidence(v, mode).residenceMatched);
        for (const c of v.captures) {
            assert(
                receipts.some(
                    (r) => JSON.stringify(r.raw) === JSON.stringify(c.raw)
                )
            );
            const decoded = decodeSnapshot(c.raw);
            assert.equal(decoded.profile.mode2D, mode);
            assert(decoded.observerMs <= 5);
        }
    }
    const fp = receipts.find((r) => r.kind === 'fingerprint');
    assert(fp);
    assert.deepEqual(decodeFingerprint(fp.raw), p.fingerprint);
    assert(admitResidencePair(three.samples, p.samples).residenceMatched);
    assert(
        admitContentPair(p.fingerprint, p.fingerprint, p.samples, p.samples)
            .contentMatched
    );
    assert.deepEqual(
        p.coverage,
        read(native, 'reference-coverage-before-content')
    );
    assert.throws(() => requireComplete3D(p), /deep-equal/);
    assert.deepEqual(p.scene.pose.position, p.pose.position);
    assert.deepEqual(p.scene.pose.target, p.pose.target);
    assert.deepEqual(p.scene.origin, p.pose.origin);
    assert.deepEqual(p.scene.pose, p.scene.observation.lastSubmitted);
    const summary = {
        twoD: {
            captureMs: two.samples.map((v) => v.observerMs),
            cache: two.samples[0].cache.entries.length,
            active: two.samples[0].active.length,
            elapsedMs: two.elapsedMs,
        },
        threeD: {
            captureMs: three.samples.map((v) => v.observerMs),
            cache: three.samples[0].cache.entries.length,
            active: three.samples[0].active.length,
            elapsedMs: three.elapsedMs,
        },
        coverage: p.coverage,
        fingerprint: Object.fromEntries(
            Object.entries(p.fingerprint).filter(
                ([k, v]) => typeof v !== 'object'
            )
        ),
        camera: {
            requestedFields: Object.keys(p.pose),
            observedFields: Object.keys(p.scene.pose),
            positionTargetOriginExact: true,
            submittedPoseExact: true,
        },
        originalGateRejected: true,
    };
    for (const name of [
        ...publicNames,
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
    save(root + '/driver-qualification.json', local);
    save(root + '/apk-qualification.json', q);
    save(root + '/native-binding.json', binding);
    fs.mkdirSync(root + '/executed-sources');
    for (const pin of local.sources.filter((p) => !p.file.startsWith('../'))) {
        const target = root + '/executed-sources/' + pin.file;
        fs.mkdirSync(path.dirname(target), { recursive: true });
        fs.copyFileSync(
            driver + '/' + pin.file,
            target,
            fs.constants.COPYFILE_EXCL
        );
    }
    save(root + '/review.json', {
        at: new Date().toISOString(),
        checks: {
            authorizedReferenceOnly: true,
            sourcePinsUnchanged: true,
            rawSnapshotsAndFingerprintRechecked: true,
            originalGateFailureReproduced: true,
            noCandidateTraceWindow: true,
            sixRestorationChecks: true,
            fiveWorkspacesPreserved: true,
            productSourcesUnchanged: true,
        },
        authorization:
            'Human explicitly authorized reference 2D to 3D and compact content, with restoration; no retry',
        completed: false,
        summary,
        failures: result.failures,
        restoredAt: restored.at,
        phoneAccess: true,
        newAPK: false,
        performanceQualified: false,
        methodAdmission: false,
        memoryComparisonAdmitted: false,
        retry: false,
        push: false,
    });
    console.log(
        JSON.stringify({
            reviewPassed: true,
            completed: false,
            summary,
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
            'docs(terrain): record A53 reference 3D content and camera gate failure'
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
