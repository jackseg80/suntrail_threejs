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
    'docs/research/experiments/normal-canvas-content-local-2026-10-13';
const documents = [
    'docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md',
    'docs/research/NORMALES_CANVAS_CONTENU_LOCAL_2026-10-13.md',
];
const read = (dir, name) =>
    JSON.parse(fs.readFileSync(dir + '/' + name + '.json'));
const save = (file, value) =>
    fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n', {
        flag: 'wx',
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
    const browser = read(root, 'browser');
    assert(browser.externalRequestsBlocked);
    assert.equal(browser.results.length, 2);
    for (const variant of ['reference', 'candidate']) {
        const tested = read(root, 'integration-' + variant),
            typed = read(root, 'typecheck-' + variant),
            b = browser.results.find((r) => r.variant === variant);
        assert(
            tested.success &&
                tested.numPassedTests === 23 &&
                tested.numTotalTests === 23
        );
        assert.deepEqual(typed.diagnostics, []);
        assert.equal(typed.changes.length, 4);
        assert.equal(b.checks.length, 35);
        assert.deepEqual(b.errors, []);
        assert.equal(b.nativeQualified, false);
        assert.equal(b.performanceQualified, false);
        for (const c of typed.changes)
            assert.equal(
                sha(
                    fs.readFileSync(root + '/overlay-' + variant + '/' + c.file)
                ),
                c.assembledSHA256
            );
    }
    const sources = [
        ...fs.readdirSync(root).filter((f) => f.endsWith('.mjs')),
        ...fs
            .readdirSync(root + '/pilot')
            .filter((f) => f.endsWith('.mjs'))
            .map((f) => 'pilot/' + f),
    ];
    const prettier = await import('prettier'),
        esbuild = await import('esbuild'),
        config = await prettier.resolveConfig(main + '/src/main.ts');
    const formatting = [];
    for (const file of sources) {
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
        execFileSync(process.execPath, ['--check', root + '/' + file], {
            windowsHide: true,
        });
        formatting.push({
            file,
            formattedSHA256: sha(formatted),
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
            ...sources.map((f) => root + '/' + f),
        ],
        { encoding: 'utf8', windowsHide: true }
    );
    const tap = execFileSync(
        process.execPath,
        [
            '--test',
            ...fs
                .readdirSync(root + '/pilot')
                .filter((f) => f.endsWith('.test.mjs'))
                .map((f) => root + '/pilot/' + f),
        ],
        { encoding: 'utf8', windowsHide: true, timeout: 30000 }
    );
    assert(
        /# tests 44\b/.test(tap) &&
            /# pass 44\b/.test(tap) &&
            /# fail 0\b/.test(tap)
    );
    fs.writeFileSync(root + '/tests-pilot-qualified.tap', tap);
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
    for (const file of sources) walk(root + '/' + file);
    deps.add(main + '/src/modules/terrain/Tile.ts');
    assert.deepEqual(strip(snapshots()), before);
    assert.equal(
        git('diff', '--name-only', 'HEAD', '--', 'src', 'android'),
        ''
    );
    assert(!fs.existsSync(root + '/pilot/run-1'));
    assert(!fs.existsSync(root + '/pilot/run.mjs'));
    save(root + '/review.json', {
        at: new Date().toISOString(),
        checks: {
            canvasBitmapOffscreenExactPixels: true,
            productFallbackPixelsExact: true,
            mutableCanvasPixelsRecheckedSynchronously: true,
            mutableWitness4MiBBoundaryEnforced: true,
            ownerKindsComparedAcrossPair: true,
            originalContentAndResidencyGatesRetained: true,
            unreadableAndUnsupportedRejected: true,
            early3DEvidenceBeforeContent: true,
            persistenceFailureAborts: true,
            node44: true,
            referenceModulesAndContent23: true,
            candidateModulesAndContent23: true,
            browser35PerVariant: true,
            typeScriptOverlaysUnchangedAndValid: true,
            formatSemanticEquality: true,
            syntax: true,
            eslint: true,
            fiveWorkspacesPreserved: true,
            productSourcesUnchanged: true,
            noNativeEntryPointOrCampaign: true,
        },
        sources: [...new Set([...sources.map((f) => root + '/' + f), ...deps])]
            .sort()
            .map((file) => ({
                file: path.relative(root, file).replaceAll('\\', '/'),
                sha256: sha(fs.readFileSync(file)),
            })),
        phoneAccess: false,
        newAPK: false,
        newTrace: false,
        nativeControlCostQualified: false,
        methodAdmission: false,
        memoryComparisonAdmitted: false,
        performanceQualified: false,
        mutableWitnessLimitBytes: 4 * 1024 * 1024,
        unsupportedA53TypeIdentified: false,
        oldCampaignRetried: false,
        push: false,
    });
    console.log(
        'Canvas reader and persistence qualified locally: 44 Node, 23 module/content per variant, 35 browser per variant.'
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
                !/\.(mjs|py|ts|json|md|tap|log)$/.test(name) ||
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
            'test(terrain): validate canvas fingerprints and early 3D evidence'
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
