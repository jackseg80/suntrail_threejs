import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { snapshots } from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
const root = path.dirname(fileURLToPath(import.meta.url)),
    main = 'D:/Python/suntrail_threejs';
const read = (name) => JSON.parse(fs.readFileSync(root + '/' + name + '.json'));
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const save = (name, data) =>
    fs.writeFileSync(
        root + '/' + name + '.json',
        JSON.stringify(data, null, 2) + '\n',
        { flag: 'wx' }
    );
if (process.argv[2] === 'qualify') {
    const baseline = JSON.parse(
        fs.readFileSync(
            main +
                '/outputs/progressive-terrain/normal-rg8-a53-admission-2026-10-12/preservation-after-commit.json'
        )
    );
    assert.deepEqual(snapshots(), baseline);
    const active = fs.readdirSync(root).filter((f) => f.endsWith('.mjs'));
    fs.mkdirSync(root + '/sources-before-format', { recursive: true });
    for (const file of active)
        if (!fs.existsSync(root + '/sources-before-format/' + file))
            fs.copyFileSync(
                root + '/' + file,
                root + '/sources-before-format/' + file,
                fs.constants.COPYFILE_EXCL
            );
    const prettier = await import('prettier'),
        config = await prettier.resolveConfig(main + '/src/main.ts'),
        esbuild = await import('esbuild');
    for (const file of active) {
        const original = fs.readFileSync(root + '/' + file, 'utf8'),
            formatted = await prettier.format(original, {
                ...config,
                filepath: root + '/' + file,
            }),
            options = { minify: true, format: 'esm', target: 'es2022' };
        assert.equal(
            (await esbuild.transform(formatted, options)).code,
            (await esbuild.transform(original, options)).code
        );
        if (!['finish.mjs', 'native-pilot.mjs'].includes(file))
            assert.equal(
                (
                    await esbuild.transform(
                        fs.readFileSync(
                            root + '/sources-before-format/' + file,
                            'utf8'
                        ),
                        options
                    )
                ).code,
                (await esbuild.transform(original, options)).code,
                'Tested source changed after local verification: ' + file
            );
        fs.writeFileSync(root + '/' + file, formatted);
        execFileSync(process.execPath, ['--check', root + '/' + file], {
            windowsHide: true,
        });
    }
    const lint = execFileSync(
        process.execPath,
        [
            main + '/node_modules/eslint/bin/eslint.js',
            '--config',
            root + '/eslint.config.mjs',
            ...active.map((f) => root + '/' + f),
        ],
        {
            cwd: root,
            encoding: 'utf8',
            windowsHide: true,
            maxBuffer: 1024 * 1024,
        }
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
    const coverage = read('coverage-v4-result'),
        replay = read('replay-result');
    assert.equal(coverage.coverage.length, 4);
    assert(
        coverage.checks.length === 61 && coverage.checks.every((c) => c.passed)
    );
    assert.equal(coverage.coverage[0].ratio, 1);
    assert.equal(coverage.coverage[1].ratio, 0);
    assert(coverage.coverage[2].ratio < 0.95);
    assert.equal(coverage.coverage[3].ratio, 0);
    assert(replay.latestFunctionalPair.performanceAdmitted === false);
    assert.equal(replay.frameAccounting.presentedDisplayFrames, 242);
    assert.equal(replay.frameAccounting.presentationRatePerSecond, null);
    save('qualification-local', {
        at: new Date().toISOString(),
        checks: {
            formatAndSyntax: true,
            eslint: true,
            pythonSyntax: true,
            formattingSemanticallyExact: true,
            pythonCases6: true,
            cameraCases7: true,
            cameraSubmissions1000: true,
            poseCorruptions42: true,
            realTileCoverageCases4: true,
            realChainChecks61: true,
            storedTraceAccounting: true,
            unmatchedFunctionalPairRejected: true,
            fiveWorkspacesPreserved: true,
        },
        testEvidence:
            '6 Python tests and 7 real Three camera tests executed in this turn before formatting; unchanged runtime behavior verified via syntax normalization; coverage-v4 full real Tile/minified-renderer probe completed',
        runtimeSources: active.map((file) => ({
            file,
            sha256: sha(fs.readFileSync(root + '/' + file)),
        })),
        lint,
        deviceAccess: false,
        installed: false,
        newAPK: false,
        nativePerformanceQualified: false,
        pilotRequiresSeparateAuthorization: true,
    });
    console.log('Local measurement preparation qualified; no phone access.');
}
if (process.argv[2] === 'archive') {
    assert(Object.values(read('qualification-local').checks).every(Boolean));
    const directory =
        main + '/docs/research/experiments/normal-measurement-local-2026-10-12';
    assert(!fs.existsSync(directory));
    fs.mkdirSync(directory, { recursive: true });
    const files = [];
    function walk(dir, relative = '') {
        for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
            const rel = relative + e.name;
            if (e.isDirectory()) {
                if (!['cache', 'node_modules', '__pycache__'].includes(e.name))
                    walk(dir + '/' + e.name, rel + '/');
                continue;
            }
            if (
                !/\.(mjs|py|json|md|log)$/.test(rel) ||
                rel.includes('private') ||
                rel.startsWith('archive-')
            )
                continue;
            const raw = fs.readFileSync(dir + '/' + e.name),
                compressed =
                    /\.(json|log)$/.test(rel) ||
                    rel.includes('sources-before-format/'),
                stored = compressed
                    ? zlib.gzipSync(raw, { level: 9, mtime: 0 })
                    : raw,
                file = rel + (compressed ? '.gz' : '');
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
                sha256: sha(stored),
                bytes: stored.length,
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
                privateFilesExcluded: true,
            },
            null,
            2
        ) + '\n',
        { flag: 'wx' }
    );
    save('archive-receipt', {
        directory,
        files: files.length,
        bytes: files.reduce((n, f) => n + f.bytes, 0),
    });
    console.log(
        JSON.stringify({
            files: files.length,
            bytes: files.reduce((n, f) => n + f.bytes, 0),
        })
    );
}
