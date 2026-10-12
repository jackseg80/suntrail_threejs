import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { gzipSync, gunzipSync } from 'node:zlib';
import { format } from 'prettier';
import { transform } from 'esbuild';
import { root, main, modulePath, hash } from './overlay.mjs';
import { extendShadowTargetGuard } from './patch.mjs';
import { patchModule } from '../normal-restore-disposal-local-2026-10-11/patch.mjs';
import { candidateEntries } from '../normal-sampler-pool-local-2026-10-11/prepare.mjs';
import { candidateEntries as rgEntries } from '../normal-rg8-wiring-local-2026-10-11/prepare.mjs';
import { snapshots } from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
const folder = 'docs/research/experiments/normal-rg8-shadows-2026-10-12';
const documents = [
    'docs/research/NORMALES_OMBRES_RESTAURATION_LOCALE_2026-10-12.md',
    'docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md',
];
const read = (file) => JSON.parse(fs.readFileSync(file));
const save = (file, data) =>
    fs.writeFileSync(root + '/' + file, JSON.stringify(data, null, 2) + '\n', {
        flag: 'wx',
    });
const before = read(root + '/preservation-before.json');
const strip = (rows) =>
    rows.map((row) =>
        row.cwd === main
            ? {
                  ...row,
                  status: row.status
                      .split('\n')
                      .filter(
                          (line) =>
                              !documents.some((f) => line.endsWith(' ' + f)) &&
                              !line.includes(' ' + folder + '/')
                      )
                      .join('\n'),
                  files: row.files.filter(
                      (f) =>
                          !documents.includes(f.file) &&
                          !f.file.startsWith(folder + '/')
                  ),
              }
            : row
    );
const git = (...args) =>
    execFileSync(
        'git',
        [
            '-C',
            main,
            '-c',
            'gc.auto=0',
            '-c',
            'maintenance.auto=false',
            ...args,
        ],
        { encoding: 'utf8', windowsHide: true }
    ).trim();
