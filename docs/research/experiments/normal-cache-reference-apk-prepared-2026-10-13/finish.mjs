import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import zlib from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { main, root, readJSON } from './assembly.mjs';
import { snapshots } from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
const folder =
    'docs/research/experiments/normal-cache-reference-apk-prepared-2026-10-13';
const documents = [
    'docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md',
    'docs/research/NORMALES_CACHE_APK_REFERENCE_PREPARE_2026-10-13.md',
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
const sourceFiles = () =>
    fs.readdirSync(root).filter((f) => /\.(mjs|py)$/.test(f));
if (process.argv[2] === 'qualify') {
    const driver =
            main +
            '/outputs/progressive-terrain/normal-cache-diagnostic-pilot-local-2026-10-13',
        observer =
            main +
            '/outputs/progressive-terrain/normal-cache-capture-local-2026-10-13',
        compact =
            main +
            '/outputs/progressive-terrain/normal-compact-witness-local-2026-10-13';
    assert(!fs.existsSync(driver + '/pilot/run-1'));
    assert(!fs.existsSync(driver + '/qualification-native.json'));
    assert(!fs.existsSync(root + '/candidate'));
    const reused = [];
    for (const folder of [driver, observer, compact]) {
        const q = readJSON(folder + '/review.json');
        assert(Object.values(q.checks).every((v) => v === true));
        for (const p of q.sources)
            assert.equal(
                await hash(path.resolve(folder, p.file)),
                p.sha256,
                p.file
            );
        reused.push({
            folder: folder.slice(main.length + 1),
            qualificationSHA256: await hash(folder + '/review.json'),
            sourcePins: q.sources.length,
        });
    }
    const local = readJSON(driver + '/review.json'),
        p = read('reference/packaging'),
        check = read('independent-check').variants[0],
        web = read('reference/web-manifest'),
        served = read('reference/served'),
        smoke = read('smoke-reference'),
        typed = readJSON(observer + '/typecheck-reference.json');
    assert.equal(read('independent-check').variants.length, 1);
    assert.equal(read('apk-verification').variants.length, 1);
    assert(
        p.packStored &&
            p.alignment16KB &&
            !p.installed &&
            p.nativePayloadsIdenticalToDonor === 546 &&
            p.webFilesVerified === 68
    );
    assert(
        check.nativePayloadsExact === 546 &&
            check.webFilesExact === 68 &&
            check.workerUnchanged &&
            check.threeUnchanged &&
            check.priorAPKPreserved
    );
    assert.equal(await hash(root + '/' + p.file), p.sha256);
    assert.equal(typed.diagnostics.length, 0);
    for (const c of typed.changes) {
        const records = served.filter(
            (s) =>
                s.kind === 'cache-counts-bridge' && s.id === main + '/' + c.file
        );
        assert(records.length > 0);
        assert(
            records.every((s) => s.sha256 === c.assembledSHA256),
            c.file
        );
    }
    for (const f of web)
        assert.equal(
            await hash(root + '/reference/dist/' + f.file),
            f.sha256,
            f.file
        );
    assert(
        !web.some(
            (f) => f.file === 'diagnostic/suntrail-pack-switzerland-v6.pmtiles'
        )
    );
    const license = web.find((f) => f.file === 'diagnostic/SMITHY_LICENSE.txt');
    assert(
        license &&
            license.sha256 === (await hash(compact + '/SMITHY_LICENSE.txt'))
    );
    const js = web
        .filter((f) => f.file.endsWith('.js'))
        .map((f) => fs.readFileSync(root + '/reference/dist/' + f.file, 'utf8'))
        .join('\n');
    for (const marker of [
        'cacheEntryCount',
        'activeCount',
        'fadingCount',
        'completeSnapshotAdmitted',
        'RESIDENCE_BUDGET',
        'sha256-32',
        'mutableVerificationBytes',
    ])
        assert(js.includes(marker), marker);
    const tileCache = fs.readFileSync(
        observer + '/overlay-reference/src/modules/tileCache.ts',
        'utf8'
    );
    assert(tileCache.includes('/normal-capture-local-2026-10-13/capture.mjs'));
    assert(
        !tileCache.includes(
            '/normal-cache-capture-local-2026-10-13/capture.mjs'
        )
    );
    assert(
        smoke.result.ready &&
            smoke.result.end.completed &&
            smoke.result.end.submissionCount === 1 &&
            smoke.result.sceneHookRestored &&
            smoke.result.hostCanonicalizationPassed
    );
    assert.equal(smoke.result.variant, 'reference');
    assert.equal(smoke.result.fullSnapshot.schema, 2);
    assert.equal(smoke.result.fullSnapshot.cache.schema, 2);
    assert.equal(smoke.result.readiness.residenceAdmitted, false);
    const telemetry = smoke.result.compiledFailureTelemetry;
    assert(
        telemetry.syntheticClock &&
            telemetry.injected.restored &&
            telemetry.injected.clockReads === 8 &&
            telemetry.telemetry.complete &&
            telemetry.telemetry.kind === 'budget-telemetry'
    );
    assert.equal(telemetry.telemetry.details.elapsedMs, 7);
    assert.equal(telemetry.telemetry.details.budgetMs, 5);
    assert.equal(telemetry.telemetry.details.completeSnapshotAdmitted, false);
    assert(smoke.outside.normalAbsent && smoke.outside.measurementAbsent);
    assert.deepEqual(smoke.errors, []);
    assert(
        !fs.existsSync(root + '/reference/unsigned.apk') &&
            !fs.existsSync(root + '/reference/aligned.apk')
    );
    assert.equal(read('reference/web-stage').code, 0);
    assert(read('source-reuse').packaging.onlyBasenameAndVariantListChanged);
    const previous =
            main +
            '/outputs/progressive-terrain/normal-compact-apks-prepared-2026-10-13',
        prior = readJSON(previous + '/qualification-prepared.json'),
        priorAPKs = [];
    for (const item of [prior.reference, prior.candidate]) {
        assert.equal(await hash(previous + '/' + item.file), item.sha256);
        priorAPKs.push({ file: item.file, sha256: item.sha256 });
    }
    save('prior-APKs-preserved', { priorAPKs });
    assert.deepEqual(strip(snapshots()), read('preservation-before'));
    assert.equal(
        git('diff', '--name-only', 'HEAD', '--', 'src', 'android'),
        ''
    );
    const prettier = await import('prettier'),
        esbuild = await import('esbuild'),
        config = await prettier.resolveConfig(main + '/src/main.ts'),
        sources = sourceFiles();
    const formats = [];
    for (const file of sources.filter((f) => f.endsWith('.mjs'))) {
        const raw = fs.readFileSync(root + '/' + file, 'utf8'),
            target = root + '/sources-before-format/' + file;
        fs.mkdirSync(path.dirname(target), { recursive: true });
        fs.writeFileSync(target, raw, { flag: 'wx' });
        const formatted = await prettier.format(raw, {
                ...config,
                filepath: root + '/' + file,
            }),
            options = { format: 'esm', minify: true, target: 'es2022' };
        assert.equal(
            (await esbuild.transform(raw, options)).code,
            (await esbuild.transform(formatted, options)).code,
            file
        );
        fs.writeFileSync(root + '/' + file, formatted);
        execFileSync(process.execPath, ['--check', root + '/' + file], {
            windowsHide: true,
        });
        formats.push({ file, semanticEquality: true });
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
    for (const file of sources.filter((f) => f.endsWith('.py')))
        execFileSync(
            'python',
            [
                '-c',
                'import ast,sys;ast.parse(open(sys.argv[1],encoding="utf-8").read())',
                root + '/' + file,
            ],
            { windowsHide: true }
        );
    const provenance = read('source-provenance');
    for (const item of provenance.files) {
        assert.equal(
            await hash(path.resolve(root, '..', item.source)),
            item.originalSHA256
        );
        item.finalSHA256 = await hash(root + '/' + item.file);
    }
    save('source-provenance-final', provenance);
    save('format-evidence', {
        formats,
        syntax: true,
        eslint: true,
        pythonSyntax: true,
    });
    for (const f of [
        documents[1],
        root.slice(main.length + 1) + '/HANDOFF.md',
        root.slice(main.length + 1) + '/PROTOCOL.md',
    ])
        fs.writeFileSync(
            main + '/' + f,
            await prettier.format(fs.readFileSync(main + '/' + f, 'utf8'), {
                ...config,
                filepath: main + '/' + f,
            })
        );
    const pins = [];
    for (const folder of [driver, observer, compact]) {
        const q = readJSON(folder + '/review.json');
        for (const pin of q.sources) {
            const file = path
                .relative(root, path.resolve(folder, pin.file))
                .replaceAll('\\', '/');
            pins.push({ file, sha256: pin.sha256 });
        }
        pins.push({
            file: path
                .relative(root, folder + '/review.json')
                .replaceAll('\\', '/'),
            sha256: await hash(folder + '/review.json'),
        });
    }
    for (const file of sources)
        pins.push({ file, sha256: await hash(root + '/' + file) });
    assert.deepEqual(strip(snapshots()), read('preservation-before'));
    git('diff', '--check', '--', ...documents);
    const native = {
        at: new Date().toISOString(),
        nativeExecutionReady: true,
        scope: 'reference-only-2d-cache-counts',
        observerRevision: 'cache-failure-counts-v1',
        compiledFailureTelemetryVerified: true,
        observerSourceSHA256: await hash(observer + '/snapshot.mjs'),
        driverQualificationSHA256: await hash(driver + '/review.json'),
        reference: {
            ...p,
            file: path
                .relative(driver, root + '/' + p.file)
                .replaceAll('\\', '/'),
        },
        checks: {
            signedReferenceAPK: true,
            alignment16KiB: true,
            nativePayloadsExact: true,
            webContentsExact: true,
            compiledTelemetryExact: true,
            minifiedBoot: true,
            bridgesAbsentOutsideTest: true,
            sourceOverlaysMatch: true,
            packHashExact: true,
            workerAndThreeUnchanged: true,
        },
        phoneAccess: false,
        installationAuthorized: false,
        performanceQualified: false,
        memoryComparisonAdmitted: false,
    };
    const { validateNativeQualification } =
        await import('../normal-cache-diagnostic-pilot-local-2026-10-13/pilot/admission.mjs');
    assert(validateNativeQualification(native, local));
    save('qualification-native', native);
    fs.writeFileSync(
        driver + '/qualification-native.json',
        fs.readFileSync(root + '/qualification-native.json'),
        { flag: 'wx' }
    );
    assert.equal(
        await hash(driver + '/qualification-native.json'),
        await hash(root + '/qualification-native.json')
    );
    save('qualification-prepared', {
        at: new Date().toISOString(),
        checks: {
            singleSignedReferenceAPK: true,
            alignment16KiB: true,
            nativePayloadsExact: true,
            webContentsExact: true,
            packHashExact: true,
            workerAndThreeUnchanged: true,
            priorAPKsPreserved: true,
            compiledFailureTelemetryVerified: true,
            syntheticFailureThroughMinifiedApp: true,
            originalClockRestored: true,
            bridgeSourcesMatchTypeScript: true,
            lookupProbeAbsent: true,
            minifiedApplicationBoots: true,
            bridgesAbsentOutsideTest: true,
            hostCanonicalizationPassed: true,
            driver48TestsReusedAfterSourcePins: true,
            qualifiedObserverSourcesReused: true,
            formatSemanticEquality: true,
            syntax: true,
            eslint: true,
            pythonSyntax: true,
            fiveWorkspacesPreserved: true,
            productSourcesUnchanged: true,
            temporaryAPKsRemoved: true,
            nativeBindingValid: true,
        },
        sources: pins,
        reused,
        reference: p,
        nativeQualificationSHA256: await hash(
            root + '/qualification-native.json'
        ),
        driverReviewSHA256: await hash(driver + '/review.json'),
        nativeExecutionReady: true,
        installationAuthorized: false,
        installed: false,
        phoneAccess: false,
        nativeControlCostQualified: false,
        methodAdmission: false,
        memoryComparisonAdmitted: false,
        performanceQualified: false,
        newTrace: false,
        push: false,
    });
    console.log(
        'Single reference APK qualified locally and linked to the pinned diagnostic driver; no device access.'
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
            'test(terrain): prepare single reference APK for bounded cache diagnostic'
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
