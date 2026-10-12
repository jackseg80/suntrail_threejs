import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { main, root, readJSON } from './assembly.mjs';
import { snapshots } from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex'),
    read = (f) => readJSON(root + '/' + f + '.json');
const save = (f, v) =>
    fs.writeFileSync(
        root + '/' + f + '.json',
        JSON.stringify(v, null, 2) + '\n',
        { flag: 'wx' }
    );
const folder = 'docs/research/experiments/normal-measurement-apks-2026-10-12',
    documents = [
        'docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md',
        'docs/research/NORMALES_APK_CONTROLES_PREPARES_2026-10-12.md',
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
    const independent = read('independent-check');
    assert.equal(independent.variants.length, 2);
    for (const variant of ['reference', 'candidate']) {
        const p = read(variant + '/packaging'),
            check = independent.variants.find((v) => v.variant === variant),
            smoke = read('smoke-' + variant),
            web = read(variant + '/web-manifest'),
            served = read(variant + '/served'),
            typed = readJSON(
                main +
                    '/outputs/progressive-terrain/normal-window-local-2026-10-12/typecheck-' +
                    variant +
                    '.json'
            );
        assert(p.packStored && p.alignment16KB && !p.installed);
        assert.equal(p.nativePayloadsIdenticalToDonor, 546);
        assert.equal(p.webFilesVerified, 67);
        assert(
            check.workerUnchanged &&
                check.threeUnchanged &&
                check.priorAPKPreserved
        );
        assert.equal(check.webFilesExact, 67);
        assert.equal(sha(fs.readFileSync(root + '/' + p.file)), p.sha256);
        assert(
            smoke.result.ready &&
                smoke.result.end.completed &&
                smoke.result.sceneHookRestored
        );
        assert.equal(smoke.result.end.submissionCount, 1);
        assert(smoke.outside.normalAbsent && smoke.outside.measurementAbsent);
        assert.deepEqual(smoke.errors, []);
        assert.equal(typed.diagnostics.length, 0);
        for (const c of typed.changes) {
            const records = served.filter(
                (s) =>
                    s.kind === 'measurement-bridge' &&
                    s.id === main + '/' + c.file
            );
            assert(records.length > 0);
            assert(records.every((s) => s.sha256 === c.assembledSHA256));
        }
        for (const f of web)
            assert.equal(
                sha(fs.readFileSync(root + '/' + variant + '/dist/' + f.file)),
                f.sha256
            );
        assert(!fs.existsSync(root + '/' + variant + '/unsigned.apk'));
        assert(!fs.existsSync(root + '/' + variant + '/aligned.apk'));
        assert.equal(read(variant + '/web-stage').code, 0);
    }
    assert(read('source-reuse').packaging.onlyFinalBasenameChanged);
    assert.deepEqual(strip(snapshots()), read('preservation-before'));
    assert.equal(
        git('diff', '--name-only', 'HEAD', '--', 'src', 'android'),
        ''
    );
    const prettier = await import('prettier'),
        config = await prettier.resolveConfig(main + '/src/main.ts'),
        esbuild = await import('esbuild');
    const sources = fs.readdirSync(root).filter((f) => f.endsWith('.mjs'));
    for (const file of sources) {
        const raw = fs.readFileSync(root + '/' + file, 'utf8'),
            target = root + '/sources-before-format/' + file;
        fs.mkdirSync(path.dirname(target), { recursive: true });
        if (!fs.existsSync(target))
            fs.writeFileSync(target, raw, { flag: 'wx' });
        const formatted = await prettier.format(raw, {
                ...config,
                filepath: root + '/' + file,
            }),
            opts = { minify: true, format: 'esm', target: 'es2022' };
        assert.equal(
            (await esbuild.transform(raw, opts)).code,
            (await esbuild.transform(formatted, opts)).code
        );
        if (file !== 'finish.mjs')
            assert.equal(
                (await esbuild.transform(fs.readFileSync(target, 'utf8'), opts))
                    .code,
                (await esbuild.transform(formatted, opts)).code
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
                '/outputs/progressive-terrain/normal-measurement-local-2026-10-12/eslint.config.mjs',
            ...sources.map((f) => root + '/' + f),
        ],
        { cwd: root, encoding: 'utf8', windowsHide: true }
    );
    for (const file of fs.readdirSync(root).filter((f) => f.endsWith('.py')))
        execFileSync(
            'python',
            [
                '-c',
                'import ast,sys; ast.parse(open(sys.argv[1],encoding="utf-8").read())',
                root + '/' + file,
            ],
            { windowsHide: true }
        );
    for (const file of [
        documents[1],
        root.slice(main.length + 1) + '/HANDOFF.md',
        root.slice(main.length + 1) + '/PROTOCOL.md',
    ])
        fs.writeFileSync(
            main + '/' + file,
            await prettier.format(fs.readFileSync(main + '/' + file, 'utf8'), {
                ...config,
                filepath: main + '/' + file,
            })
        );
    git('diff', '--check', '--', ...documents);
    save('qualification-prepared', {
        at: new Date().toISOString(),
        checks: {
            twoSignedAPKs: true,
            alignment16KiB: true,
            nativePayloadsExact: true,
            webContentsExact: true,
            packHashExact: true,
            workerAndThreeUnchanged: true,
            priorAPKsPreserved: true,
            minifiedApplicationsBoot: true,
            liveClockCallbackAndRestore: true,
            bridgesAbsentOutsideTest: true,
            bridgeSourcesMatchTypeScript: true,
            formatSemanticEquality: true,
            syntax: true,
            eslint: true,
            pythonSyntax: true,
            fiveWorkspacesPreserved: true,
            productSourcesUnchanged: true,
            temporaryAPKsRemoved: true,
        },
        sources: sources.map((file) => ({
            file,
            sha256: sha(fs.readFileSync(root + '/' + file)),
        })),
        reference: read('reference/packaging'),
        candidate: read('candidate/packaging'),
        nativeAlignmentQualified: false,
        performanceQualified: false,
        phoneAccess: false,
        installed: false,
        installationAuthorized: false,
        pilotAutomatonStillToFinalize: true,
        push: false,
    });
    console.log('Both measurement APKs qualified locally; no installation.');
}
if (process.argv[2] === 'archive') {
    assert(Object.values(read('qualification-prepared').checks).every(Boolean));
    const directory = main + '/' + folder;
    assert(!fs.existsSync(directory));
    fs.mkdirSync(directory, { recursive: true });
    const files = [];
    function walk(dir, rel = '') {
        for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
            const name = rel + e.name;
            if (e.isDirectory()) {
                if (!['dist', 'cache', '__pycache__'].includes(e.name))
                    walk(dir + '/' + e.name, name + '/');
                continue;
            }
            if (
                !/\.(mjs|py|json|md|log)$/.test(name) ||
                name.includes('private')
            )
                continue;
            const raw = fs.readFileSync(dir + '/' + e.name),
                compressed =
                    /\.(json|log)$/.test(name) ||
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
            {
                at: new Date().toISOString(),
                files,
                binariesExcluded: true,
                webDistExcluded: true,
                APKReferences: [
                    read('reference/packaging'),
                    read('candidate/packaging'),
                ],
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
    assert(Object.values(read('qualification-prepared').checks).every(Boolean));
    const before = read('preservation-before');
    assert.equal(
        git('rev-parse', 'HEAD'),
        'e477937f59e381c197f55929650365edb33bb1a5'
    );
    assert.equal(git('diff', '--cached', '--name-only'), '');
    assert.deepEqual(strip(snapshots()), before);
    assert.equal(
        git('diff', '--name-only', 'HEAD', '--', 'src', 'android'),
        ''
    );
    const manifest = readJSON(main + '/' + folder + '/manifest.json');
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
            'test(terrain): package resident-content and window controls for A53 admission'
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
