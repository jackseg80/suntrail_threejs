import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import zlib from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { main, root } from './assembly.mjs';
import { snapshots } from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
const folder = 'docs/research/experiments/normal-manifest-local-2026-10-12';
const documents = [
    'docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md',
    'docs/research/NORMALES_MANIFESTE_ALLOCATIONS_LOCAL_2026-10-12.md',
];
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const read = (name) => JSON.parse(fs.readFileSync(root + '/' + name + '.json'));
const save = (name, value) =>
    fs.writeFileSync(
        root + '/' + name + '.json',
        JSON.stringify(value, null, 2) + '\n',
        { flag: 'wx' }
    );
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
if (process.argv[2] === 'qualify') {
    for (const [file, groupField] of [
        ['benchmark', 'seed'],
        ['browser', 'pair'],
    ]) {
        const evidence = read(file);
        assert.equal(evidence.rows.length, 60);
        assert.equal(evidence.summaries.length, 6);
        for (const scope of ['cache', 'snapshot'])
            for (const count of [65, 105, 160])
                for (let pair = 1; pair <= 5; pair++) {
                    const rows = evidence.rows.filter(
                        (r) =>
                            r.scope === scope &&
                            r.count === count &&
                            r[groupField] === pair
                    );
                    assert.equal(rows.length, 2);
                    assert.equal(new Set(rows.map((r) => r.variant)).size, 2);
                    assert.equal(rows[0].outputSHA256, rows[1].outputSHA256);
                    assert(
                        rows.every(
                            (r) =>
                                r.iterations === 100 &&
                                r.checksum === count * 100 &&
                                r.firstMs >= 0 &&
                                r.warmP50Ms >= 0 &&
                                r.warmP95Ms >= r.warmP50Ms
                        )
                    );
                }
        assert.equal(evidence.nativeObserverCostQualified, false);
        assert.equal(evidence.productPerformanceQualified, false);
    }
    assert.deepEqual(read('browser').errors, []);
    for (const [variant, report] of [
        ['reference', 'integration-reference-v2'],
        ['candidate', 'integration-candidate'],
    ]) {
        const tests = read(report),
            typed = read('typecheck-' + variant);
        assert(
            tests.success &&
                tests.numTotalTests === 5 &&
                tests.numPassedTests === 5
        );
        assert.equal(typed.diagnostics.length, 0);
        assert.equal(typed.changes.length, 4);
        for (const c of typed.changes)
            assert.equal(
                sha(
                    fs.readFileSync(root + '/overlay-' + variant + '/' + c.file)
                ),
                c.assembledSHA256
            );
    }
    assert.deepEqual(strip(snapshots()), read('preservation-before'));
    assert.equal(
        git('diff', '--name-only', 'HEAD', '--', 'src', 'android'),
        ''
    );
    const prettier = await import('prettier'),
        esbuild = await import('esbuild');
    const config = await prettier.resolveConfig(main + '/src/main.ts');
    const sources = fs.readdirSync(root).filter((f) => f.endsWith('.mjs'));
    for (const file of sources) {
        const raw = fs.readFileSync(root + '/' + file, 'utf8');
        fs.mkdirSync(root + '/sources-before-format', { recursive: true });
        if (!fs.existsSync(root + '/sources-before-format/' + file))
            fs.writeFileSync(root + '/sources-before-format/' + file, raw, {
                flag: 'wx',
            });
        const formatted = await prettier.format(raw, {
                ...config,
                filepath: root + '/' + file,
            }),
            options = { minify: true, format: 'esm', target: 'es2022' };
        assert.equal(
            (await esbuild.transform(raw, options)).code,
            (await esbuild.transform(formatted, options)).code
        );
        fs.writeFileSync(root + '/' + file, formatted);
        execFileSync(process.execPath, ['--check', root + '/' + file], {
            windowsHide: true,
        });
    }
    execFileSync(
        process.execPath,
        [
            main + '/node_modules/eslint/bin/eslint.js',
            '--config',
            main +
                '/outputs/progressive-terrain/normal-content-local-2026-10-12/eslint.config.mjs',
            ...sources.map((f) => root + '/' + f),
        ],
        { encoding: 'utf8', windowsHide: true }
    );
    const node = execFileSync(
        process.execPath,
        ['--test', root + '/manifest.test.mjs', root + '/snapshot.test.mjs'],
        { encoding: 'utf8', windowsHide: true, timeout: 30000 }
    );
    fs.writeFileSync(root + '/tests-node.tap', node, { flag: 'wx' });
    assert(
        /# tests 13\b/.test(node) &&
            /# pass 13\b/.test(node) &&
            /# fail 0\b/.test(node)
    );
    const dependencies = [
        '../normal-readiness-local-2026-10-12/runtime.mjs',
        '../normal-readiness-local-2026-10-12/assembly.mjs',
        '../normal-readiness-local-2026-10-12/qualification.json',
        '../normal-residency-local-2026-10-12/residency.mjs',
        '../normal-residency-local-2026-10-12/assembly.mjs',
        '../normal-measurement-pilot-prepared-2026-10-12/settle.mjs',
        '../normal-window-local-2026-10-12/assembly.mjs',
        '../normal-window-local-2026-10-12/window-runtime.mjs',
        '../normal-content-local-2026-10-12/assembly.mjs',
        '../normal-content-local-2026-10-12/content.mjs',
    ];
    assert.deepEqual(strip(snapshots()), read('preservation-before'));
    git('diff', '--check', '--', ...documents);
    save('qualification', {
        at: new Date().toISOString(),
        checks: {
            pairedOutputsIdentical: true,
            localMeasurementsRetainedIncludingRegressions: true,
            node13: true,
            referenceModules5: true,
            candidateModules5: true,
            referenceTypeScript: true,
            candidateTypeScript: true,
            completeSnapshotSchemaUnchanged: true,
            formatSemanticEquality: true,
            syntax: true,
            eslint: true,
            fiveWorkspacesPreserved: true,
            productSourcesUnchanged: true,
        },
        sources: [...sources, ...dependencies].map((file) => ({
            file,
            sha256: sha(fs.readFileSync(path.resolve(root, file))),
        })),
        phoneAccess: false,
        selectedForNewAPK: false,
        regularSpeedupDemonstrated: false,
        newAPK: false,
        newTrace: false,
        nativeControlCostQualified: false,
        memoryComparisonAdmitted: false,
        performanceQualified: false,
        oldCampaignRetried: false,
        push: false,
    });
    console.log(
        'Local qualification: 13 Node cases + 5 module cases per variant, zero TypeScript errors.'
    );
}
if (process.argv[2] === 'archive') {
    assert(
        Object.values(read('qualification').checks).every((v) => v === true)
    );
    const directory = main + '/' + folder;
    assert(!fs.existsSync(directory));
    fs.mkdirSync(directory, { recursive: true });
    const files = [];
    function walk(dir, rel = '') {
        for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
            const name = rel + e.name;
            if (e.isDirectory()) {
                if (
                    e.name.startsWith('overlay-') ||
                    e.name === 'sources-before-format' ||
                    rel.startsWith('overlay-')
                )
                    walk(dir + '/' + e.name, name + '/');
                continue;
            }
            if (
                !/\.(mjs|ts|json|md|tap)$/.test(name) ||
                name.includes('private')
            )
                continue;
            const raw = fs.readFileSync(dir + '/' + e.name),
                compressed =
                    /\.(json|ts|tap)$/.test(name) ||
                    name.startsWith('sources-before-format/'),
                stored = compressed
                    ? zlib.gzipSync(raw, { level: 9, mtime: 0 })
                    : raw,
                file = name + (compressed ? '.gz' : '');
            fs.mkdirSync(path.dirname(directory + '/' + file), {
                recursive: true,
            });
            fs.writeFileSync(directory + '/' + file, stored, { flag: 'wx' });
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
    fs.writeFileSync(
        directory + '/manifest.json',
        JSON.stringify(
            { files, binariesAndPrivateDataExcluded: true },
            null,
            2
        ) + '\n',
        { flag: 'wx' }
    );
    save('archive-receipt', {
        files: files.length,
        bytes: files.reduce((n, f) => n + f.bytes, 0),
    });
}
if (process.argv[2] === 'commit') {
    assert(
        Object.values(read('qualification').checks).every((v) => v === true)
    );
    const before = read('preservation-before');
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
            'test(terrain): evaluate allocation reduction in complete residence observation'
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
    save('commit-receipt', {
        head,
        files: files.length,
        result,
        foreignWorkspacesPreserved: true,
        push: false,
    });
    save('preservation-after-commit', after);
    console.log(
        JSON.stringify({
            head,
            files: files.length,
            foreignWorkspacesPreserved: true,
            push: false,
        })
    );
}
