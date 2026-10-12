import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url)),
    main = 'D:/Python/suntrail_threejs';
const read = (f) => JSON.parse(fs.readFileSync(root + '/' + f + '.json'));
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const save = (f, v) =>
    fs.writeFileSync(
        root + '/' + f + '.json',
        JSON.stringify(v, null, 2) + '\n',
        { flag: 'wx' }
    );
const sources = [
    'enter-3d.mjs',
    'enter-3d.test.mjs',
    'fixed-view-submission.mjs',
    'fixed-view-submission.test.mjs',
    'submission-guard.test.mjs',
    'prepare-native-v2.mjs',
    'prepare-native-v3.mjs',
    'finish-native.mjs',
    'commit-native.mjs',
    'native-pilot.mjs',
    'device.mjs',
    'preflight.mjs',
    'backup-data.mjs',
    'restore.mjs',
    'coverage.mjs',
    'eslint.config.mjs',
    ...['native-v2', 'native-v3'].flatMap((dir) =>
        fs
            .readdirSync(root + '/' + dir)
            .filter((f) => f.endsWith('.mjs'))
            .map((f) => dir + '/' + f)
    ),
];
if (process.argv[2] === 'qualify') {
    const j = read('native-v3/native-admission');
    assert(j.completed);
    assert.deepEqual(j.failures, []);
    assert.equal(j.results.length, 2);
    assert.equal(j.nativePerformanceQualified, false);
    assert.equal(j.pssMeasured, false);
    assert.equal(j.newTrace, false);
    assert.deepEqual(
        j.results.map((x) => x.variant),
        ['reference', 'candidate']
    );
    assert.deepEqual(j.results[0].physical, j.results[1].physical);
    assert.equal(j.results[0].physical.length, 60);
    for (const x of j.results) {
        assert.deepEqual(x.errors, []);
        assert.equal(x.coverage.length, 2);
        for (const c of x.coverage) {
            assert(c.admitted && c.actualDrawingBuffer && !c.performanceWindow);
            assert.equal(c.ratio, 1);
            assert.equal(c.totalPixels, 414720);
            assert.equal(c.validPixels, c.totalPixels);
            assert(c.elapsedMs < 1500);
        }
        for (const s of [x.before, x.after]) {
            assert.equal(s.normal.active, 60);
            assert.equal(s.normal.loaded, 60);
            assert.equal(s.normal.fading, 0);
            assert(s.normal.observerMs < 5);
            assert.equal(s.renderObservation.rejected, 0);
            assert(s.renderObservation.sceneHookObserved);
            assert.deepEqual(s.renderObservation.lastSubmitted, s.pose);
        }
        for (const k of ['pose', 'origin', 'profile', 'dimensions']) {
            assert.deepEqual(x.before[k], x.after[k]);
            assert.deepEqual(x.before[k], j.results[0].before[k]);
        }
        const prep = read(
            'native-v3/native-' + x.variant + '-before'
        ).afterPreparation;
        assert(
            x.after.renderObservation.submissions >
                prep.renderObservation.submissions
        );
        assert(x.before.renderObservation.submissions > 0);
    }
    for (const dir of ['', 'native-v2/', 'native-v3/']) {
        assert(
            Object.values(read(dir + 'restoration-checks').checks).every(
                Boolean
            )
        );
        assert(read(dir + 'restoration').completed);
    }
    assert(!read('native-admission').completed);
    assert(!read('native-v2/native-admission').completed);
    assert.deepEqual(
        j.results.map((x) => [
            x.before.normal.cache.entries,
            x.after.normal.cache.entries,
        ]),
        [
            [105, 105],
            [84, 104],
        ]
    );
    const prettier = await import('prettier'),
        config = await prettier.resolveConfig(main + '/src/main.ts'),
        esbuild = await import('esbuild');
    for (const file of sources) {
        const original = fs.readFileSync(root + '/' + file, 'utf8'),
            target = root + '/native-sources-before-format/' + file;
        fs.mkdirSync(path.dirname(target), { recursive: true });
        if (!fs.existsSync(target))
            fs.writeFileSync(target, original, { flag: 'wx' });
        const formatted = await prettier.format(original, {
                ...config,
                filepath: root + '/' + file,
            }),
            options = { minify: true, format: 'esm', target: 'es2022' };
        assert.equal(
            (await esbuild.transform(original, options)).code,
            (await esbuild.transform(formatted, options)).code
        );
        assert.equal(
            (await esbuild.transform(fs.readFileSync(target, 'utf8'), options))
                .code,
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
        'docs/research/NORMALES_METHODE_MESURE_A53_2026-10-12.md',
        'outputs/progressive-terrain/normal-measurement-local-2026-10-12/NATIVE_HANDOFF.md',
    ]) {
        fs.writeFileSync(
            main + '/' + file,
            await prettier.format(fs.readFileSync(main + '/' + file, 'utf8'), {
                ...config,
                filepath: main + '/' + file,
            })
        );
    }
    save('qualification-native', {
        at: new Date().toISOString(),
        checks: {
            storedAdmission: true,
            actualSubmissionPose: true,
            physicalInputsMatched: true,
            fullViewportCoverage: true,
            allRestorations: true,
            failedAttemptsRetained: true,
            formatSemanticallyExact: true,
            syntax: true,
            eslint: true,
        },
        priorTests: {
            cameraAndSubmissionCases: 11,
            enter3DCases: 4,
            executedBeforeNative: true,
            unchangedSemantics: true,
        },
        sources: sources.map((file) => ({
            file,
            sha256: sha(fs.readFileSync(root + '/' + file)),
        })),
        cacheResidencyMatched: false,
        performanceQualified: false,
        newPhoneAccess: false,
    });
    console.log(
        'Native evidence and source quality verified; no device access.'
    );
}
if (process.argv[2] === 'archive') {
    assert(Object.values(read('qualification-native').checks).every(Boolean));
    const directory =
        main + '/docs/research/experiments/normal-method-a53-2026-10-12';
    assert(!fs.existsSync(directory));
    fs.mkdirSync(directory, { recursive: true });
    const filesToStore = new Set([
        ...sources,
        'NATIVE_HANDOFF.md',
        'qualification-native.json',
        'native-admission.json',
        'native-reference-install.json',
        'preflight.json',
        'data-backup.json',
        'restoration-checks.json',
        'restoration.json',
        'preservation-after-commit.json',
    ]);
    for (const dir of ['native-v2', 'native-v3'])
        for (const f of fs.readdirSync(root + '/' + dir))
            if (/\.(mjs|json)$/.test(f) && !f.includes('private'))
                filesToStore.add(dir + '/' + f);
    for (const file of sources)
        filesToStore.add('native-sources-before-format/' + file);
    const files = [];
    for (const rel of [...filesToStore].sort()) {
        assert(!rel.includes('private'));
        const raw = fs.readFileSync(root + '/' + rel),
            compressed =
                rel.endsWith('.json') ||
                rel.startsWith('native-sources-before-format/'),
            stored = compressed
                ? zlib.gzipSync(raw, { level: 9, mtime: 0 })
                : raw,
            file = rel + (compressed ? '.gz' : '');
        fs.mkdirSync(path.dirname(directory + '/' + file), { recursive: true });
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
    fs.writeFileSync(
        directory + '/manifest.json',
        JSON.stringify(
            {
                at: new Date().toISOString(),
                files,
                binariesExcluded: true,
                privateFilesExcluded: true,
                priorLocalArchive: 'normal-measurement-local-2026-10-12',
            },
            null,
            2
        ) + '\n',
        { flag: 'wx' }
    );
    save('archive-native-receipt', {
        directory,
        files: files.length,
        bytes: files.reduce((n, f) => n + f.bytes, 0),
    });
    console.log(JSON.stringify(read('archive-native-receipt')));
}
