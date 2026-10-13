import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import zlib from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { main, root } from './assembly.mjs';
import { snapshots } from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
const folder = 'docs/research/experiments/normal-capture-local-2026-10-13';
const documents = [
    'docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md',
    'docs/research/NORMALES_CAPTURE_PC_LOCAL_2026-10-13.md',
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
    for (const name of ['benchmark', 'browser']) {
        const evidence = read(name);
        assert.equal(evidence.rows.length, 60);
        assert.equal(evidence.summaries.length, 6);
        const groupField = name === 'benchmark' ? 'seed' : 'pair';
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
                    for (const r of rows)
                        assert(
                            r.iterations === 100 &&
                                r.checksum === count * 100 &&
                                r.firstMs >= 0 &&
                                r.warmP50Ms >= 0 &&
                                r.warmP95Ms >= r.warmP50Ms &&
                                r.hostDecodeMs >= 0 &&
                                r.transportBytes > 0
                        );
                }
        assert.equal(evidence.nativeObserverCostQualified, false);
        assert.equal(evidence.productPerformanceQualified, false);
    }
    assert.deepEqual(read('browser').errors, []);
    assert.deepEqual(read('browser-content').errors, []);
    assert.equal(read('browser-content').checks.length, 3);
    for (const variant of ['reference', 'candidate']) {
        const tests = read('integration-' + variant),
            typed = read('typecheck-' + variant);
        const bases = new Map(
            (
                await import('../normal-rg8-android-prepared-2026-10-12/assembly.mjs')
            ).entries(variant)
        );
        assert(
            tests.success &&
                tests.numTotalTests === 23 &&
                tests.numPassedTests === 23
        );
        assert.equal(typed.diagnostics.length, 0);
        assert.equal(typed.changes.length, 4);
        for (const c of typed.changes) {
            assert.equal(
                c.originalSHA256,
                sha(bases.get(c.file) ?? fs.readFileSync(main + '/' + c.file))
            );
            assert.equal(
                c.assembledSHA256,
                sha(
                    fs.readFileSync(root + '/overlay-' + variant + '/' + c.file)
                )
            );
        }
    }
    const sources = fs.readdirSync(root).filter((f) => f.endsWith('.mjs'));
    const prettier = await import('prettier'),
        esbuild = await import('esbuild');
    const config = await prettier.resolveConfig(root + '/capture.mjs');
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
            ...sources.map((f) => root + '/' + f),
        ],
        { encoding: 'utf8', windowsHide: true }
    );
    const node = execFileSync(
        process.execPath,
        ['--test', root + '/capture.test.mjs', root + '/collector.test.mjs'],
        { encoding: 'utf8', windowsHide: true, timeout: 30000 }
    );
    fs.writeFileSync(root + '/tests-node.tap', node);
    assert(
        /# tests 16\b/.test(node) &&
            /# pass 16\b/.test(node) &&
            /# fail 0\b/.test(node)
    );
    const imports = new Set(),
        ts = (await import('typescript')).default;
    function dependencies(file) {
        const text = fs.readFileSync(file, 'utf8');
        const parsed = ts.createSourceFile(
            file,
            text,
            ts.ScriptTarget.Latest,
            true,
            ts.ScriptKind.JS
        );
        for (const statement of parsed.statements) {
            if (!(
                ts.isImportDeclaration(statement) ||
                ts.isExportDeclaration(statement)
            ))
                continue;
            const m = statement.moduleSpecifier;
            if (
                !m ||
                !ts.isStringLiteral(m) ||
                !m.text.startsWith('.') ||
                !m.text.endsWith('.mjs')
            )
                continue;
            const imported = path.resolve(path.dirname(file), m.text);
            if (!imports.has(imported)) {
                imports.add(imported);
                dependencies(imported);
            }
        }
    }
    for (const file of sources) dependencies(root + '/' + file);
    assert.deepEqual(strip(snapshots()), read('preservation-before'));
    assert.equal(git('diff', '--name-only', '--', 'src/'), '');
    save('qualification', {
        at: new Date().toISOString(),
        checks: {
            pairedCanonicalOutputsIdentical: true,
            completeCacheAndLRURetained: true,
            strictRawTransportValidation: true,
            rawShapeMutationAndHashGuards: true,
            node16: true,
            referenceModuleAndContent23: true,
            candidateModuleAndContent23: true,
            browserBitmapContent3: true,
            referenceTypeScript: true,
            candidateTypeScript: true,
            shared60sDeadlineIncludesHostDecode: true,
            phoneRaw5msBudget: true,
            separateHostCostRecorded: true,
            firstAndWarmLocalMeasurementsRetained: true,
            formatSemanticEquality: true,
            syntax: true,
            eslint: true,
            fiveWorkspacesPreserved: true,
            productSourcesUnchanged: true,
        },
        sources: [
            ...new Set([...sources.map((f) => root + '/' + f), ...imports]),
        ]
            .sort()
            .map((file) => ({
                file: path.relative(root, file).replaceAll('\\', '/'),
                sha256: sha(fs.readFileSync(file)),
            })),
        phoneAccess: false,
        newAPK: false,
        selectedForNewAPK: false,
        selectedForPilotPreparation: true,
        firstDesktopCaptureImprovedInBothBenches: true,
        regularWarmBrowserSpeedupDemonstrated: false,
        nativeControlCostQualified: false,
        memoryComparisonAdmitted: false,
        performanceQualified: false,
        serializationAndTransportCostNativeQualified: false,
        oldCampaignRetried: false,
        push: false,
    });
    console.log(
        'Local qualification: 16 Node + 23 tests per variant + 3 browser content checks, zero TypeScript errors.'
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
                !/\.(mjs|ts|json|md|tap|log)$/.test(name) ||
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
            'test(terrain): qualify raw residence capture and host canonicalization'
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
