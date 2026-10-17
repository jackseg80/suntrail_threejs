import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { snapshots } from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
const main = 'D:/Python/suntrail_threejs',
    root =
        main +
        '/outputs/progressive-terrain/normal-capture-trace-local-2026-10-17';
const folder =
    'docs/research/experiments/normal-capture-trace-local-2026-10-17';
const documents = [
    'docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md',
    'docs/research/NORMALES_APPEL_TRACE_NAVIGATEUR_LOCAL_2026-10-17.md',
];
const read = (file) => JSON.parse(fs.readFileSync(file));
const save = (file, data) =>
    fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n', {
        flag: 'wx',
    });
const sha = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex');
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
const before = read(root + '/preservation-before.json');
const own = (file) => documents.includes(file) || file.startsWith(folder + '/');
const strip = (rows) =>
    rows.map((r, i) =>
        i
            ? r
            : {
                  ...r,
                  status: r.status
                      .split('\n')
                      .filter((line) => !own(line.slice(3)))
                      .join('\n'),
                  files: r.files.filter((p) => !own(p.file)),
              }
    );
if (process.argv[2] === 'review') {
    assert.deepEqual(strip(snapshots()), before);
    assert.equal(git('diff', '--cached', '--name-only'), '');
    assert.equal(
        git(
            'diff',
            '--name-only',
            before[0].head,
            '--',
            'src',
            'android',
            'package.json',
            'package-lock.json'
        ),
        ''
    );
    const pins = new Map();
    const pin = (file, expected) => {
        const hash = sha(fs.readFileSync(file));
        if (expected) assert.equal(hash, expected, file);
        pins.set(path.resolve(file), {
            file: path.relative(main, file).replaceAll(path.sep, '/'),
            sha256: hash,
        });
    };
    const previousRoot =
        main +
        '/outputs/progressive-terrain/normal-scheduler-accounting-local-2026-10-17';
    const previous = read(previousRoot + '/review.json');
    assert(Object.values(previous.checks).every((v) => v === true));
    pin(previousRoot + '/review.json');
    for (const p of previous.sources)
        if (!documents.includes(p.file)) pin(main + '/' + p.file, p.sha256);
    assert.equal(
        read(previousRoot + '/commit-receipt.json').head,
        before[0].head
    );
    const tests = fs.readFileSync(root + '/tests-python.log', 'utf8');
    assert(
        tests.includes('Ran 11 tests') &&
            tests.trim().endsWith('OK') &&
            !tests.includes('FAILED') &&
            !tests.includes('ERROR')
    );
    const node = fs.readFileSync(root + '/tests-node.tap', 'utf8');
    assert(
        node.includes('# tests 5') &&
            node.includes('# pass 5') &&
            node.includes('# fail 0') &&
            !node.includes('not ok ')
    );
    const collected = read(root + '/collection.json'),
        call = read(root + '/call.json'),
        analysis = read(root + '/analysis.json');
    assert.equal(collected.bytes, 551147);
    assert.equal(collected.reads, 10);
    assert(
        collected.singleCaptureOnly &&
            !collected.clockOverridden &&
            !collected.appRebuilt &&
            collected.syntheticCacheEmpty
    );
    assert.equal(collected.completion.dataLossOccurred, false);
    assert.equal(collected.completion.traceFormat, 'json');
    assert.equal(collected.completion.streamCompression, 'none');
    pin(root + '/capture.trace.json', collected.traceSHA256);
    assert.equal(call.failure, null);
    assert.equal(call.value.cache.entries.length, 0);
    assert.equal(call.value.schema, 2);
    assert.equal(call.markerEntries.length, 2);
    assert.equal(call.label, collected.label);
    assert(
        analysis.rawAndProcessorMarkersAgree &&
            analysis.localMarkedCallThreadIdentified
    );
    assert.equal(analysis.recordedWallDeltaNs, 536000);
    assert.equal(analysis.recordedThreadClockDeltaNs, 435000);
    assert.equal(analysis.recordedRemainderNs, 101000);
    assert.equal(analysis.internalSnapshotCpuNs, null);
    assert.equal(analysis.physicalClockBoundsQualified, false);
    assert.equal(analysis.nativeCostAdmitted, false);
    assert.equal(analysis.nativeExecutionReady, false);
    assert.equal(analysis.markers.length, 2);
    assert.equal(
        new Set(analysis.markers.map((m) => m.pid + ':' + m.tid)).size,
        1
    );
    assert.equal(read(root + '/raw-inventory.json').traceEvents, 2082);
    const clean = read(root + '/cleanup.json');
    assert.deepEqual(clean.failures, []);
    assert(clean.browserAndContextClosed && clean.ownedProfileOnly);
    const appFile = main + '/' + collected.appManifest.file;
    pin(appFile, collected.appManifest.sha256);
    const manifest = read(appFile);
    assert.equal(manifest.files.length, 55);
    for (const p of manifest.files)
        assert.equal(
            sha(
                fs.readFileSync(
                    path.resolve(path.dirname(appFile), 'dist', p.file)
                )
            ),
            p.sha256
        );
    pin(
        main +
            '/outputs/progressive-terrain/solar-envelope-measurement-a53-2026-10-09/trace_processor_shell.exe',
        analysis.processorSHA256
    );
    const executed = read(root + '/executed-source-proof.json');
    assert(
        executed.initialSuccessfulCollection && executed.realCaptureNotRepeated
    );
    for (const p of executed.files)
        pin(root + '/executed-sources/' + p.file, p.sha256);
    const guard = read(root + '/consumed-guard.json');
    assert(
        guard.rejectedBeforeBrowserLaunch &&
            guard.artifactsUnchanged &&
            guard.captureNotRepeated
    );
    pin(root + '/browser.mjs', guard.finalCollectorSHA256);
    const runtime = read(root + '/runtime.json');
    assert.equal(sha(fs.readFileSync(runtime.python)), runtime.pythonSHA256);
    const python = read(root + '/python-quality.json');
    assert.equal(python.files.length, 3);
    for (const p of python.files) {
        assert(p.syntax);
        pin(root + '/' + p.file, p.sha256);
    }
    const quality = read(root + '/quality.json');
    assert.equal(quality.files.length, 7);
    for (const p of quality.files) {
        assert(p.syntax && p.lint && p.formatEquivalent);
        pin(root + '/' + p.file, p.sha256);
    }
    function pinTree(dir) {
        for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
            const file = dir + '/' + e.name;
            if (e.isDirectory()) pinTree(file);
            else pin(file);
        }
    }
    pinTree(root + '/executed-sources');
    pinTree(root + '/initial-analysis');
    for (const name of fs
        .readdirSync(root)
        .filter(
            (f) =>
                /\.(json|md|log|tap|sql|csv)$/.test(f) &&
                !f.startsWith('preservation-')
        ))
        pin(root + '/' + name);
    for (const file of documents) pin(main + '/' + file);
    save(root + '/preservation.json', {
        at: new Date().toISOString(),
        fiveWorkspacesExact: true,
        emptyIndexes: true,
        productAndDependenciesUnchanged: true,
        workspaces: before.map((p) => ({
            cwd: p.cwd,
            head: p.head,
            foreignFiles: p.files.length,
        })),
    });
    save(root + '/review.json', {
        at: new Date().toISOString(),
        checks: {
            priorQualifiedSourcesUnchanged: true,
            actualReferenceMinifiedWebReused: true,
            oneRealCaptureNoClockOverride: true,
            ownedBrowserNetworkAndSWBlocked: true,
            boundedStreamAndExplicitLossStatus: true,
            exactTwoThreadScopedMarkers: true,
            rawAndProcessorIdentitiesAndClocksAgree: true,
            recordedBracketNotInternalCpuCost: true,
            missingAndZeroThreadClocksNotCpuProof: true,
            elevenPythonAndFiveNodeTestsPassed: true,
            originalBudgetFailurePreserved: true,
            primaryAndCleanupErrorsCombined: true,
            executedSourcesPreservedBeforeErrorHardening: true,
            noFavorableRecapture: true,
            consumedGuardRefusesBeforeBrowserLaunch: true,
            closedOwnedBrowserAndContext: true,
            webViewAndPhysicalCostsStillUnknown: true,
            previousProduct2015TestsReusedSourcesUnchanged: true,
            knownSevenFormatIssuesPreserved: true,
            syntaxLintSemanticFormat: true,
            fiveWorkspacesPreserved: true,
            noProductAPKDeviceOrCampaign: true,
        },
        sources: [...pins.values()],
        localMarkedCallTraceFeasibilityQualified: true,
        androidThreadIdentityQualified: false,
        physicalClockBoundsQualified: false,
        instrumentationCostQualified: false,
        nativeCostAdmitted: false,
        nativeExecutionReady: false,
        memoryComparisonAdmitted: false,
        performanceQualified: false,
        phoneAccess: false,
        push: false,
    });
    console.log(
        JSON.stringify({
            reviewed: true,
            unitTests: 16,
            realCaptures: 1,
            rawProcessorAgree: true,
            nativeExecutionReady: false,
        })
    );
}
if (process.argv[2] === 'archive') {
    assert(
        Object.values(read(root + '/review.json').checks).every(
            (v) => v === true
        )
    );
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
                        'sources-before-format',
                        'executed-sources',
                        'initial-analysis',
                    ].includes(e.name)
                )
                    walk(path.join(dir, e.name), name + '/');
                continue;
            }
            if (
                !/\.(mjs|py|json|md|log|tap|csv|sql|bin|pending|pbtxt)$/.test(
                    name
                ) ||
                /^(preservation-before|preservation-after-commit|commit-receipt)/.test(
                    name
                )
            )
                continue;
            const raw = fs.readFileSync(path.join(dir, e.name));
            const compressed =
                    /\.(json|log|tap|csv|bin|pending)$/.test(name) ||
                    name.endsWith('-bundle.mjs'),
                file = name + (compressed ? '.gz' : ''),
                bytes = compressed
                    ? zlib.gzipSync(raw, { level: 9, mtime: 0 })
                    : raw;
            fs.mkdirSync(path.dirname(target + '/' + file), {
                recursive: true,
            });
            fs.writeFileSync(target + '/' + file, bytes, { flag: 'wx' });
            assert.equal(
                sha(compressed ? zlib.gunzipSync(bytes) : bytes),
                sha(raw)
            );
            files.push({
                file,
                bytes: bytes.length,
                sha256: sha(bytes),
                rawSHA256: sha(raw),
            });
        }
    }
    walk(root);
    save(target + '/manifest.json', {
        files,
        realPrivateSettingsAndNativeBinariesExcluded: true,
    });
    console.log(
        JSON.stringify({
            files: files.length,
            bytes: files.reduce((n, p) => n + p.bytes, 0),
        })
    );
}
if (process.argv[2] === 'commit') {
    const review = read(root + '/review.json');
    assert(Object.values(review.checks).every((v) => v === true));
    assert.deepEqual(strip(snapshots()), before);
    assert.equal(git('rev-parse', 'HEAD'), before[0].head);
    assert.equal(git('diff', '--cached', '--name-only'), '');
    for (const p of review.sources)
        assert.equal(sha(fs.readFileSync(main + '/' + p.file)), p.sha256);
    const manifest = read(main + '/' + folder + '/manifest.json');
    for (const p of manifest.files) {
        const bytes = fs.readFileSync(main + '/' + folder + '/' + p.file);
        assert.equal(sha(bytes), p.sha256);
        assert.equal(
            sha(p.file.endsWith('.gz') ? zlib.gunzipSync(bytes) : bytes),
            p.rawSHA256
        );
    }
    const files = [
        ...documents,
        folder + '/manifest.json',
        ...manifest.files.map((p) => folder + '/' + p.file),
    ].sort();
    // Windows command-line limit: stage the exact allowlist in small batches.
    for (let offset = 0; offset < files.length; offset += 25)
        git('add', '--', ...files.slice(offset, offset + 25));
    assert.deepEqual(
        git('diff', '--cached', '--name-only').split('\n').sort(),
        files
    );
    git('diff', '--cached', '--check');
    const result = git(
        'commit',
        '-m',
        'test(terrain-lab): qualify one-shot browser trace markers and recorded thread clocks'
    );
    const head = git('rev-parse', 'HEAD'),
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
        result,
        files: files.length,
        fiveWorkspacesPreserved: true,
        push: false,
    });
    save(root + '/preservation-after-commit.json', after);
    console.log(
        JSON.stringify({
            head,
            files: files.length,
            fiveWorkspacesPreserved: true,
            push: false,
        })
    );
}
