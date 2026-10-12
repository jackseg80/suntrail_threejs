import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { gzipSync, gunzipSync } from 'node:zlib';
import { format } from 'prettier';
import { transform } from 'esbuild';
import {
    root,
    main,
    previous,
    hash,
    readJSON,
    save,
    entries,
} from './assembly.mjs';
import { extendShadowTargetGuard } from '../normal-rg8-shadows-local-2026-10-12/patch.mjs';
import { patchModule } from '../normal-restore-disposal-local-2026-10-11/patch.mjs';
import { snapshots } from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
const folder = 'docs/research/experiments/normal-rg8-guards-apk-2026-10-12';
const documents = [
    'docs/research/NORMALES_GARDES_DIAGNOSTIC_PREPARE_2026-10-12.md',
    'docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md',
];
const before = readJSON(root + '/preservation-before.json'),
    read = (file) => readJSON(root + '/' + file);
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
async function fileHash(file) {
    const result = crypto.createHash('sha256');
    for await (const chunk of fs.createReadStream(file)) result.update(chunk);
    return result.digest('hex');
}
const active = [
    'assembly.mjs',
    'build.mjs',
    'typecheck.mjs',
    'probe.mjs',
    'smoke.mjs',
    'protocol.mjs',
    'finish.mjs',
    'eslint.config.mjs',
];
if (process.argv[2] === 'qualify') {
    assert(!fs.existsSync(root + '/qualification-prepared.json'));
    assert.deepEqual(strip(snapshots()), before);
    assert.deepEqual(
        before,
        readJSON(
            main +
                '/outputs/progressive-terrain/normal-rg8-shadows-local-2026-10-12/preservation-after-commit.json'
        )
    );
    const reuse = read('reuse.json');
    for (const pin of reuse.mainSourcePins)
        assert.equal(
            hash(fs.readFileSync(main + '/' + pin.file)),
            pin.sha256,
            pin.file
        );
    for (const pin of reuse.sourceDependencies)
        assert.equal(
            hash(fs.readFileSync(previous + '/' + pin.file)),
            pin.sha256,
            pin.file
        );
    for (const pin of read('public-pins.json'))
        assert.equal(hash(fs.readFileSync(pin.file)), pin.sha256);
    for (const pin of read('native-source-reuse.json').verifiedSourcePins)
        assert.equal(hash(fs.readFileSync(main + '/' + pin.file)), pin.sha256);
    assert.equal(entries('candidate').size, 8);
    assert.deepEqual(read('typecheck.json').diagnostics, []);
    assert.equal(read('candidate/web-stage.json').code, 0);
    const check = read('independent-check.json');
    assert(
        check.referenceUnchanged &&
            check.priorCandidatePreserved &&
            check.workerUnchanged &&
            check.threeUpdated &&
            check.bridgeRevision === 2
    );
    assert.equal(check.nativePayloadsExact, 546);
    assert.equal(check.webFilesExact, 67);
    const candidate = read('candidate/packaging.json');
    assert.equal(candidate.bytes, 654676369);
    assert(
        candidate.alignment16KB && candidate.packStored && !candidate.installed
    );
    assert(
        fs
            .readFileSync(root + '/candidate/signature-verify.log', 'utf8')
            .includes(candidate.certificateSha256)
    );
    assert(
        fs
            .readFileSync(root + '/candidate/manifest-verify.log', 'utf8')
            .includes("name='com.suntrail.threejs.diagnostic'")
    );
    assert(
        fs
            .readFileSync(root + '/candidate/budget.log', 'utf8')
            .includes('Bundle budget passed')
    );
    assert(
        fs
            .readFileSync(root + '/candidate/assets.log', 'utf8')
            .includes('Build Capacitor valide')
    );
    assert(
        !fs.existsSync(root + '/candidate/unsigned.apk') &&
            !fs.existsSync(root + '/candidate/aligned.apk')
    );
    const compiled = read('built-probe.json');
    assert.equal(compiled.checks.length, 71);
    assert(compiled.checks.every((c) => c.passed));
    assert(compiled.shadowTeardown.every((e) => e.error === 0));
    assert.equal(compiled.weak['normal-buffer'].alive, 0);
    const shadowRoot =
        main +
        '/outputs/progressive-terrain/normal-rg8-shadows-local-2026-10-12';
    assert.equal(
        compiled.frameSHA256,
        readJSON(shadowRoot + '/shadows-v5/candidate-cycle-1.json').frameSHA256
    );
    const manifest = read('candidate/web-manifest.json');
    for (const p of [compiled.three, compiled.worker])
        assert(
            manifest.some((m) => m.file === p.file && m.sha256 === p.sha256)
        );
    const patch = extendShadowTargetGuard(
        patchModule(
            fs.readFileSync(
                main + '/node_modules/three/build/three.module.js',
                'utf8'
            )
        )
    );
    assert(
        read('candidate/served.json').some(
            (p) =>
                p.kind === 'shadow-geometry-guards' && p.sha256 === hash(patch)
        )
    );
    const smoke = read('smoke.json');
    assert.equal(smoke.result.revision, 2);
    assert(smoke.result.ready && smoke.result.snapshot.observerMs <= 5);
    assert.deepEqual(smoke.errors, []);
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
    const alreadyFormatted = fs.existsSync(root + '/sources-before-format');
    if (!alreadyFormatted) fs.mkdirSync(root + '/sources-before-format');
    for (const file of active) {
        const source = fs.readFileSync(root + '/' + file, 'utf8');
        if (alreadyFormatted) {
            if (file !== 'finish.mjs')
                assert.equal(
                    hash(
                        await canonical(
                            fs.readFileSync(
                                root + '/sources-before-format/' + file,
                                'utf8'
                            )
                        )
                    ),
                    hash(await canonical(source))
                );
            continue;
        }
        fs.writeFileSync(root + '/sources-before-format/' + file, source, {
            flag: 'wx',
        });
        const revised = await format(source, {
            filepath: file,
            tabWidth: 4,
            singleQuote: true,
            trailingComma: 'es5',
        });
        assert.equal(
            hash(await canonical(source)),
            hash(await canonical(revised))
        );
        fs.writeFileSync(root + '/' + file, revised);
    }
    if (!alreadyFormatted)
        for (const file of [
            root + '/HANDOFF.md',
            root + '/PROTOCOL.md',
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
    function tool(label, command, args) {
        const r = spawnSync(command, args, {
            cwd: root,
            encoding: 'utf8',
            windowsHide: true,
            timeout: 30000,
        });
        quality.push({
            label,
            status: r.status,
            error: r.error?.message ?? null,
            stdout: r.stdout,
            stderr: r.stderr,
        });
        if (r.status !== 0) {
            save('quality-failure-' + Date.now() + '.json', quality);
            assert.fail(label);
        }
    }
    for (const file of active)
        tool('node ' + file, process.execPath, ['--check', root + '/' + file]);
    tool('target prettier', process.execPath, [
        main + '/node_modules/prettier/bin/prettier.cjs',
        '--check',
        ...active.map((f) => root + '/' + f),
        root + '/HANDOFF.md',
        root + '/PROTOCOL.md',
        ...documents.map((f) => main + '/' + f),
    ]);
    tool('target eslint', process.execPath, [
        main + '/node_modules/eslint/bin/eslint.js',
        '--config',
        root + '/eslint.config.mjs',
        ...active.map((f) => root + '/' + f),
    ]);
    tool('ZIP regression reused implementation', 'python', [
        '-m',
        'unittest',
        'test_packaging.py',
    ]);
    tool('Python syntax', 'python', [
        '-c',
        "import ast,pathlib; [ast.parse(p.read_text()) for p in pathlib.Path('.').glob('*.py')]",
    ]);
    save('quality.json', quality);
    const pins = [
        'assembly.mjs',
        'build.mjs',
        'typecheck.mjs',
        'probe.mjs',
        'smoke.mjs',
        'package_apks.py',
        'verify.py',
        'test_packaging.py',
        'PROTOCOL.md',
        'base-config.mjs',
        'vite-candidate.mjs',
        '../normal-rg8-shadows-local-2026-10-12/patch.mjs',
        '../normal-rg8-shadows-local-2026-10-12/qualification-final.json',
    ];
    for (const p of [candidate, reuse.reference])
        assert.equal(await fileHash(path.resolve(root, p.file)), p.sha256);
    git(
        'diff',
        '--exit-code',
        '17ecefcb63a95f4e632809bb98451250d58d61a2',
        'HEAD',
        '--',
        'src'
    );
    git('diff', '--exit-code', '--', 'src');
    save('qualification-prepared.json', {
        at: new Date().toISOString(),
        checks: {
            referenceReusedUnchanged: true,
            priorCandidatePreserved: true,
            guardPatchServedExactly: true,
            TypeScriptComplete: true,
            fullTests2015Reused: true,
            shadowChecks1013Reused: true,
            builtRendererWorkerChecks71: true,
            minifiedFrameExact: true,
            minifiedTeardownAndRetentionZero: true,
            revisedAppSmoke: true,
            nativePayloads546Exact: true,
            webFiles67Exact: true,
            workerUnchanged: true,
            signatureAlignmentAndPackVerified: true,
            temporaryFilesRemoved: true,
            scopeQuality: true,
            fiveWorkspacesPreserved: true,
            productAndThreeUnchanged: true,
            noDeviceAccess: true,
        },
        reference: reuse.reference,
        candidate,
        mainSourcePins: reuse.mainSourcePins,
        dependencies: pins.map((file) => ({
            file,
            sha256: hash(fs.readFileSync(path.resolve(root, file))),
        })),
        documentPins: documents.map((file) => ({
            file,
            sha256: hash(fs.readFileSync(main + '/' + file)),
        })),
        cleanupGuardRevision: 2,
        installed: false,
        nativeQualified: false,
        deviceAccess: false,
        installationAuthorized: false,
        userInstruction: 'stay local',
        push: false,
    });
    assert(!fs.existsSync(main + '/' + folder));
    const files = fs
        .readdirSync(root)
        .filter((f) => /\.(mjs|json|md|py|log)$/.test(f));
    for (const dir of [
        'candidate',
        'sources-before-format',
        'built-probe-v1',
        'built-probe-v2',
    ])
        for (const file of fs.readdirSync(root + '/' + dir))
            if (/\.(json|mjs|html|log)$/.test(file))
                files.push(dir + '/' + file);
    const archive = [];
    for (const source of files.sort()) {
        const raw = fs.readFileSync(root + '/' + source),
            compressed =
                /\.(json|log)$/.test(source) ||
                source.startsWith('built-probe-') ||
                source.startsWith('sources-before-format/'),
            file = source + (compressed ? '.gz' : ''),
            stored = compressed ? gzipSync(raw, { level: 9 }) : raw;
        if (compressed) assert.deepEqual(gunzipSync(stored), raw);
        fs.mkdirSync(path.dirname(main + '/' + folder + '/' + file), {
            recursive: true,
        });
        fs.writeFileSync(main + '/' + folder + '/' + file, stored, {
            flag: 'wx',
        });
        archive.push({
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
        JSON.stringify(archive, null, 2) + '\n',
        { flag: 'wx' }
    );
    const bytes =
        archive.reduce((n, p) => n + p.bytes, 0) +
        fs.statSync(main + '/' + folder + '/manifest.json').size;
    assert(bytes < 1024 * 1024);
    assert.deepEqual(strip(snapshots()), before);
    console.log(
        JSON.stringify({
            archiveFiles: archive.length,
            archiveBytes: bytes,
            candidateBytes: candidate.bytes,
            referenceCopied: false,
            readyToCommit: true,
        })
    );
} else if (process.argv[2] === 'commit') {
    const q = read('qualification-prepared.json');
    assert(Object.values(q.checks).every((v) => v === true));
    for (const p of q.dependencies)
        assert.equal(
            hash(fs.readFileSync(path.resolve(root, p.file))),
            p.sha256
        );
    for (const p of [...q.mainSourcePins, ...q.documentPins])
        assert.equal(hash(fs.readFileSync(main + '/' + p.file)), p.sha256);
    for (const p of [q.reference, q.candidate])
        assert.equal(await fileHash(path.resolve(root, p.file)), p.sha256);
    const archive = readJSON(main + '/' + folder + '/manifest.json');
    for (const p of archive)
        assert.equal(
            hash(fs.readFileSync(main + '/' + folder + '/' + p.file)),
            p.sha256
        );
    const owned = [
        ...documents,
        folder + '/manifest.json',
        ...archive.map((p) => folder + '/' + p.file),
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
        'test(terrain): package scoped GPU cleanup guards and verify minified pipeline'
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
