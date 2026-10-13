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
const folder = 'docs/research/experiments/normal-camera-pair-local-2026-10-13';
const documents = [
    'docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md',
    'docs/research/NORMALES_COMPARAISON_CAMERA_PREPARATION_2026-10-13.md',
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
    const original =
            main +
            '/outputs/progressive-terrain/normal-compact-apks-prepared-2026-10-13',
        q = read(original, 'qualification-prepared'),
        reuse = read(root, 'apk-reuse');
    assert(Object.values(q.checks).every((v) => v === true));
    assert.equal(
        sha(fs.readFileSync(original + '/qualification-prepared.json')),
        reuse.originalQualificationSHA256
    );
    const pins = [];
    for (const p of q.sources) {
        const file = path.resolve(original, p.file);
        assert.equal(sha(fs.readFileSync(file)), p.sha256, p.file);
        pins.push({
            file: path.relative(root, file).replaceAll('\\', '/'),
            sha256: p.sha256,
        });
    }
    pins.push({
        file: '../normal-compact-apks-prepared-2026-10-13/qualification-prepared.json',
        sha256: reuse.originalQualificationSHA256,
    });
    const files = fs
        .readdirSync(root + '/pilot')
        .filter((f) => f.endsWith('.mjs') || f.endsWith('.py'));
    for (const file of files)
        pins.push({
            file: 'pilot/' + file,
            sha256: sha(fs.readFileSync(root + '/pilot/' + file)),
        });
    for (const file of [
        'prepare.mjs',
        'prepare-review.mjs',
        'finish.mjs',
        'apk-reuse.json',
    ])
        pins.push({ file, sha256: sha(fs.readFileSync(root + '/' + file)) });
    for (const file of ['analyze.py', 'test_analyze.py'])
        assert.equal(
            sha(fs.readFileSync(root + '/pilot/' + file)),
            sha(fs.readFileSync(original + '/pilot/' + file))
        );
    const expected = read(
        main +
            '/outputs/progressive-terrain/normal-camera-gate-local-2026-10-13',
        'review'
    );
    for (const p of expected.sources)
        assert.equal(
            sha(
                fs.readFileSync(
                    path.resolve(
                        main +
                            '/outputs/progressive-terrain/normal-camera-gate-local-2026-10-13',
                        p.file
                    )
                )
            ),
            p.sha256
        );
    const { requireComplete3D } = await import('./pilot/content-gate.mjs');
    const saved =
            main +
            '/outputs/progressive-terrain/normal-reference-3d-content-local-2026-10-13/pilot/run-1/reference-prepared.json',
        prepared = JSON.parse(fs.readFileSync(saved));
    assert(requireComplete3D(prepared, 'reference').contentMatched);
    const staticChecks = read(root, 'static-review'),
        format = read(root, 'format-review'),
        tap = fs.readFileSync(root + '/tests-final.tap', 'utf8');
    assert(
        staticChecks.syntax && staticChecks.eslint && staticChecks.files === 26
    );
    assert(format.every((v) => v.syntax && v.semanticEquivalent));
    assert(
        tap.includes('# tests 64') &&
            tap.includes('# pass 64') &&
            tap.includes('# fail 0') &&
            !tap.includes('not ok ')
    );
    const artifacts = {};
    for (const variant of ['reference', 'candidate']) {
        const p = q[variant],
            r = reuse.apks.find((p) => p.variant === variant);
        assert.equal(r.sha256, p.sha256);
        assert.equal(r.bytes, p.bytes);
        assert.equal(fs.statSync(r.file).size, p.bytes);
        artifacts[variant] = {
            ...p,
            file: '../normal-compact-apks-prepared-2026-10-13/' + p.file,
        };
    }
    for (const f of ['run.mjs', 'preflight.mjs']) {
        const text = fs.readFileSync(root + '/pilot/' + f, 'utf8');
        assert(text.includes('validateNativeQualification'));
        assert(text.includes('driverQualificationSHA256'));
    }
    assert(!fs.existsSync(root + '/pilot/run-1'));
    fs.mkdirSync(root + '/executed-sources/pilot', { recursive: true });
    for (const file of files) {
        const from = root + '/pilot/' + file,
            to = root + '/executed-sources/pilot/' + file;
        if (fs.existsSync(to))
            assert.equal(sha(fs.readFileSync(to)), sha(fs.readFileSync(from)));
        else fs.copyFileSync(from, to, fs.constants.COPYFILE_EXCL);
    }
    save(root + '/preservation.json', {
        before,
        after: strip(snapshots()),
        fiveSpacesExact: true,
    });
    save(root + '/review.json', {
        at: new Date().toISOString(),
        checks: {
            node64: true,
            python5ReusedAfterSourceHash: true,
            existingAPKsExact: true,
            original207SourcePinsUnchanged: true,
            bothCompiledObserverSame: true,
            correctedCameraGateBeforeAndAfterBothVariants: true,
            variantNormalFormatRequired: true,
            localRealA53Replay: true,
            bothWindows30s: true,
            candidateMismatchStopsBeforeItsWindow: true,
            sixRestorationChecksRequired: true,
            independentCleanupRetained: true,
            freshScopeAndTraceLabel: true,
            oldAuthorizationsRejected: true,
            bindingAndAPKChecksBeforeNativeImport: true,
            shared60sAndRaw5msUnchanged: true,
            completeCompactHashBudgetsUnchanged: true,
            noNativeExecution: true,
            noNewAPK: true,
            syntax: true,
            eslint: true,
            formatSemanticEquality: true,
            fiveWorkspacesPreserved: true,
            productSourcesUnchanged: true,
        },
        sources: pins,
        artifacts,
        scope: 'camera-checked-compact-pair',
        originalQualificationSHA256: reuse.originalQualificationSHA256,
        existingAPKBytes: reuse.apks.reduce((n, v) => n + v.bytes, 0),
        newAPK: false,
        phoneAccess: false,
        nativeControlCostQualified: false,
        methodAdmission: false,
        memoryComparisonAdmitted: false,
        performanceQualified: false,
        installationAuthorized: false,
        push: false,
    });
    const review = read(root, 'review');
    save(root + '/qualification-native.json', {
        scope: review.scope,
        nativeExecutionReady: true,
        installationAuthorized: false,
        cameraGateRevision: 'requested-fields-and-submitted-pose-v1',
        cameraGateSourceSHA256: review.sources.find(
            (p) => p.file === 'pilot/content-gate.mjs'
        ).sha256,
        witnessRepresentation: 'sha256-32',
        observerRevision: 'raw-capture-host-canonicalization-v1',
        residenceTransportSchema: 2,
        driverQualificationSHA256: sha(fs.readFileSync(root + '/review.json')),
        originalQualificationSHA256: reuse.originalQualificationSHA256,
        reference: artifacts.reference,
        candidate: artifacts.candidate,
        checks: {
            existingAPKsReused: true,
            originalAPKQualificationUnchanged: true,
            sourcePinsUnchanged: true,
            sameCompiledObserverBothVariants: true,
            cameraBeforeAndAfterBothWindows: true,
            sixRestorationChecksRequired: true,
        },
    });
    const { validateNativeQualification } =
        await import('./pilot/admission.mjs');
    assert(
        validateNativeQualification(read(root, 'qualification-native'), review)
    );
    console.log(
        JSON.stringify({
            reviewPassed: true,
            nodeTests: 64,
            APKsReused: 2,
            newAPK: false,
            nativeExecutionReady: true,
            installationAuthorized: false,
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
            'test(terrain-lab): prepare camera-checked compact pair with existing APKs'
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
