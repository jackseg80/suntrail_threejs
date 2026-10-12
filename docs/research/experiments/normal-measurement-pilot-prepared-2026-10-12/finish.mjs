import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import zlib from 'node:zlib';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { snapshots } from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
const root = path.dirname(fileURLToPath(import.meta.url)),
    main = 'D:/Python/suntrail_threejs';
const folder =
    'docs/research/experiments/normal-measurement-pilot-prepared-2026-10-12';
const documents = [
    'docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md',
    'docs/research/NORMALES_PILOTE_CONTROLES_PREPARATION_2026-10-12.md',
];
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
async function hash(file) {
    const h = crypto.createHash('sha256');
    for await (const b of fs.createReadStream(file)) h.update(b);
    return h.digest('hex');
}
const read = (name) => JSON.parse(fs.readFileSync(root + '/' + name + '.json'));
const save = (name, value) =>
    fs.writeFileSync(
        root + '/' + name + '.json',
        JSON.stringify(value, null, 2) + '\n',
        { flag: 'wx' }
    );
const own = (file) => documents.includes(file) || file.startsWith(folder + '/');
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
const previous = JSON.parse(
    fs.readFileSync(
        root +
            '/../normal-measurement-apks-2026-10-12/preservation-after-commit.json'
    )
);
if (process.argv[2] === 'qualify') {
    assert(
        !fs.existsSync(root + '/run-1'),
        'No native pilot in local qualification'
    );
    assert.deepEqual(strip(snapshots()), previous);
    assert.equal(
        git('diff', '--name-only', 'HEAD', '--', 'src', 'android'),
        ''
    );
    if (!fs.existsSync(root + '/preservation-before.json'))
        save('preservation-before', previous);
    else assert.deepEqual(read('preservation-before'), previous);
    const prettier = await import('prettier'),
        esbuild = await import('esbuild');
    const config = await prettier.resolveConfig(main + '/src/main.ts');
    const files = fs.readdirSync(root).filter((f) => f.endsWith('.mjs'));
    for (const file of files) {
        const raw = fs.readFileSync(root + '/' + file, 'utf8');
        fs.mkdirSync(root + '/sources-before-format', { recursive: true });
        if (!fs.existsSync(root + '/sources-before-format/' + file))
            fs.writeFileSync(root + '/sources-before-format/' + file, raw, {
                flag: 'wx',
            });
        const formatted = await prettier.format(raw, {
            ...config,
            filepath: root + '/' + file,
        });
        const options = { minify: true, format: 'esm', target: 'es2022' };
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
            ...files.map((f) => root + '/' + f),
        ],
        { encoding: 'utf8', windowsHide: true, cwd: root }
    );
    const tests = execFileSync(
        process.execPath,
        [
            '--test',
            ...['pilot.test.mjs', 'native.test.mjs', 'trace.test.mjs'].map(
                (f) => root + '/' + f
            ),
        ],
        { encoding: 'utf8', windowsHide: true, timeout: 30000 }
    );
    fs.writeFileSync(root + '/tests-node.tap', tests, { flag: 'wx' });
    assert(
        /# tests 33\b/.test(tests) &&
            /# pass 33\b/.test(tests) &&
            /# fail 0\b/.test(tests)
    );
    const python = spawnSync(
        'python',
        ['-m', 'unittest', '-v', 'test_analyze.py'],
        { encoding: 'utf8', windowsHide: true, cwd: root, timeout: 30000 }
    );
    fs.writeFileSync(
        root + '/tests-python.log',
        (python.stdout ?? '') + (python.stderr ?? ''),
        { flag: 'wx' }
    );
    assert.equal(python.status, 0);
    assert(/Ran 5 tests/.test(python.stderr) && /\nOK\s*$/.test(python.stderr));
    const pyFiles = fs.readdirSync(root).filter((f) => f.endsWith('.py'));
    for (const file of pyFiles)
        execFileSync(
            'python',
            [
                '-c',
                'import ast,sys; ast.parse(open(sys.argv[1],encoding="utf-8").read())',
                root + '/' + file,
            ],
            { windowsHide: true }
        );
    const q = JSON.parse(
        fs.readFileSync(
            root +
                '/../normal-measurement-apks-2026-10-12/qualification-prepared.json'
        )
    );
    assert(Object.values(q.checks).every((v) => v === true));
    for (const p of [q.reference, q.candidate])
        assert.equal(
            await hash(
                root + '/../normal-measurement-apks-2026-10-12/' + p.file
            ),
            p.sha256
        );
    const provenance = read('helper-provenance');
    for (const row of provenance.files) {
        assert.equal(
            await hash(path.resolve(root, '..', row.source)),
            row.originalSHA256
        );
        row.preparedSHA256 = await hash(root + '/' + row.file);
    }
    save('helper-provenance-final', provenance);
    const dependencies = [
        '../normal-measurement-local-2026-10-12/enter-3d.mjs',
        '../normal-measurement-local-2026-10-12/fixed-view-submission.mjs',
        '../normal-measurement-local-2026-10-12/coverage.mjs',
        '../normal-residency-local-2026-10-12/residency.mjs',
        '../normal-content-local-2026-10-12/content.mjs',
        '../normal-window-local-2026-10-12/collector.mjs',
        '../normal-window-local-2026-10-12/window-runtime.mjs',
        '../normal-window-local-2026-10-12/alignment.py',
        '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs',
        '../normal-measurement-apks-2026-10-12/qualification-prepared.json',
        '../solar-envelope-measurement-a53-2026-10-09/trace_processor_shell.exe',
    ];
    const sources = [];
    for (const file of [...files, ...pyFiles, ...dependencies])
        sources.push({ file, sha256: await hash(path.resolve(root, file)) });
    assert.equal(
        sources.at(-1).sha256,
        'adfa6bad3d72be3ba9b83fa2b17b69fa13b3ab1cad0f42e52b86188bd5f0f997'
    );
    assert.deepEqual(strip(snapshots()), previous);
    save('qualification', {
        at: new Date().toISOString(),
        checks: {
            nodeCases33: true,
            pythonCases5: true,
            formatSemanticEquality: true,
            syntax: true,
            eslint: true,
            helperDependenciesPinned: true,
            twoPriorAPKsExact: true,
            fiveWorkspacesPreserved: true,
            productSourcesUnchanged: true,
            noNativeExecution: true,
        },
        sources,
        reference: q.reference,
        candidate: q.candidate,
        phoneAccess: false,
        installed: false,
        newTrace: false,
        performanceQualified: false,
        nativeAlignmentQualified: false,
        memoryComparisonAdmitted: false,
        push: false,
    });
    console.log('Qualified locally: 33 Node + 5 Python cases; no device call.');
}
if (process.argv[2] === 'archive') {
    assert(
        Object.values(read('qualification').checks).every((v) => v === true)
    );
    const target = main + '/' + folder;
    assert(!fs.existsSync(target));
    fs.mkdirSync(target, { recursive: true });
    const records = [];
    function walk(dir, rel = '') {
        for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
            const name = rel + e.name;
            if (e.isDirectory()) {
                if (e.name === 'sources-before-format')
                    walk(dir + '/' + e.name, name + '/');
                continue;
            }
            if (
                !/\.(mjs|py|json|md|log|tap)$/.test(name) ||
                name.includes('private')
            )
                continue;
            const raw = fs.readFileSync(dir + '/' + e.name),
                compressed =
                    /\.(json|log|tap)$/.test(name) ||
                    name.startsWith('sources-before-format/');
            const stored = compressed
                    ? zlib.gzipSync(raw, { level: 9, mtime: 0 })
                    : raw,
                file = name + (compressed ? '.gz' : '');
            fs.mkdirSync(path.dirname(target + '/' + file), {
                recursive: true,
            });
            fs.writeFileSync(target + '/' + file, stored, { flag: 'wx' });
            assert.equal(
                sha(compressed ? zlib.gunzipSync(stored) : stored),
                sha(raw)
            );
            records.push({
                file,
                bytes: stored.length,
                sha256: sha(stored),
                rawSHA256: sha(raw),
            });
        }
    }
    walk(root);
    fs.writeFileSync(
        target + '/manifest.json',
        JSON.stringify(
            {
                files: records,
                binariesAndPrivateDataExcluded: true,
                nativeRunExcluded: true,
            },
            null,
            2
        ) + '\n',
        { flag: 'wx' }
    );
    save('archive-receipt', {
        files: records.length,
        bytes: records.reduce((n, f) => n + f.bytes, 0),
    });
}
if (process.argv[2] === 'commit') {
    assert(
        Object.values(read('qualification').checks).every((v) => v === true)
    );
    assert.equal(git('rev-parse', 'HEAD'), previous[0].head);
    assert.equal(git('diff', '--cached', '--name-only'), '');
    assert.deepEqual(strip(snapshots()), previous);
    const manifest = JSON.parse(
        fs.readFileSync(main + '/' + folder + '/manifest.json')
    );
    for (const f of manifest.files) {
        const raw = fs.readFileSync(main + '/' + folder + '/' + f.file);
        assert.equal(sha(raw), f.sha256);
        assert.equal(
            sha(f.file.endsWith('.gz') ? zlib.gunzipSync(raw) : raw),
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
        'test(terrain): prepare fail-closed A53 normal-controls pilot'
    );
    const head = git('rev-parse', 'HEAD'),
        after = snapshots();
    assert.deepEqual(after.slice(1), previous.slice(1));
    assert.deepEqual(after[0], { ...previous[0], head });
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
    console.log(
        JSON.stringify({
            head,
            files: files.length,
            foreignWorkspacesPreserved: true,
            push: false,
        })
    );
}
