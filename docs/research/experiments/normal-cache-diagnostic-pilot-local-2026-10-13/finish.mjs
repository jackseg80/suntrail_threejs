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
const folder =
    'docs/research/experiments/normal-cache-diagnostic-pilot-local-2026-10-13';
const documents = [
    'docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md',
    'docs/research/NORMALES_CACHE_DIAGNOSTIC_PILOTE_LOCAL_2026-10-13.md',
];
const read = (dir, name) =>
    JSON.parse(fs.readFileSync(dir + '/' + name + '.json'));
const save = (file, value) =>
    fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n', {
        flag: ['/source-provenance-final.json', '/format-evidence.json'].some(
            (suffix) => file.endsWith(suffix)
        )
            ? 'w'
            : 'wx',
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
if (process.argv[2] === 'qualify') {
    assert.deepEqual(strip(snapshots()), before);
    assert.equal(
        git('diff', '--name-only', 'HEAD', '--', 'src', 'android'),
        ''
    );
    assert(!fs.existsSync(root + '/pilot/run-1'));
    assert(!fs.existsSync(root + '/qualification-native.json'));
    const reused = [];
    for (const [folder, name] of [
        ['normal-cache-capture-local-2026-10-13', 'review'],
        ['normal-compact-witness-local-2026-10-13', 'review'],
        ['normal-compact-apks-prepared-2026-10-13', 'qualification-prepared'],
    ]) {
        const base = path.resolve(root, '..', folder),
            q = read(base, name);
        assert(Object.values(q.checks).every((v) => v === true));
        for (const pin of q.sources)
            assert.equal(
                sha(fs.readFileSync(path.resolve(base, pin.file))),
                pin.sha256,
                pin.file
            );
        reused.push({
            folder,
            qualificationSHA256: sha(
                fs.readFileSync(base + '/' + name + '.json')
            ),
            sourcePins: q.sources.length,
        });
    }
    const prettier = await import('prettier'),
        esbuild = await import('esbuild'),
        config = await prettier.resolveConfig(main + '/src/main.ts');
    const files = [
        ...fs.readdirSync(root).filter((f) => f.endsWith('.mjs')),
        ...fs
            .readdirSync(root + '/pilot')
            .filter((f) => f.endsWith('.mjs'))
            .map((f) => 'pilot/' + f),
    ];
    const formats = [];
    for (const file of files) {
        const absolute = root + '/' + file,
            raw = fs.readFileSync(absolute, 'utf8'),
            formatted = await prettier.format(raw, {
                ...config,
                filepath: absolute,
            }),
            options = { format: 'esm', minify: true, target: 'es2022' };
        assert.equal(
            (await esbuild.transform(raw, options)).code,
            (await esbuild.transform(formatted, options)).code,
            file
        );
        const backup = root + '/sources-before-format/' + file;
        fs.mkdirSync(path.dirname(backup), { recursive: true });
        if (!fs.existsSync(backup))
            fs.writeFileSync(backup, raw, { flag: 'wx' });
        fs.writeFileSync(absolute, formatted);
        execFileSync(process.execPath, ['--check', absolute], {
            windowsHide: true,
        });
        formats.push({
            file,
            sha256: sha(fs.readFileSync(absolute)),
            semanticEquality: true,
        });
    }
    execFileSync(
        process.execPath,
        [
            main + '/node_modules/eslint/bin/eslint.js',
            '--config',
            main +
                '/outputs/progressive-terrain/normal-content-local-2026-10-12/eslint.config.mjs',
            ...files.map((f) => root + '/' + f),
        ],
        { windowsHide: true, encoding: 'utf8' }
    );
    const tests = fs
        .readdirSync(root + '/pilot')
        .filter((f) => f.endsWith('.test.mjs'))
        .map((f) => root + '/pilot/' + f);
    const log = execFileSync(process.execPath, ['--test', ...tests], {
        encoding: 'utf8',
        windowsHide: true,
        timeout: 30000,
    });
    fs.writeFileSync(root + '/tests-node.tap', log, { flag: 'wx' });
    assert(
        /# tests 48\b/.test(log) &&
            /# pass 48\b/.test(log) &&
            /# fail 0\b/.test(log)
    );
    const provenance = read(root, 'source-provenance');
    for (const p of provenance.files) {
        assert.equal(
            sha(fs.readFileSync(path.resolve(root, '..', p.source))),
            p.originalSHA256
        );
        p.finalSHA256 = sha(fs.readFileSync(root + '/' + p.file));
    }
    save(root + '/source-provenance-final.json', provenance);
    save(root + '/format-evidence.json', {
        files: formats,
        semanticEquality: true,
        syntax: true,
        eslint: true,
    });
    const preflight = fs.readFileSync(root + '/pilot/preflight.mjs', 'utf8');
    assert(!preflight.includes('q.candidate'));
    assert(preflight.includes('qualification-native.json'));
    const orchestration = fs.readFileSync(root + '/pilot/pilot.mjs', 'utf8');
    assert(orchestration.includes("io.install('reference')"));
    assert(
        !/io\.(prepare3D|startTrace|measure|finishTrace|matchPrepared)\(/.test(
            orchestration
        )
    );
    const admission = fs.readFileSync(root + '/pilot/run.mjs', 'utf8');
    assert(
        admission.indexOf('validateNativeQualification(native, local)') <
            admission.indexOf("fs.mkdirSync(root + '/run-1')")
    );
    assert(
        admission.indexOf('qualification-native.json') <
            admission.indexOf("await import('./native.mjs')")
    );
    const deps = [
        '../normal-cache-capture-local-2026-10-13/snapshot.mjs',
        '../normal-cache-capture-local-2026-10-13/assembly.mjs',
        '../normal-cache-capture-local-2026-10-13/review.json',
        '../normal-capture-local-2026-10-13/capture.mjs',
        '../normal-capture-local-2026-10-13/snapshot.mjs',
        '../normal-capture-local-2026-10-13/decode.mjs',
        '../normal-capture-local-2026-10-13/collector.mjs',
        '../normal-readiness-local-2026-10-12/collector.mjs',
        '../normal-readiness-local-2026-10-12/runtime.mjs',
        '../normal-residency-local-2026-10-12/residency.mjs',
        '../normal-compact-witness-local-2026-10-13/content.mjs',
        '../normal-compact-witness-local-2026-10-13/review.json',
        '../normal-compact-apks-prepared-2026-10-13/qualification-prepared.json',
        '../normal-compact-apks-prepared-2026-10-13/pilot/run-1/reference-raw-snapshot-1.json',
        '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs',
        '../../../package-lock.json',
    ];
    const sources = [...files, ...deps].map((file) => ({
        file,
        sha256: sha(fs.readFileSync(path.resolve(root, file))),
    }));
    for (const f of [
        documents[1],
        root + '/HANDOFF.md',
        root + '/PROTOCOL.md',
    ]) {
        const absolute = f.startsWith('docs/') ? main + '/' + f : f;
        fs.writeFileSync(
            absolute,
            await prettier.format(fs.readFileSync(absolute, 'utf8'), {
                ...config,
                filepath: absolute,
            })
        );
    }
    assert(!fs.existsSync(root + '/pilot/run-1'));
    assert.deepEqual(strip(snapshots()), before);
    git('diff', '--check', '--', ...documents);
    save(root + '/review.json', {
        at: new Date().toISOString(),
        checks: {
            node48: true,
            referenceOnly2D: true,
            completeCanonicalResidenceRequired: true,
            shared60sAnd5msRetained: true,
            newFailureCountsParsed: true,
            actualAdapterAndSnapshotFailureCovered: true,
            oldErrorNotUpgraded: true,
            malformedOrPartialTelemetryRejected: true,
            independentCleanupAndRestoration: true,
            restorationSixChecksRequired: true,
            noRetryOfBudgetFailure: true,
            successfulReceiptUnchanged: true,
            explicitFreshAuthorizationRequired: true,
            nativeQualificationRequiredBeforeEffects: true,
            priorDriverAndObserverSourcesVerified: true,
            formatSemanticEquality: true,
            syntax: true,
            eslint: true,
            fiveWorkspacesPreserved: true,
            productSourcesUnchanged: true,
        },
        sources,
        reused,
        scope: 'reference-only-2d-cache-counts',
        newAPK: false,
        phoneAccess: false,
        nativeExecutionReady: false,
        installationAuthorized: false,
        methodAdmission: false,
        nativeControlCostQualified: false,
        memoryComparisonAdmitted: false,
        performanceQualified: false,
        newTrace: false,
        push: false,
    });
    console.log(
        'Reference-only diagnostic prepared locally: 48 tests, no APK, no device, native launch disabled pending a verified artifact.'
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
                    [
                        'pilot',
                        'overlay-reference',
                        'overlay-candidate',
                        'sources-before-format',
                    ].includes(e.name) ||
                    rel.startsWith('overlay-') ||
                    rel.startsWith('sources-before-format/')
                )
                    walk(dir + '/' + e.name, name + '/');
                continue;
            }
            if (
                !/\.(mjs|py|ts|json|md|tap|log|txt)$/.test(name) ||
                name.includes('private')
            )
                continue;
            const raw = fs.readFileSync(dir + '/' + e.name),
                compressed =
                    /\.(json|log|tap|ts)$/.test(name) ||
                    name.startsWith('sources-before-format/'),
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
            'test(terrain): prepare bounded reference-only cache diagnostic driver'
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