if (process.argv[2] === 'qualify') {
    assert(!fs.existsSync(root + '/qualification-final.json'));
    assert.deepEqual(
        before,
        read(
            main +
                '/outputs/progressive-terrain/normal-rg8-android-prepared-2026-10-12/preservation-after-commit.json'
        )
    );
    assert.deepEqual(strip(snapshots()), before);
    assert.equal(candidateEntries().size, 1);
    assert.equal(rgEntries().size, 7);
    const inputs = [];
    for (const pin of read(
        main +
            '/outputs/progressive-terrain/normal-sampler-pool-local-2026-10-11/review.json'
    ).inputs) {
        assert.equal(hash(fs.readFileSync(pin.file)), pin.sha256);
        inputs.push(pin);
    }
    const original = fs.readFileSync(modulePath, 'utf8'),
        patched = extendShadowTargetGuard(patchModule(original));
    const q = read(root + '/shadows-v5/qualification.json');
    assert.deepEqual(q.checks, [314, 314, 315, 70]);
    assert.equal(q.cycles, 16);
    assert.equal(q.frameParityPairs, 11);
    assert.deepEqual(q.completeDeleteErrors, [85, 85, 0, 0]);
    assert.deepEqual(q.shadowDeleteErrors, [10, 10, 0, 0]);
    assert.deepEqual(q.normalRetainedBytes, [2621440, 0, 0, 0]);
    const extended = q.served.filter((p) => p.kind === 'extended-shadow-guard');
    assert.equal(extended.length, 2);
    assert(extended.every((p) => p.sha256 === hash(patched)));
    let maxCollectorMs = 0,
        maxJournalMs = 0;
    for (const name of ['reference', 'prepared', 'candidate', 'ordinary']) {
        const result = read(root + '/shadows-v5/' + name + '-results.json');
        assert(result.checks.every((c) => c.passed));
        assert.deepEqual(result.errors, []);
        assert.deepEqual(result.consoleErrors, []);
        assert.deepEqual(result.external, []);
        const invalid = result.shadowTeardown.filter((e) => e.error !== 0);
        assert(invalid.every((e) => e.error === 1282 && !e.current));
        if (name === 'candidate' || name === 'ordinary')
            assert.equal(invalid.length, 0);
        for (const row of result.rows) {
            assert.equal(row.shadowChangedPixels, 149);
            assert.equal(row.released.rendererTextures, 3);
            maxJournalMs = Math.max(maxJournalMs, row.instrumentationMs);
            for (const stage of [
                'loaded',
                'afterRestore',
                'evicted',
                'afterFirst',
                'lastOwner',
                'released',
            ])
                maxCollectorMs = Math.max(
                    maxCollectorMs,
                    row[stage].collectorMs
                );
        }
    }
    assert(maxCollectorMs <= 5 && maxJournalMs <= 5);
    const active = fs.readdirSync(root).filter((f) => f.endsWith('.mjs'));
    const canonical = async (source) =>
        (
            await transform(source, {
                loader: 'js',
                format: 'esm',
                target: 'esnext',
                minifySyntax: true,
                minifyWhitespace: true,
                legalComments: 'none',
            })
        ).code;
    for (const file of active) {
        const source = fs.readFileSync(root + '/' + file, 'utf8');
        const formatted = await format(source, {
            filepath: file,
            tabWidth: 4,
            singleQuote: true,
            trailingComma: 'es5',
        });
        assert.equal(
            hash(await canonical(source)),
            hash(await canonical(formatted))
        );
        fs.writeFileSync(root + '/' + file, formatted);
        if (fs.existsSync(root + '/shadows-v5/' + file))
            assert.equal(
                hash(
                    await canonical(
                        fs.readFileSync(root + '/shadows-v5/' + file, 'utf8')
                    )
                ),
                hash(await canonical(formatted)),
                file
            );
    }
    for (const file of [
        root + '/HANDOFF.md',
        ...documents.map((f) => main + '/' + f),
    ])
        fs.writeFileSync(
            file,
            await format(fs.readFileSync(file, 'utf8'), {
                filepath: file,
                tabWidth: 4,
                singleQuote: true,
                trailingComma: 'es5',
            })
        );
    const quality = [];
    const check = (label, args) => {
        const result = spawnSync(process.execPath, args, {
            cwd: root,
            encoding: 'utf8',
            windowsHide: true,
            timeout: 30000,
        });
        quality.push({
            label,
            status: result.status,
            error: result.error?.message ?? null,
            stdout: result.stdout,
            stderr: result.stderr,
        });
        if (result.status !== 0) {
            save('quality-failure-' + Date.now() + '.json', quality);
            assert.fail(label);
        }
    };
    for (const file of active)
        check('node ' + file, ['--check', root + '/' + file]);
    check('target prettier', [
        main + '/node_modules/prettier/bin/prettier.cjs',
        '--check',
        ...active.map((f) => root + '/' + f),
        root + '/HANDOFF.md',
        ...documents.map((f) => main + '/' + f),
    ]);
    check('target eslint', [
        main + '/node_modules/eslint/bin/eslint.js',
        '--config',
        root + '/eslint.config.mjs',
        ...active.map((f) => root + '/' + f),
    ]);
    save('quality.json', quality);
    git(
        'diff',
        '--exit-code',
        '17ecefcb63a95f4e632809bb98451250d58d61a2',
        'HEAD',
        '--',
        'src'
    );
    git('diff', '--exit-code', '--', 'src');
    save('qualification-final.json', {
        at: new Date().toISOString(),
        checks: {
            renderAndOwnershipContracts1013: true,
            pixelPairs11Exact: true,
            normalRetentionEliminated: true,
            geometryHandlesReleased: true,
            teardownErrorsZeroInRepairedCandidate: true,
            ordinaryCyclePass: true,
            exactGuardSitesPinned: true,
            currentSourcesEquivalentToConsumed: true,
            targetQuality: true,
            fiveWorkspacesPreserved: true,
            sourceAndThreeUnchanged: true,
            noAPKRebuild: true,
            noDeviceAccess: true,
        },
        inputPins: inputs,
        sourcePins: active.map((file) => ({
            file,
            sha256: hash(fs.readFileSync(root + '/' + file)),
        })),
        documentPins: documents.map((file) => ({
            file,
            sha256: hash(fs.readFileSync(main + '/' + file)),
        })),
        normalRetainedBytes: q.normalRetainedBytes,
        completeDeleteErrors: q.completeDeleteErrors,
        maxCollectorMs,
        maxJournalMs,
        existingAPKsContainNewGuards: false,
        nativeQualified: false,
        userInstruction: 'stay local',
        push: false,
    });
    assert(!fs.existsSync(main + '/' + folder));
    const files = fs
        .readdirSync(root)
        .filter((f) => /\.(mjs|json|log|md|html)$/.test(f));
    for (const attempt of [
        'shadows-v1',
        'shadows-v2',
        'shadows-v3',
        'shadows-v4',
        'shadows-v5',
    ])
        for (const file of fs.readdirSync(root + '/' + attempt))
            files.push(attempt + '/' + file);
    const manifest = [];
    for (const source of files.sort()) {
        const raw = fs.readFileSync(root + '/' + source),
            compressed =
                source.startsWith('shadows-v') || /\.(json|log)$/.test(source),
            file = source + (compressed ? '.gz' : ''),
            stored = compressed ? gzipSync(raw, { level: 9 }) : raw;
        if (compressed) assert.deepEqual(gunzipSync(stored), raw);
        fs.mkdirSync(path.dirname(main + '/' + folder + '/' + file), {
            recursive: true,
        });
        fs.writeFileSync(main + '/' + folder + '/' + file, stored, {
            flag: 'wx',
        });
        manifest.push({
            file,
            source,
            sha256: hash(stored),
            rawSHA256: hash(raw),
            bytes: stored.length,
            rawBytes: raw.length,
            encoding: compressed ? 'gzip' : 'plain',
        });
    }
    fs.writeFileSync(
        main + '/' + folder + '/manifest.json',
        JSON.stringify(manifest, null, 2) + '\n',
        { flag: 'wx' }
    );
    const archiveBytes =
        manifest.reduce((n, p) => n + p.bytes, 0) +
        fs.statSync(main + '/' + folder + '/manifest.json').size;
    assert(archiveBytes < 1024 * 1024);
    assert.deepEqual(strip(snapshots()), before);
    console.log(
        JSON.stringify({
            archiveFiles: manifest.length,
            archiveBytes,
            rawBytes: manifest.reduce((n, p) => n + p.rawBytes, 0),
            checks: 1013,
            pairs: 11,
            readyToCommit: true,
        })
    );
} else if (process.argv[2] === 'commit') {
    const q = read(root + '/qualification-final.json');
    assert(Object.values(q.checks).every((v) => v === true));
    for (const pin of q.inputPins)
        assert.equal(hash(fs.readFileSync(pin.file)), pin.sha256);
    for (const pin of q.sourcePins)
        assert.equal(hash(fs.readFileSync(root + '/' + pin.file)), pin.sha256);
    for (const pin of q.documentPins)
        assert.equal(hash(fs.readFileSync(main + '/' + pin.file)), pin.sha256);
    const manifest = read(main + '/' + folder + '/manifest.json');
    for (const p of manifest)
        assert.equal(
            hash(fs.readFileSync(main + '/' + folder + '/' + p.file)),
            p.sha256
        );
    const owned = [
        ...documents,
        folder + '/manifest.json',
        ...manifest.map((p) => folder + '/' + p.file),
    ].sort();
    assert.deepEqual(strip(snapshots()), before);
    assert.equal(git('diff', '--cached', '--name-only'), '');
    git('add', '-f', '--', ...owned);
    assert.deepEqual(
        git('diff', '--cached', '--name-only').split('\n').sort(),
        owned
    );
    git('diff', '--cached', '--check');
    const result = git(
        'commit',
        '-m',
        'test(terrain): qualify scoped shadow and geometry cleanup guards'
    );
    const head = git('rev-parse', 'HEAD'),
        after = snapshots();
    assert.deepEqual(
        after,
        before.map((row) => (row.cwd === main ? { ...row, head } : row))
    );
    save('preservation-after-commit.json', after);
    save('commit-receipt.json', {
        at: new Date().toISOString(),
        head,
        result,
        owned,
        indexEmpty: true,
        fiveWorkspacesPreserved: true,
        push: false,
    });
    console.log(
        JSON.stringify({
            head,
            files: owned.length,
            indexEmpty: true,
            fiveWorkspacesPreserved: true,
            push: false,
        })
    );
} else assert.fail('Choose qualify or commit');
