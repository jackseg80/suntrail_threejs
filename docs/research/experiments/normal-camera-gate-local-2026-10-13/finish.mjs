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
const folder = 'docs/research/experiments/normal-camera-gate-local-2026-10-13';
const documents = [
    'docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md',
    'docs/research/NORMALES_CONTROLE_CAMERA_CORRECTION_LOCALE_2026-10-13.md',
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
const before = read(root, 'preservation-before');
if (process.argv[2] === 'review') {
    assert.deepEqual(strip(snapshots()), before);
    assert.equal(
        git('diff', '--name-only', 'HEAD', '--', 'src', 'android'),
        ''
    );
    const driver =
            main +
            '/outputs/progressive-terrain/normal-reference-3d-content-local-2026-10-13',
        q = read(driver, 'review'),
        sourcePins = [];
    for (const p of q.sources)
        assert.equal(
            sha(fs.readFileSync(path.resolve(driver, p.file))),
            p.sha256,
            p.file
        );
    const changed = [
        'content-gate.mjs',
        'content-fixture.mjs',
        'camera-gate.test.mjs',
    ];
    for (const file of fs
        .readdirSync(root + '/pilot')
        .filter((f) => f.endsWith('.mjs'))) {
        const now = fs.readFileSync(root + '/pilot/' + file),
            old = driver + '/pilot/' + file;
        const original = fs.existsSync(old) ? sha(fs.readFileSync(old)) : null;
        if (!changed.includes(file)) assert.equal(sha(now), original, file);
        sourcePins.push({
            file: 'pilot/' + file,
            sha256: sha(now),
            originalSHA256: original,
            changed: changed.includes(file),
        });
    }
    const staticChecks = read(root, 'static-review'),
        format = read(root, 'format-review');
    assert(staticChecks.syntax && staticChecks.eslint);
    assert.equal(format.length, 3);
    assert(format.every((f) => f.semanticEquivalent));
    const tap = fs.readFileSync(root + '/tests-final.tap', 'utf8');
    assert(
        tap.includes('# tests 62') &&
            tap.includes('# pass 62') &&
            tap.includes('# fail 0') &&
            !tap.includes('not ok ')
    );
    const saved = driver + '/pilot/run-1/reference-prepared.json',
        raw = fs.readFileSync(saved),
        value = JSON.parse(raw),
        result = read(driver + '/pilot/run-1', 'pilot-result');
    const { requireComplete3D: oldGate } =
            await import('../normal-reference-3d-content-local-2026-10-13/pilot/content-gate.mjs'),
        { requireComplete3D: newGate } =
            await import('./pilot/content-gate.mjs');
    assert.throws(() => oldGate(value), /deep-equal/);
    const replay = newGate(value);
    assert(
        replay.contentMatched &&
            replay.residenceMatched &&
            replay.coverageAdmitted
    );
    assert.equal(replay.methodAdmission, false);
    assert.equal(replay.memoryComparisonAdmitted, false);
    assert.equal(replay.performanceQualified, false);
    assert.equal(sha(fs.readFileSync(saved)), sha(raw));
    assert(!result.completed && !result.contentFingerprintAdmitted);
    assert(!fs.existsSync(root + '/qualification-native.json'));
    assert(!fs.existsSync(root + '/pilot/run-1'));
    const originalArchive =
            main +
            '/docs/research/experiments/normal-reference-3d-content-a53-2026-10-13',
        manifest = read(originalArchive, 'manifest');
    for (const f of manifest.files)
        assert.equal(
            sha(fs.readFileSync(originalArchive + '/' + f.file)),
            f.sha256
        );
    save(root + '/source-provenance.json', {
        files: sourcePins,
        inheritedQualifiedSourcesUnchanged: true,
        originalDriverSHA256: sha(fs.readFileSync(driver + '/review.json')),
        nativeSavedPreparationSHA256: sha(raw),
        originalResultSHA256: sha(
            fs.readFileSync(driver + '/pilot/run-1/pilot-result.json')
        ),
        originalArchiveSHA256: sha(
            fs.readFileSync(originalArchive + '/manifest.json')
        ),
    });
    fs.mkdirSync(root + '/executed-sources');
    for (const name of changed) {
        fs.mkdirSync(root + '/executed-sources/pilot', { recursive: true });
        fs.copyFileSync(
            root + '/pilot/' + name,
            root + '/executed-sources/pilot/' + name,
            fs.constants.COPYFILE_EXCL
        );
    }
    save(root + '/preservation.json', {
        before,
        after: strip(snapshots()),
        fiveSpacesExact: true,
    });
    save(root + '/review.json', {
        at: new Date().toISOString(),
        checks: {
            node62: true,
            actualA53DataReplay: true,
            realThreeCameraFixture: true,
            requestedPositionTargetAndOriginExact: true,
            allObservedMatricesAndQuaternionMatchSubmission: true,
            nonfiniteWrongSizeMissingFieldsRejected: true,
            signedZeroOnlyNormalization: true,
            originalFailureAndResultUnchanged: true,
            oldSourcesAndNativeArchiveUnchanged: true,
            syntax: true,
            eslint: true,
            formatSemanticEquality: true,
            noNativeExecution: true,
            noNewAPK: true,
            noNativeQualificationBinding: true,
            fiveWorkspacesPreserved: true,
            productSourcesUnchanged: true,
        },
        sources: sourcePins,
        localReplay: replay,
        originalNativeCompleted: false,
        nativeExecutionReady: false,
        installationAuthorized: false,
        phoneAccess: false,
        performanceQualified: false,
        memoryComparisonAdmitted: false,
        methodAdmission: false,
        thresholdChanges: false,
        retry: false,
        push: false,
    });
    console.log(
        JSON.stringify({
            reviewPassed: true,
            nodeTests: 62,
            localReplay: replay,
            nativeCompleted: false,
            phoneAccess: false,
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
                    e.name === 'sources-before-format' ||
                    rel.startsWith('executed-sources/') ||
                    rel.startsWith('sources-before-format/')
                )
                    walk(dir + '/' + e.name, name + '/');
                continue;
            }
            if (
                !/\.(mjs|py|json|md|tap|log)$/.test(name) ||
                name.includes('private')
            )
                continue;
            const raw = fs.readFileSync(dir + '/' + e.name),
                compressed =
                    name.endsWith('.json') ||
                    name.endsWith('.tap') ||
                    name.endsWith('.log'),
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
            'fix(terrain-lab): compare requested and submitted camera fields correctly'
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
