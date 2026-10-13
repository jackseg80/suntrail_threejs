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
    'docs/research/experiments/normal-reference-3d-content-local-2026-10-13';
const documents = [
    'docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md',
    'docs/research/NORMALES_REFERENCE_3D_CONTENU_PREPARATION_2026-10-13.md',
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
        ['normal-cache-diagnostic-pilot-local-2026-10-13', 'review'],
        ['normal-cache-capture-local-2026-10-13', 'review'],
        ['normal-compact-witness-local-2026-10-13', 'review'],
        [
            'normal-cache-reference-apk-prepared-2026-10-13',
            'qualification-prepared',
        ],
    ]) {
        const directory = path.resolve(root, '..', folder),
            q = read(directory, name);
        assert(Object.values(q.checks).every((v) => v === true));
        for (const p of q.sources)
            assert.equal(
                sha(fs.readFileSync(path.resolve(directory, p.file))),
                p.sha256,
                p.file
            );
        reused.push({
            folder,
            qualificationSHA256: sha(
                fs.readFileSync(directory + '/' + name + '.json')
            ),
            sources: q.sources.length,
        });
    }
    const apkRoot = path.resolve(
            root,
            '../normal-cache-reference-apk-prepared-2026-10-13'
        ),
        apkQ = read(apkRoot, 'qualification-prepared'),
        reference = apkQ.reference;
    const digest = crypto.createHash('sha256');
    for await (const b of fs.createReadStream(apkRoot + '/' + reference.file))
        digest.update(b);
    assert.equal(digest.digest('hex'), reference.sha256);
    assert.equal(
        reference.sha256,
        '76086d202439ee87bb2994364434050b340e75830135cb7c06391ef59d02311e'
    );
    assert(
        reference.alignment16KB &&
            reference.nativePayloadsIdenticalToDonor === 546 &&
            reference.webFilesVerified === 68
    );
    const web = read(apkRoot, 'reference/web-manifest');
    for (const f of web)
        assert.equal(
            sha(fs.readFileSync(apkRoot + '/reference/dist/' + f.file)),
            f.sha256,
            f.file
        );
    const js = web
        .filter((f) => f.file.endsWith('.js'))
        .map((f) =>
            fs.readFileSync(apkRoot + '/reference/dist/' + f.file, 'utf8')
        )
        .join('\n');
    for (const marker of [
        'sha256-32',
        'mutableVerificationBytes',
        'mutableSyncHashMs',
        'image-bitmap',
        'html-canvas',
        'offscreen-canvas',
        'Resident canvas pixels changed during content preparation',
        'Content cumulative byte bound exceeded during mutable verification',
        'cacheEntryCount',
    ])
        assert(js.includes(marker), marker);
    const prettier = await import('prettier'),
        esbuild = await import('esbuild'),
        config = await prettier.resolveConfig(main + '/src/main.ts');
    const files = [
            ...fs.readdirSync(root).filter((f) => f.endsWith('.mjs')),
            ...fs
                .readdirSync(root + '/pilot')
                .filter((f) => f.endsWith('.mjs'))
                .map((f) => 'pilot/' + f),
        ],
        formats = [];
    for (const file of files) {
        const raw = fs.readFileSync(root + '/' + file, 'utf8'),
            formatted = await prettier.format(raw, {
                ...config,
                filepath: root + '/' + file,
            }),
            options = { format: 'esm', minify: true, target: 'es2022' };
        assert.equal(
            (await esbuild.transform(raw, options)).code,
            (await esbuild.transform(formatted, options)).code,
            file
        );
        const target = root + '/sources-before-format/' + file;
        fs.mkdirSync(path.dirname(target), { recursive: true });
        if (!fs.existsSync(target))
            fs.writeFileSync(target, raw, { flag: 'wx' });
        fs.writeFileSync(root + '/' + file, formatted);
        execFileSync(process.execPath, ['--check', root + '/' + file], {
            windowsHide: true,
        });
        formats.push({
            file,
            semanticEquality: true,
            sha256: sha(fs.readFileSync(root + '/' + file)),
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
        { encoding: 'utf8', windowsHide: true }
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
        /# tests 52\b/.test(log) &&
            /# pass 52\b/.test(log) &&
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
        formats,
        syntax: true,
        eslint: true,
    });
    const nativeRaw = fs.readFileSync(root + '/pilot/native.mjs', 'utf8'),
        oldNative = fs.readFileSync(
            main +
                '/outputs/progressive-terrain/normal-cache-diagnostic-pilot-local-2026-10-13/pilot/native.mjs',
            'utf8'
        );
    assert.equal(nativeRaw, oldNative, 'Native adapter remains byte exact');
    const pilot = fs.readFileSync(root + '/pilot/pilot.mjs', 'utf8');
    assert(
        pilot.includes("io.install('reference')") &&
            pilot.includes("io.prepare3D('reference')")
    );
    assert(!/io\.(startTrace|measure|finishTrace|matchPrepared)\(/.test(pilot));
    const run = fs.readFileSync(root + '/pilot/run.mjs', 'utf8');
    assert(
        run.indexOf('validateNativeQualification(native, local)') <
            run.indexOf("fs.mkdirSync(root + '/run-1')")
    );
    const deps = [
        '../normal-cache-capture-local-2026-10-13/snapshot.mjs',
        '../normal-cache-capture-local-2026-10-13/review.json',
        '../normal-cache-diagnostic-pilot-local-2026-10-13/review.json',
        '../normal-capture-local-2026-10-13/capture.mjs',
        '../normal-capture-local-2026-10-13/decode.mjs',
        '../normal-capture-local-2026-10-13/collector.mjs',
        '../normal-readiness-local-2026-10-12/collector.mjs',
        '../normal-residency-local-2026-10-12/residency.mjs',
        '../normal-compact-witness-local-2026-10-13/content.mjs',
        '../normal-compact-witness-local-2026-10-13/reader.mjs',
        '../normal-compact-witness-local-2026-10-13/sync-sha.mjs',
        '../normal-compact-witness-local-2026-10-13/review.json',
        '../normal-measurement-local-2026-10-12/enter-3d.mjs',
        '../normal-measurement-local-2026-10-12/fixed-view-submission.mjs',
        '../normal-measurement-local-2026-10-12/coverage.mjs',
        '../normal-cache-reference-apk-prepared-2026-10-13/qualification-prepared.json',
        '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs',
        '../../../package-lock.json',
    ];
    const pins = [...files, ...deps].map((file) => ({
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
    assert.deepEqual(strip(snapshots()), before);
    assert(!fs.existsSync(root + '/pilot/run-1'));
    git('diff', '--check', '--', ...documents);
    save(root + '/review.json', {
        at: new Date().toISOString(),
        checks: {
            node52: true,
            oneReferenceOnly: true,
            full2DThen3DContent: true,
            coverageAndFixedPoseRequired: true,
            compactWholeContentRequired: true,
            compactCountersAndBudgetsRequired: true,
            shared60sAnd5msRetained: true,
            early3DEvidencePreserved: true,
            independentCleanupAndSixRestoreChecks: true,
            noPerformanceWindowOrTrace: true,
            oldScopesRejected: true,
            existingAPKHashAndWebExact: true,
            compiledCompactContractVerified: true,
            oldNativeAdapterByteExact: true,
            qualifiedDependenciesUnchanged: true,
            formatSemanticEquality: true,
            syntax: true,
            eslint: true,
            fiveWorkspacesPreserved: true,
            productSourcesUnchanged: true,
        },
        sources: pins,
        reused,
        scope: 'reference-only-3d-compact-content',
        referenceAPK: reference,
        phoneAccess: false,
        newAPK: false,
        nativeExecutionReady: true,
        installationAuthorized: false,
        methodAdmission: false,
        nativeControlCostQualified: false,
        memoryComparisonAdmitted: false,
        performanceQualified: false,
        newTrace: false,
        push: false,
    });
    const binding = read(
        main +
            '/outputs/progressive-terrain/normal-cache-diagnostic-pilot-local-2026-10-13',
        'qualification-native'
    );
    binding.at = new Date().toISOString();
    binding.scope = 'reference-only-3d-compact-content';
    binding.driverQualificationSHA256 = sha(
        fs.readFileSync(root + '/review.json')
    );
    binding.compiledCompactContentVerified = true;
    binding.witnessRepresentation = 'sha256-32';
    binding.compactContentSourceSHA256 = sha(
        fs.readFileSync(
            main +
                '/outputs/progressive-terrain/normal-compact-witness-local-2026-10-13/content.mjs'
        )
    );
    binding.reference.file = path
        .relative(root, apkRoot + '/' + reference.file)
        .replaceAll('\\', '/');
    binding.installationAuthorized = false;
    const { validateNativeQualification } =
        await import('./pilot/admission.mjs');
    assert(validateNativeQualification(binding, read(root, 'review')));
    save(root + '/qualification-native.json', binding);
    console.log(
        'Reference 3D/content preparation qualified: 52 tests, existing APK exact, no new APK or device access.'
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
            'test(terrain): prepare reference 3D compact-content diagnostic with existing APK'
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
