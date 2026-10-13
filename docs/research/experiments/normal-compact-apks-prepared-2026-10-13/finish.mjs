import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import zlib from 'node:zlib';
import { execFileSync, spawnSync } from 'node:child_process';
import { main, root, readJSON } from './assembly.mjs';
import { snapshots } from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
const folder =
    'docs/research/experiments/normal-compact-apks-prepared-2026-10-13';
const documents = [
    'docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md',
    'docs/research/NORMALES_APK_TEMOINS_COMPACTS_PREPARES_2026-10-13.md',
];
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
async function hash(file) {
    const h = crypto.createHash('sha256');
    for await (const b of fs.createReadStream(file)) h.update(b);
    return h.digest('hex');
}
const read = (name) => readJSON(root + '/' + name + '.json');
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
const sourceFiles = () => [
    ...fs.readdirSync(root).filter((f) => /\.(mjs|py)$/.test(f)),
    ...fs
        .readdirSync(root + '/pilot')
        .filter((f) => /\.(mjs|py)$/.test(f))
        .map((f) => 'pilot/' + f),
];
if (process.argv[2] === 'qualify') {
    assert(
        !fs.existsSync(root + '/pilot/run-1'),
        'No native execution allowed during local qualification'
    );
    const independent = read('independent-check'),
        readiness = root + '/../normal-compact-witness-local-2026-10-13';
    const prior = readJSON(readiness + '/review.json');
    assert(Object.values(prior.checks).every((v) => v === true));
    for (const p of prior.sources)
        assert.equal(await hash(path.resolve(readiness, p.file)), p.sha256);
    const oldAPKRoot = root + '/../normal-canvas-apks-prepared-2026-10-13',
        oldAPKq = readJSON(oldAPKRoot + '/qualification-prepared.json');
    const priorAPKs = [];
    for (const p of [oldAPKq.reference, oldAPKq.candidate]) {
        assert.equal(await hash(oldAPKRoot + '/' + p.file), p.sha256);
        priorAPKs.push({ file: p.file, sha256: p.sha256 });
    }
    for (const variant of ['reference', 'candidate']) {
        const p = read(variant + '/packaging'),
            web = read(variant + '/web-manifest'),
            smoke = read('smoke-' + variant),
            served = read(variant + '/served');
        const check = independent.variants.find((v) => v.variant === variant),
            typed = readJSON(readiness + '/typecheck-' + variant + '.json');
        assert(p.packStored && p.alignment16KB && !p.installed);
        assert.equal(p.nativePayloadsIdenticalToDonor, 546);
        assert.equal(p.webFilesVerified, 68);
        assert(
            check.workerUnchanged &&
                check.threeUnchanged &&
                check.priorAPKPreserved
        );
        assert.equal(check.webFilesExact, 68);
        assert.equal(await hash(root + '/' + p.file), p.sha256);
        assert.equal(typed.diagnostics.length, 0);
        for (const c of typed.changes) {
            const records = served.filter(
                (s) =>
                    s.kind === 'compact-witness-bridge' &&
                    s.id === main + '/' + c.file
            );
            assert(records.length > 0);
            assert(
                records.every((s) => s.sha256 === c.assembledSHA256),
                'TypeScript/web assembly mismatch: ' + c.file
            );
        }
        for (const f of web)
            assert.equal(
                await hash(root + '/' + variant + '/dist/' + f.file),
                f.sha256
            );
        const license = web.find(
            (f) => f.file === 'diagnostic/SMITHY_LICENSE.txt'
        );
        assert(
            license &&
                license.sha256 ===
                    sha(fs.readFileSync(readiness + '/SMITHY_LICENSE.txt'))
        );
        const javascript = web
            .filter((f) => f.file.endsWith('.js'))
            .map((f) =>
                fs.readFileSync(
                    root + '/' + variant + '/dist/' + f.file,
                    'utf8'
                )
            )
            .join('\n');
        for (const marker of [
            'image-bitmap',
            'html-canvas',
            'offscreen-canvas',
            'Mutable canvas witness 4MiB bound exceeded',
            'Resident canvas pixels changed during content preparation',
            'rasterOwners',
            'sha256-32',
            'mutableVerificationBytes',
        ])
            assert(
                javascript.includes(marker),
                'Missing compiled canvas contract: ' + marker
            );
        assert.equal(read(variant + '/web-stage').code, 0);
        assert(
            !fs.existsSync(root + '/' + variant + '/unsigned.apk') &&
                !fs.existsSync(root + '/' + variant + '/aligned.apk')
        );
        assert(
            smoke.result.ready &&
                smoke.result.end.completed &&
                smoke.result.sceneHookRestored
        );
        assert.equal(smoke.result.readinessFunction, 'function');
        assert.equal(smoke.result.readiness.residenceAdmitted, false);
        assert.equal(smoke.result.fullSnapshot.schema, 2);
        assert.equal(smoke.result.fullSnapshot.cache.schema, 2);
        assert(smoke.result.hostCanonicalizationPassed);
        assert.equal(smoke.result.end.submissionCount, 1);
        assert(smoke.outside.normalAbsent && smoke.outside.measurementAbsent);
        assert.deepEqual(smoke.errors, []);
    }
    assert(read('source-reuse').packaging.onlyFinalBasenameChanged);
    assert.deepEqual(strip(snapshots()), read('preservation-before'));
    assert.equal(
        git('diff', '--name-only', 'HEAD', '--', 'src', 'android'),
        ''
    );
    const prettier = await import('prettier'),
        esbuild = await import('esbuild'),
        config = await prettier.resolveConfig(main + '/src/main.ts');
    const sources = sourceFiles();
    for (const file of sources.filter((f) => f.endsWith('.mjs'))) {
        const raw = fs.readFileSync(root + '/' + file, 'utf8'),
            target = root + '/sources-before-format/' + file;
        fs.mkdirSync(path.dirname(target), { recursive: true });
        if (!fs.existsSync(target))
            fs.writeFileSync(target, raw, { flag: 'wx' });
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
            ...sources
                .filter((f) => f.endsWith('.mjs'))
                .map((f) => root + '/' + f),
        ],
        { encoding: 'utf8', windowsHide: true }
    );
    const node = execFileSync(
        process.execPath,
        [
            '--test',
            ...[
                'pilot.test.mjs',
                'native.test.mjs',
                'trace.test.mjs',
                'readiness-adapter.test.mjs',
                'capture-readers.test.mjs',
                'persistence.test.mjs',
                'compact-admission.test.mjs',
            ].map((f) => root + '/pilot/' + f),
        ],
        { encoding: 'utf8', windowsHide: true, timeout: 30000 }
    );
    fs.writeFileSync(root + '/tests-pilot.tap', node, { flag: 'wx' });
    assert(
        /# tests 46\b/.test(node) &&
            /# pass 46\b/.test(node) &&
            /# fail 0\b/.test(node)
    );
    const python = spawnSync(
        'python',
        ['-m', 'unittest', '-v', 'test_analyze.py'],
        {
            cwd: root + '/pilot',
            encoding: 'utf8',
            windowsHide: true,
            timeout: 30000,
        }
    );
    fs.writeFileSync(
        root + '/tests-python.log',
        (python.stdout ?? '') + (python.stderr ?? ''),
        { flag: 'wx' }
    );
    assert.equal(python.status, 0);
    assert(/Ran 5 tests/.test(python.stderr) && /\nOK\s*$/.test(python.stderr));
    for (const file of sources.filter((f) => f.endsWith('.py')))
        execFileSync(
            'python',
            [
                '-c',
                'import ast,sys; ast.parse(open(sys.argv[1],encoding="utf-8").read())',
                root + '/' + file,
            ],
            { windowsHide: true }
        );
    const provenance = read('source-provenance');
    for (const p of provenance.files) {
        assert.equal(
            await hash(path.resolve(root, '..', p.source)),
            p.originalSHA256
        );
        p.finalSHA256 = await hash(root + '/' + p.file);
    }
    save('source-provenance-final', provenance);
    save('prior-APKs-preserved', { priorAPKs });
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
    const deps = [
        '../normal-canvas-content-local-2026-10-13/reader.mjs',
        '../normal-canvas-content-local-2026-10-13/content.mjs',
        '../normal-canvas-content-local-2026-10-13/assembly.mjs',
        '../normal-canvas-content-local-2026-10-13/review.json',
        '../normal-capture-local-2026-10-13/capture.mjs',
        '../normal-capture-local-2026-10-13/snapshot.mjs',
        '../normal-capture-local-2026-10-13/decode.mjs',
        '../normal-capture-local-2026-10-13/content.mjs',
        '../normal-capture-local-2026-10-13/collector.mjs',
        '../normal-capture-local-2026-10-13/assembly.mjs',
        '../normal-capture-local-2026-10-13/qualification.json',
        '../normal-readiness-local-2026-10-12/runtime.mjs',
        '../normal-readiness-local-2026-10-12/collector.mjs',
        '../normal-readiness-local-2026-10-12/qualification.json',
        '../normal-measurement-local-2026-10-12/enter-3d.mjs',
        '../normal-measurement-local-2026-10-12/fixed-view-submission.mjs',
        '../normal-measurement-local-2026-10-12/coverage.mjs',
        '../normal-residency-local-2026-10-12/residency.mjs',
        '../normal-content-local-2026-10-12/content.mjs',
        '../normal-window-local-2026-10-12/collector.mjs',
        '../normal-window-local-2026-10-12/alignment.py',
        '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs',
        '../solar-envelope-measurement-a53-2026-10-09/trace_processor_shell.exe',
    ];
    const pins = [];
    for (const p of prior.sources) {
        const file = path
            .relative(root, path.resolve(readiness, p.file))
            .replaceAll('\\', '/');
        assert.equal(await hash(path.resolve(root, file)), p.sha256);
        pins.push({ file, sha256: p.sha256 });
    }
    pins.push({
        file: '../normal-compact-witness-local-2026-10-13/review.json',
        sha256: await hash(readiness + '/review.json'),
    });
    for (const file of [...sources, ...deps])
        pins.push({ file, sha256: await hash(path.resolve(root, file)) });
    assert.equal(
        pins.at(-1).sha256,
        'adfa6bad3d72be3ba9b83fa2b17b69fa13b3ab1cad0f42e52b86188bd5f0f997'
    );
    assert.deepEqual(strip(snapshots()), read('preservation-before'));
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
            readinessAndFullSnapshotWired: true,
            liveClockCallbackAndRestore: true,
            bridgesAbsentOutsideTest: true,
            bridgeSourcesMatchTypeScript: true,
            pilotNode46: true,
            pilotPython5: true,
            formatSemanticEquality: true,
            syntax: true,
            eslint: true,
            pythonSyntax: true,
            fiveWorkspacesPreserved: true,
            productSourcesUnchanged: true,
            temporaryAPKsRemoved: true,
            freshPilotPrepared: true,
            canvasReaderSourcesReused: true,
            compactWitnessSourcesPinned: true,
            finalHashBytesBudgetRetained: true,
            compiledWitnessRepresentationVerified: true,
            hashLicenseIncludedInBothAPKs: true,
            mutableWitness4MiBLimitRetained: true,
            ownerKindsCompared: true,
            early3DEvidencePersisted: true,
            rawSchemaAndCanonicalReconstruction: true,
            hostCostAndTransferRecorded: true,
            shared60sDeadlineRetained: true,
            rawCapture5msBudgetRetained: true,
            contentStatesCanonicalizedBeforeAdmission: true,
        },
        sources: pins,
        reference: read('reference/packaging'),
        candidate: read('candidate/packaging'),
        compiledCanvasContractVerified: true,
        mutableWitnessLimitBytes: 4 * 1024 * 1024,
        mutableWitnessRepresentation: 'sha256-32',
        cumulativeHashLimitBytes: 384 * 1024 * 1024,
        residentReaderTypes: [
            'image-bitmap',
            'html-canvas',
            'offscreen-canvas',
        ],
        installed: false,
        residenceTransportSchema: 2,
        canonicalizationLocation: 'host',
        phoneBudgetScope: 'synchronous-raw-capture',
        nativeSerializationTransferCostQualified: false,
        phoneAccess: false,
        installationAuthorized: false,
        nativeControlCostQualified: false,
        memoryComparisonAdmitted: false,
        performanceQualified: false,
        newTrace: false,
        push: false,
    });
    console.log(
        'Two APKs and fresh pilot qualified locally; 46 Node + 5 Python cases, no device access.'
    );
}
if (process.argv[2] === 'archive') {
    assert(
        Object.values(read('qualification-prepared').checks).every(
            (v) => v === true
        )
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
                    [
                        'pilot',
                        'reference',
                        'candidate',
                        'sources-before-format',
                        'build-failure-1',
                        'build-failure-2',
                    ].includes(e.name) ||
                    rel.startsWith('sources-before-format/')
                )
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
        Object.values(read('qualification-prepared').checks).every(
            (v) => v === true
        )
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
            'test(terrain): prepare compact-witness Diagnostic APKs and fresh pilot'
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
