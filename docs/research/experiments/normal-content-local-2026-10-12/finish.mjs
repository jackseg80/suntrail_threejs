import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { main, root } from './assembly.mjs';
import { snapshots } from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const read = (f) => JSON.parse(fs.readFileSync(root + '/' + f + '.json'));
const save = (f, v) =>
    fs.writeFileSync(
        root + '/' + f + '.json',
        JSON.stringify(v, null, 2) + '\n',
        { flag: 'wx' }
    );
const folder = 'docs/research/experiments/normal-content-local-2026-10-12';
const documents = [
    'docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md',
    'docs/research/NORMALES_CONTENU_RESIDENT_PREPARATION_2026-10-12.md',
];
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
    for (const v of ['reference', 'candidate']) {
        const j = read('tests-' + v);
        assert(j.success);
        assert.equal(j.numTotalTests, 18);
        assert.equal(j.numPassedTests, 18);
        const t = read('typecheck-' + v);
        assert.equal(t.diagnostics.length, 0);
        assert.equal(t.changes.length, 4);
        for (const c of t.changes)
            assert.equal(
                sha(fs.readFileSync(root + '/overlay-' + v + '/' + c.file)),
                c.assembledSHA256
            );
    }
    for (const variant of ['reference', 'candidate']) {
        const b = read('browser-' + variant),
            m = read('built-' + variant + '-manifest');
        assert(b.completed);
        assert.equal(b.checks.length, 11);
        assert(b.checks.every((c) => c.passed));
        assert.deepEqual(b.errors, []);
        assert.equal(
            sha(fs.readFileSync(root + '/built/' + variant + '.mjs')),
            m.bundleSHA256
        );
        assert.equal(
            m.served.find((x) => x.file === 'src/modules/tileCache.ts').sha256,
            read('typecheck-' + variant).changes.find(
                (x) => x.file === 'src/modules/tileCache.ts'
            ).assembledSHA256
        );
        assert(
            m.stateAndDeviceBoundaryStubbed &&
                m.workersAndSceneNotLoaded &&
                m.cacheImplementationReal
        );
    }
    assert(read('browser-pair').contentMatched);
    assert.equal(read('browser-pair').memoryComparisonAdmitted, false);
    assert.equal(read('browser-pair').nativeQualified, false);
    assert.deepEqual(strip(snapshots()), read('preservation-before'));
    assert.equal(git('diff', '--name-only', 'HEAD', '--', 'src'), '');
    const prettier = await import('prettier'),
        config = await prettier.resolveConfig(main + '/src/main.ts'),
        esbuild = await import('esbuild');
    const sources = fs.readdirSync(root).filter((f) => f.endsWith('.mjs'));
    for (const file of sources) {
        const original = fs.readFileSync(root + '/' + file, 'utf8'),
            target = root + '/sources-before-format/' + file;
        fs.mkdirSync(path.dirname(target), { recursive: true });
        if (!fs.existsSync(target))
            fs.writeFileSync(target, original, { flag: 'wx' });
        let formatted = await prettier.format(original, {
            ...config,
            filepath: root + '/' + file,
        });
        if (['integration.test.mjs', 'bridge.test.mjs'].includes(file))
            formatted = '/* global window */\n' + formatted;
        const options = { format: 'esm', minify: true, target: 'es2022' };
        assert.equal(
            (await esbuild.transform(formatted, options)).code,
            (await esbuild.transform(original, options)).code
        );
        if (file !== 'finish.mjs')
            assert.equal(
                (
                    await esbuild.transform(
                        fs.readFileSync(target, 'utf8'),
                        options
                    )
                ).code,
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
            root + '/eslint.config.mjs',
            ...sources.map((f) => root + '/' + f),
        ],
        { cwd: root, windowsHide: true, encoding: 'utf8' }
    );
    for (const file of [
        documents[1],
        root.slice(main.length + 1) + '/HANDOFF.md',
    ])
        fs.writeFileSync(
            main + '/' + file,
            await prettier.format(fs.readFileSync(main + '/' + file, 'utf8'), {
                ...config,
                filepath: main + '/' + file,
            })
        );
    git('diff', '--check', '--', ...documents);
    save('qualification', {
        at: new Date().toISOString(),
        checks: {
            reference18: true,
            candidate18: true,
            referenceTypeScript: true,
            candidateTypeScript: true,
            residentContentBrowserMatched: true,
            formatSemanticEquality: true,
            syntax: true,
            eslint: true,
            fiveWorkspacesPreserved: true,
            productSourcesUnchanged: true,
        },
        sources: sources.map((file) => ({
            file,
            sha256: sha(fs.readFileSync(root + '/' + file)),
        })),
        nativeQualified: false,
        browserContentFingerprinted: true,
        nativeContentFingerprinted: false,
        memoryComparisonAdmitted: false,
        phoneAccess: false,
        newAPK: false,
        push: false,
    });
    console.log('Content preparation qualified; no phone access.');
}
if (process.argv[2] === 'archive') {
    assert(Object.values(read('qualification').checks).every(Boolean));
    const directory = main + '/' + folder;
    assert(!fs.existsSync(directory));
    fs.mkdirSync(directory, { recursive: true });
    const files = [];
    function walk(dir, rel = '') {
        for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
            const name = rel + e.name;
            if (e.isDirectory()) {
                if (
                    !e.name.startsWith('test-cache') &&
                    !e.name.startsWith('browser-cache')
                )
                    walk(dir + '/' + e.name, name + '/');
                continue;
            }
            if (
                !/\.(mjs|ts|json|md|html)$/.test(name) ||
                name.includes('private')
            )
                continue;
            const raw = fs.readFileSync(dir + '/' + e.name),
                compressed =
                    /\.(json|ts)$/.test(name) ||
                    name.startsWith('sources-before-format/') ||
                    name.startsWith('built/'),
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
            {
                at: new Date().toISOString(),
                files,
                binariesExcluded: true,
                cachesExcluded: true,
                priorEvidence: 'normal-method-a53-2026-10-12',
            },
            null,
            2
        ) + '\n',
        { flag: 'wx' }
    );
    save('archive-receipt', {
        files: files.length,
        bytes: files.reduce((n, f) => n + f.bytes, 0),
    });
    console.log(JSON.stringify(read('archive-receipt')));
}
if (process.argv[2] === 'commit') {
    assert(Object.values(read('qualification').checks).every(Boolean));
    const before = read('preservation-before');
    assert.equal(
        git('rev-parse', 'HEAD'),
        'a149cf04c14264c7cf634d5a0809e792e10ea216'
    );
    assert.equal(git('diff', '--cached', '--name-only'), '');
    assert.deepEqual(strip(snapshots()), before);
    assert.equal(git('diff', '--name-only', 'HEAD', '--', 'src'), '');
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
            'test(terrain): prepare bounded resident raster and height content fingerprints'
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
        at: new Date().toISOString(),
        head,
        files: files.length,
        result,
        foreignWorkspacesPreserved: true,
        push: false,
    });
    save('preservation-after-commit', after);
    fs.appendFileSync(
        root + '/HANDOFF.md',
        '\nCommit final : `' +
            head +
            '`, index vide et cinq workspaces préservés. Aucun push.\n'
    );
    console.log(JSON.stringify({ head, files: files.length, push: false }));
}
