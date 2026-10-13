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
    'docs/research/experiments/normal-cache-capture-local-2026-10-13';
const documents = [
    'docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md',
    'docs/research/NORMALES_CACHE_CAPTURE_DIAGNOSTIC_LOCAL_2026-10-13.md',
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
    const priorRoot =
            main +
            '/outputs/progressive-terrain/normal-compact-witness-local-2026-10-13',
        prior = read(priorRoot, 'review');
    assert(Object.values(prior.checks).every((v) => v === true));
    for (const p of prior.sources)
        assert.equal(
            sha(fs.readFileSync(path.resolve(priorRoot, p.file))),
            p.sha256,
            p.file
        );
    const browser = read(root, 'browser'),
        canvas = read(root, 'browser-canvas');
    assert.equal(browser.results.length, 60);
    assert.equal(canvas.results.length, 40);
    for (const b of [browser, canvas]) {
        assert.deepEqual(b.errors, []);
        assert(b.results.every((r) => r.rawAndCanonicalExact));
        assert(
            !b.phoneAccess && !b.nativeCostQualified && !b.performanceQualified
        );
    }
    assert.equal(browser.profiles.length, 2);
    assert(browser.profiles.every((p) => p.calls === 12000));
    const corrections = [];
    for (const name of ['browser', 'browser-canvas']) {
        const original = fs.readFileSync(root + '/' + name + '.json'),
            value = JSON.parse(original);
        if (value.checks.noGCOrOwnerMutationDuringTiming) {
            const dataSHA256 = sha(
                JSON.stringify({
                    results: value.results,
                    summary: value.summary,
                    profiles: value.profiles,
                })
            );
            fs.writeFileSync(
                root + '/' + name + '-before-metadata-correction.json',
                original,
                { flag: 'wx' }
            );
            delete value.checks.noGCOrOwnerMutationDuringTiming;
            value.checks.noForcedGCOrOwnerMutationDuringTiming = true;
            assert.equal(
                sha(
                    JSON.stringify({
                        results: value.results,
                        summary: value.summary,
                        profiles: value.profiles,
                    })
                ),
                dataSHA256
            );
            fs.writeFileSync(
                root + '/' + name + '.json',
                JSON.stringify(value, null, 2) + '\n'
            );
            corrections.push({
                file: name + '.json',
                originalSHA256: sha(original),
                dataSHA256,
                reason: 'No forced GC; automatic GC is present in recorded CPU profiles. Timing rows unchanged.',
            });
        }
    }
    save(root + '/metadata-correction.json', { corrections });
    const prettier = await import('prettier'),
        esbuild = await import('esbuild'),
        config = await prettier.resolveConfig(main + '/src/main.ts');
    const files = fs.readdirSync(root).filter((f) => f.endsWith('.mjs'));
    const format = [];
    for (const file of files) {
        const absolute = root + '/' + file,
            raw = fs.readFileSync(absolute, 'utf8');
        if (!file.endsWith('-browser.mjs')) {
            const formatted = await prettier.format(raw, {
                    ...config,
                    filepath: absolute,
                }),
                options = { minify: true, format: 'esm', target: 'es2022' };
            assert.equal(
                (await esbuild.transform(raw, options)).code,
                (await esbuild.transform(formatted, options)).code,
                file
            );
            fs.mkdirSync(root + '/sources-before-format', { recursive: true });
            fs.writeFileSync(root + '/sources-before-format/' + file, raw, {
                flag: 'wx',
            });
            fs.writeFileSync(absolute, formatted);
        }
        execFileSync(process.execPath, ['--check', absolute], {
            windowsHide: true,
        });
        format.push({
            file,
            finalSHA256: sha(fs.readFileSync(absolute)),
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
            ...files
                .filter((f) => !f.endsWith('-browser.mjs'))
                .map((f) => root + '/' + f),
        ],
        { encoding: 'utf8', windowsHide: true }
    );
    const node = execFileSync(
        process.execPath,
        [
            '--test',
            ...[
                'capture.test.mjs',
                'lookup.test.mjs',
                'telemetry.test.mjs',
            ].map((f) => root + '/' + f),
        ],
        { encoding: 'utf8', windowsHide: true }
    );
    fs.writeFileSync(root + '/tests-node.tap', node, { flag: 'wx' });
    assert(
        /# tests 19\b/.test(node) &&
            /# pass 19\b/.test(node) &&
            /# fail 0\b/.test(node)
    );
    const modules = [];
    for (const variant of ['reference', 'candidate']) {
        const log = execFileSync(
            process.execPath,
            [
                main + '/node_modules/vitest/vitest.mjs',
                'run',
                '--config',
                root + '/vitest.config.mjs',
            ],
            {
                cwd: main,
                env: { ...process.env, CACHE_VARIANT: variant },
                encoding: 'utf8',
                windowsHide: true,
            }
        );
        fs.writeFileSync(root + '/tests-modules-' + variant + '.log', log, {
            flag: 'wx',
        });
        assert(/Tests\s+6 passed/.test(log));
        const typed = read(root, 'typecheck-' + variant);
        assert.equal(typed.diagnostics.length, 0);
        for (const c of typed.changes)
            assert.equal(
                sha(
                    fs.readFileSync(root + '/overlay-' + variant + '/' + c.file)
                ),
                c.assembledSHA256
            );
        modules.push({ variant, tests: 6, diagnostics: 0 });
    }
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
        files: format,
        semanticEquality: true,
        syntax: true,
        eslint: true,
    });
    for (const variant of ['old', 'candidate']) {
        const bundle = read(root, 'bundle-' + variant),
            source =
                variant === 'old'
                    ? main +
                      '/outputs/progressive-terrain/normal-capture-local-2026-10-13/capture.mjs'
                    : root + '/capture.mjs';
        assert.equal(
            sha(fs.readFileSync(root + '/capture-' + variant + '-browser.mjs')),
            bundle.outputSHA256
        );
        if (variant === 'old')
            assert.equal(sha(fs.readFileSync(source)), bundle.inputSHA256);
        else
            assert.equal(
                sha(
                    fs.readFileSync(root + '/sources-before-format/capture.mjs')
                ),
                bundle.inputSHA256
            );
    }
    for (const p of read(root, 'fixture-inputs'))
        assert.equal(sha(fs.readFileSync(p.file)), p.sha256);
    const telemetry = read(root, 'telemetry-provenance');
    assert.equal(
        sha(fs.readFileSync(telemetry.source)),
        telemetry.sourceSHA256
    );
    assert.equal(
        sha(fs.readFileSync(root + '/sources-before-format/snapshot.mjs')),
        telemetry.generatedSHA256
    );
    for (const f of [documents[1], root + '/HANDOFF.md']) {
        const absolute = f.startsWith('docs/') ? main + '/' + f : f;
        fs.writeFileSync(
            absolute,
            await prettier.format(fs.readFileSync(absolute, 'utf8'), {
                ...config,
                filepath: absolute,
            })
        );
    }
    const deps = [
        '../normal-capture-local-2026-10-13/capture.mjs',
        '../normal-capture-local-2026-10-13/snapshot.mjs',
        '../normal-capture-local-2026-10-13/decode.mjs',
        '../normal-capture-local-2026-10-13/content.mjs',
        '../normal-residency-local-2026-10-12/residency.mjs',
        '../normal-manifest-local-2026-10-12/corpus.mjs',
        '../normal-compact-witness-local-2026-10-13/assembly.mjs',
        '../normal-compact-witness-local-2026-10-13/review.json',
        '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs',
        '../../../src/modules/tileCache.ts',
        '../../../src/modules/boundedCache.ts',
        '../../../package-lock.json',
    ];
    const sources = [...files, ...deps].map((file) => ({
        file,
        sha256: sha(fs.readFileSync(path.resolve(root, file))),
    }));
    assert.deepEqual(strip(snapshots()), before);
    git('diff', '--check', '--', ...documents);
    save(root + '/review.json', {
        at: new Date().toISOString(),
        checks: {
            node19: true,
            actualModules6PerVariant: true,
            typeScriptBothVariants: true,
            metadataAndAliasesExact: true,
            mutationDetectionRetained: true,
            lookupCountHalved: true,
            oneHundredBrowserCases: true,
            coldAndHotSeparated: true,
            strict5msAnd60sRetained: true,
            failureCountsOnlyAfterRefusal: true,
            noExtraClockReadsOrTraversals: true,
            compactContentUnchanged: true,
            formatSemanticEquality: true,
            syntax: true,
            eslint: true,
            fiveWorkspacesPreserved: true,
            productSourcesUnchanged: true,
        },
        sources,
        modules,
        browserSummary: browser.summary,
        canvasSummary: canvas.summary,
        profiles: browser.profiles,
        decision: {
            lookupCandidateSelected: false,
            newAPKJustifiedByLookup: false,
            telemetrySelectedForLocalPilotPreparation: true,
            A53CauseIdentified: false,
            A53CacheCountStillUnknown: true,
            native5msQualification: false,
        },
        phoneAccess: false,
        newAPK: false,
        newTrace: false,
        methodAdmission: false,
        memoryComparisonAdmitted: false,
        performanceQualified: false,
        push: false,
    });
    console.log(
        'Local cache lot qualified: 19 Node, 6 actual-module cases per variant, 100 browser cases; no new APK or device access.'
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
            'test(terrain): profile cache capture and retain strict failure telemetry'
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
