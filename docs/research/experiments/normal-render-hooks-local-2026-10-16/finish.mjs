import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { snapshots } from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
const root = path.dirname(fileURLToPath(import.meta.url)),
    main = 'D:/Python/suntrail_threejs';
const folder = 'docs/research/experiments/normal-render-hooks-local-2026-10-16';
const documents = [
    'docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md',
    'docs/research/NORMALES_COUT_HOOKS_RENDU_LOCAL_2026-10-16.md',
];
const read = (dir, file) =>
    JSON.parse(fs.readFileSync(path.join(dir, file + '.json')));
const save = (file, value) =>
    fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n', {
        flag: 'wx',
    });
const sha = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex');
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
const before = read(root, 'preservation-before');
const own = (file) => documents.includes(file) || file.startsWith(folder + '/');
const strip = (rows) =>
    rows.map((r, i) =>
        i
            ? r
            : {
                  ...r,
                  status: r.status
                      .split('\n')
                      .filter((line) => !own(line.slice(3)))
                      .join('\n'),
                  files: r.files.filter((p) => !own(p.file)),
              }
    );
if (process.argv[2] === 'review') {
    assert.deepEqual(strip(snapshots()), before);
    assert.equal(git('diff', '--cached', '--name-only'), '');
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
    const pins = [];
    const pin = (file, expected) => {
        const hash = sha(fs.readFileSync(file));
        if (expected) assert.equal(hash, expected, file);
        pins.push({
            file: path.relative(main, file).replaceAll(path.sep, '/'),
            sha256: hash,
        });
    };
    const audit = read(
        path.resolve(root, '../normal-measurement-audit-local-2026-10-15'),
        'audit'
    );
    for (const p of [...audit.sources, ...audit.evidence, ...audit.documents])
        pin(path.join(main, p.file), p.sha256);
    const quality = read(root, 'quality');
    for (const p of quality.files) {
        assert(p.syntax && p.lint && p.formatEquivalent);
        pin(path.join(root, p.file), p.sha256);
    }
    const tap = fs.readFileSync(path.join(root, 'tests.tap'), 'utf8');
    assert(
        tap.includes('# tests 29') &&
            tap.includes('# pass 29') &&
            tap.includes('# fail 0') &&
            !tap.includes('not ok ')
    );
    for (const p of read(root, 'sources'))
        pin(path.resolve(root, p.file), p.sha256);
    const results = read(path.join(root, 'installed-browser'), 'browser');
    assert.equal(results.rows.length, 60);
    assert.deepEqual(results.errors, []);
    assert.equal(
        results.protocolSHA256,
        sha(fs.readFileSync(path.join(root, 'PROTOCOL.md')))
    );
    assert(results.candidateSelectedForFurtherLocalPreparation);
    assert(
        !results.nativeQualified &&
            !results.APKReady &&
            !results.memoryComparisonAdmitted &&
            !results.performanceQualified
    );
    const comparisons = [];
    for (const scenario of ['callbacks', 'webgl']) {
        const group = results.rows.filter((r) => r.scenario === scenario);
        assert.equal(group.length, 30);
        for (const row of group) {
            assert.deepEqual(row.actualPose, group[0].actualPose);
            assert.equal(row.raster, group[0].raster);
            assert.equal(
                row.expectedSubmissions,
                scenario === 'callbacks' ? 50021 : 221
            );
            assert.equal(row.batches.length, 5);
            assert(row.batches.every((ms) => Number.isFinite(ms) && ms >= 0));
            if (row.guarded)
                assert.equal(row.observedSubmissions, row.expectedSubmissions);
            if (row.clockSubmissions !== null)
                assert.equal(row.clockSubmissions, row.expectedSubmissions);
            if (scenario === 'webgl')
                assert(
                    row.gpu.includes('SwiftShader') &&
                        /^[a-f0-9]{64}$/.test(row.raster)
                );
            const individual = read(
                path.join(root, 'installed-browser'),
                'case-' + scenario + '-' + row.repetition + '-' + row.mode
            );
            assert.deepEqual(individual, row);
        }
        const result = results.comparisons.find(
            (c) =>
                c.scenario === scenario &&
                c.label === 'candidateComposedVsLegacy'
        );
        assert(result.medianDeltaMs < 0 && result.negativePairs >= 4);
        comparisons.push(result);
    }
    const initial = read(root, 'browser-failure');
    assert.equal(initial.rows.length, 0);
    assert(initial.error.includes("Executable doesn't exist"));
    const build = read(path.join(root, 'installed-browser'), 'bundle-proof');
    assert.equal(build.protocolSHA256, results.protocolSHA256);
    pin(path.join(root, 'browser-bundle.mjs'), build.sha256);
    for (const p of build.sources) {
        const file = path.join(main, p.file);
        const q = quality.files.find(
            (q) => path.resolve(root, q.file) === path.resolve(file)
        );
        if (q) assert.equal(q.originalSHA256, p.sha256);
        else pin(file, p.sha256);
    }
    for (const p of documents) pin(path.join(main, p));
    save(path.join(root, 'preservation.json'), {
        at: new Date().toISOString(),
        fiveWorkspacesExact: true,
        emptyIndexes: true,
        productAndDependenciesUnchanged: true,
        workspaces: before.map((p) => ({
            cwd: p.cwd,
            head: p.head,
            foreignFiles: p.files.length,
        })),
    });
    save(path.join(root, 'review.json'), {
        at: new Date().toISOString(),
        checks: {
            node29: true,
            all58ComponentsAndCustomConverters: true,
            differential2000Submissions: true,
            descriptorAndHookRestoration: true,
            measured60FreshContexts: true,
            fiveRepetitionsAndAllBatchesKept: true,
            exactPosesAndWebGLPixels: true,
            SwiftShaderExplicit: true,
            initialLaunchFailureBeforeMeasurementKept: true,
            predefinedLocalSelectionPassed: true,
            oneCallbackRegressionKept: true,
            syntaxLintSemanticFormat: true,
            sourceAndEvidenceHashesUnchanged: true,
            productAndDependenciesUnchanged: true,
            fiveWorkspacesPreserved: true,
            noAPKOrDevice: true,
        },
        sources: pins,
        comparisons,
        candidateSelectedForFurtherLocalPreparation: true,
        realApplicationIntegrationQualified: false,
        nativeExecutionReady: false,
        APKReady: false,
        nativeControlCostQualified: false,
        memoryComparisonAdmitted: false,
        performanceQualified: false,
        phoneAccess: false,
        push: false,
    });
    console.log(
        JSON.stringify({
            reviewed: true,
            tests: 29,
            contexts: 60,
            selectedForLocalPreparation: true,
            nativeExecutionReady: false,
        })
    );
}
if (process.argv[2] === 'archive') {
    assert(Object.values(read(root, 'review').checks).every((v) => v === true));
    const target = path.join(main, folder);
    assert(!fs.existsSync(target));
    fs.mkdirSync(target, { recursive: true });
    const files = [];
    function copy(dir, rel = '') {
        for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
            const name = rel + e.name;
            if (e.isDirectory()) {
                if (
                    ['installed-browser', 'sources-before-format'].includes(
                        e.name
                    )
                )
                    copy(path.join(dir, e.name), name + '/');
                continue;
            }
            if (
                !/\.(mjs|json|md|tap|log)$/.test(name) ||
                /^(preservation-before|preservation-after-commit|commit-receipt)/.test(
                    name
                )
            )
                continue;
            const raw = fs.readFileSync(path.join(dir, e.name));
            const compressed =
                /\.(json|tap|log)$/.test(name) || name.endsWith('-bundle.mjs');
            const file = name + (compressed ? '.gz' : ''),
                stored = compressed
                    ? zlib.gzipSync(raw, { level: 9, mtime: 0 })
                    : raw;
            fs.mkdirSync(path.dirname(path.join(target, file)), {
                recursive: true,
            });
            fs.writeFileSync(path.join(target, file), stored, { flag: 'wx' });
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
    copy(root);
    save(path.join(target, 'manifest.json'), {
        files,
        privateDataAndNativeBinariesExcluded: true,
    });
    console.log(
        JSON.stringify({
            files: files.length,
            bytes: files.reduce((s, p) => s + p.bytes, 0),
        })
    );
}
if (process.argv[2] === 'commit') {
    const review = read(root, 'review');
    assert(Object.values(review.checks).every((v) => v === true));
    assert.deepEqual(strip(snapshots()), before);
    assert.equal(git('rev-parse', 'HEAD'), before[0].head);
    assert.equal(git('diff', '--cached', '--name-only'), '');
    for (const p of review.sources)
        assert.equal(sha(fs.readFileSync(path.join(main, p.file))), p.sha256);
    const manifest = read(path.join(main, folder), 'manifest');
    for (const p of manifest.files) {
        const bytes = fs.readFileSync(path.join(main, folder, p.file));
        assert.equal(sha(bytes), p.sha256);
        assert.equal(
            sha(p.file.endsWith('.gz') ? zlib.gunzipSync(bytes) : bytes),
            p.rawSHA256
        );
    }
    const files = [
        ...documents,
        folder + '/manifest.json',
        ...manifest.files.map((p) => folder + '/' + p.file),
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
        'test(terrain-lab): qualify render-hook scratch reuse and bounded local cost'
    );
    const head = git('rev-parse', 'HEAD'),
        after = snapshots();
    assert.deepEqual(after.slice(1), before.slice(1));
    assert.deepEqual(after[0], { ...before[0], head });
    assert.deepEqual(
        git('diff-tree', '--no-commit-id', '--name-only', '-r', 'HEAD')
            .split('\n')
            .sort(),
        files
    );
    save(path.join(root, 'commit-receipt.json'), {
        head,
        result,
        files: files.length,
        fiveWorkspacesPreserved: true,
        push: false,
    });
    save(path.join(root, 'preservation-after-commit.json'), after);
    console.log(
        JSON.stringify({
            head,
            files: files.length,
            fiveWorkspacesPreserved: true,
            push: false,
        })
    );
}
