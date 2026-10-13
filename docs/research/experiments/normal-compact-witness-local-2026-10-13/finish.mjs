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
    'docs/research/experiments/normal-compact-witness-local-2026-10-13';
const documents = [
    'docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md',
    'docs/research/NORMALES_TEMOINS_COMPACTS_LOCAL_2026-10-13.md',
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
    const browser = read(root, 'browser'),
        bench = read(root, 'benchmark'),
        bundle = read(root, 'sha-bundle');
    assert(browser.externalRequestsBlocked);
    assert.equal(browser.results.length, 2);
    assert.equal(bench.rows.length, 40);
    assert.deepEqual(bench.errors, []);
    assert(
        !bench.nativeQualified &&
            !bench.physicalMemoryMeasured &&
            !bench.productPerformanceQualified
    );
    for (const count of [16, 65, 120, 160])
        for (let pair = 1; pair <= 5; pair++) {
            const rows = bench.rows.filter(
                (r) => r.count === count && r.pair === pair
            );
            assert.equal(rows.length, 2);
            const compact = rows.find((r) => r.variant === 'compact'),
                old = rows.find((r) => r.variant === 'old');
            assert(
                compact.complete &&
                    compact.mutableWitnessBytes === count * 32 &&
                    compact.mutableChecks === count
            );
            assert.equal(compact.verificationBytes, count * 256 * 256 * 4);
            assert.equal(
                compact.initialAndVerificationBytes,
                2 * count * 256 * 256 * 4 + 4
            );
            assert(
                compact.elapsedMs >= compact.mutableFinalPassMs &&
                    compact.mutableFinalPassMs >= compact.mutableSyncHashMs &&
                    compact.elapsedMs < 30000
            );
            if (count === 16) {
                assert(old.complete);
                assert.equal(old.entrySHA256, compact.entrySHA256);
            } else {
                assert(!old.complete);
                assert.equal(
                    old.failure,
                    'Mutable canvas witness 4MiB bound exceeded'
                );
            }
        }
    for (const variant of ['reference', 'candidate']) {
        const tests = read(root, 'integration-' + variant),
            typed = read(root, 'typecheck-' + variant),
            b = browser.results.find((r) => r.variant === variant);
        assert(
            tests.success &&
                tests.numPassedTests === 23 &&
                tests.numTotalTests === 23
        );
        assert.deepEqual(typed.diagnostics, []);
        assert.equal(typed.changes.length, 4);
        assert.equal(b.checks.length, 39);
        assert.deepEqual(b.errors, []);
        assert(!b.nativeQualified && !b.performanceQualified);
        for (const c of typed.changes)
            assert.equal(
                sha(
                    fs.readFileSync(root + '/overlay-' + variant + '/' + c.file)
                ),
                c.assembledSHA256
            );
    }
    const sources = fs.readdirSync(root).filter((f) => f.endsWith('.mjs')),
        owned = sources.filter((f) => f !== 'sync-browser.mjs');
    const prettier = await import('prettier'),
        esbuild = await import('esbuild'),
        config = await prettier.resolveConfig(main + '/src/main.ts');
    const formatting = [];
    for (const file of owned) {
        const raw = fs.readFileSync(root + '/' + file, 'utf8'),
            formatted = await prettier.format(raw, {
                ...config,
                filepath: root + '/' + file,
            }),
            options = { minify: true, format: 'esm', target: 'es2022' };
        assert.equal(
            (await esbuild.transform(raw, options)).code,
            (await esbuild.transform(formatted, options)).code
        );
        const target = root + '/sources-before-format/' + file;
        fs.mkdirSync(path.dirname(target), { recursive: true });
        if (!fs.existsSync(target))
            fs.writeFileSync(target, raw, { flag: 'wx' });
        fs.writeFileSync(root + '/' + file, formatted);
        formatting.push({
            file,
            formattedSHA256: sha(formatted),
            semanticEquality: true,
        });
    }
    for (const file of sources)
        execFileSync(process.execPath, ['--check', root + '/' + file], {
            windowsHide: true,
        });
    execFileSync(
        process.execPath,
        [
            main + '/node_modules/eslint/bin/eslint.js',
            '--config',
            main +
                '/outputs/progressive-terrain/normal-content-local-2026-10-12/eslint.config.mjs',
            ...owned.map((f) => root + '/' + f),
        ],
        { encoding: 'utf8', windowsHide: true }
    );
    const tap = execFileSync(
        process.execPath,
        ['--test', root + '/hash.test.mjs'],
        { encoding: 'utf8', windowsHide: true, timeout: 30000 }
    );
    assert(
        /# tests 3\b/.test(tap) &&
            /# pass 3\b/.test(tap) &&
            /# fail 0\b/.test(tap)
    );
    fs.writeFileSync(root + '/tests-hash-qualified.tap', tap);
    const provenance = read(root, 'source-provenance');
    for (const p of provenance.files) {
        assert.equal(
            sha(fs.readFileSync(path.resolve(root, p.source))),
            p.originalSHA256
        );
        p.finalSHA256 = sha(fs.readFileSync(root + '/' + p.file));
    }
    save(root + '/source-provenance-final.json', provenance);
    save(root + '/format-evidence.json', { formatting });
    const deps = new Set(),
        ts = (await import('typescript')).default;
    function walk(file) {
        const parsed = ts.createSourceFile(
            file,
            fs.readFileSync(file, 'utf8'),
            ts.ScriptTarget.Latest,
            true,
            ts.ScriptKind.JS
        );
        for (const s of parsed.statements) {
            if (!(ts.isImportDeclaration(s) || ts.isExportDeclaration(s)))
                continue;
            const m = s.moduleSpecifier;
            if (
                !m ||
                !ts.isStringLiteral(m) ||
                !m.text.startsWith('.') ||
                !m.text.endsWith('.mjs')
            )
                continue;
            const target = path.resolve(path.dirname(file), m.text);
            if (!deps.has(target)) {
                deps.add(target);
                walk(target);
            }
        }
    }
    for (const file of owned) walk(root + '/' + file);
    for (const input of bundle.inputs) {
        const file = path.resolve(root, input.file);
        if (sha(fs.readFileSync(file)) !== input.sha256) {
            assert.equal(path.dirname(file), path.resolve(root));
            const original =
                root + '/sources-before-format/' + path.basename(file);
            assert.equal(sha(fs.readFileSync(original)), input.sha256);
            const options = { minify: true, format: 'esm', target: 'es2022' };
            assert.equal(
                (
                    await esbuild.transform(
                        fs.readFileSync(original, 'utf8'),
                        options
                    )
                ).code,
                (
                    await esbuild.transform(
                        fs.readFileSync(file, 'utf8'),
                        options
                    )
                ).code
            );
        }
        deps.add(file);
    }
    for (const file of [
        'package.json',
        'LICENSE',
        'dist-cjs/submodules/checksum/index.js',
        'dist-cjs/submodules/serde/index.js',
    ])
        deps.add(main + '/node_modules/@smithy/core/' + file);
    deps.add(main + '/package-lock.json');
    assert.equal(
        fs.statSync(root + '/sync-browser.mjs').size,
        bundle.browserBytes
    );
    assert.equal(bundle.package, '3.31.1');
    assert.deepEqual(strip(snapshots()), before);
    assert.equal(
        git(
            'diff',
            '--name-only',
            'HEAD',
            '--',
            'src',
            'android',
            'package.json',
            'package-lock.json'
        ),
        ''
    );
    save(root + '/review.json', {
        at: new Date().toISOString(),
        checks: {
            compactShaWitnessesBounded: true,
            mutableFinalPassSynchronous: true,
            originalMutationOwnerAndContentGatesRetained: true,
            finalHashBytesCountedIn384MiBBudget: true,
            content30sDeadlineRetained: true,
            oldWitnessRepresentationRejected: true,
            nodeSha3And500Views: true,
            referenceModulesAndContent23: true,
            candidateModulesAndContent23: true,
            browser39PerVariant: true,
            benchmark40Cases: true,
            oldAndNewContentIdenticalWhenComplete: true,
            partialOldCasesNotComparedAsSpeedups: true,
            typeScriptOverlaysValid: true,
            installedHashImplementationPinned: true,
            licensePreserved: true,
            noDependencyChange: true,
            formatSemanticEquality: true,
            syntax: true,
            eslint: true,
            fiveWorkspacesPreserved: true,
            productSourcesUnchanged: true,
        },
        sources: [...new Set([...sources.map((f) => root + '/' + f), ...deps])]
            .sort()
            .map((file) => ({
                file: path.relative(root, file).replaceAll('\\', '/'),
                sha256: sha(fs.readFileSync(file)),
            })),
        hashImplementation: {
            package: '@smithy/core',
            version: bundle.package,
            algorithm: 'SHA-256',
            syncDigest: true,
            license: bundle.license,
            browserBytes: bundle.browserBytes,
        },
        phoneAccess: false,
        newAPK: false,
        newTrace: false,
        nativeControlCostQualified: false,
        methodAdmission: false,
        memoryComparisonAdmitted: false,
        performanceQualified: false,
        witnessRepresentation: 'sha256-32',
        mutableWitnessLimitBytes: 4 * 1024 * 1024,
        selectedForPilotPreparation: true,
        smallWholeDesktopCaseFaster: false,
        oldCampaignRetried: false,
        push: false,
    });
    console.log(
        'Compact witnesses qualified locally: 3 SHA tests, 23 module/content and 39 browser cases per variant, 40 benchmark cases.'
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
            'test(terrain): validate compact SHA witnesses for mutable canvases'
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
