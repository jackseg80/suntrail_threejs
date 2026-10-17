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
        '/outputs/progressive-terrain/normal-reference-capture-wiring-local-2026-10-17';
const folder =
    'docs/research/experiments/normal-reference-capture-wiring-local-2026-10-17';
const documents = [
    'docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md',
    'docs/research/NORMALES_REFERENCE_CAPTURE_RACCORDEE_2026-10-17.md',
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
        '/outputs/progressive-terrain/normal-flat-cache-local-2026-10-17';
    const previous = read(previousRoot + '/review.json');
    assert(Object.values(previous.checks).every((v) => v === true));
    pin(previousRoot + '/review.json');
    for (const p of previous.sources)
        if (!documents.includes(p.file)) pin(main + '/' + p.file, p.sha256);
    assert.equal(
        read(previousRoot + '/commit-receipt.json').head,
        before[0].head
    );
    const tests = fs.readFileSync(root + '/tests-node.tap', 'utf8');
    assert(
        tests.includes('# tests 3') &&
            tests.includes('# pass 3') &&
            tests.includes('# fail 0') &&
            !tests.includes('not ok ')
    );
    assert(
        fs
            .readFileSync(root + '/typecheck-initial.log', 'utf8')
            .includes('BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md')
    );
    const audit = read(root + '/capture-path-audit.json');
    assert(
        audit.nativeDefaultManifestPreserved &&
            audit.onlyFailedSnapshotTelemetryRewired
    );
    assert.equal(
        audit.previousFlatBenchmarkComparator.comparatorWasNativeDefault,
        false
    );
    pin(
        main + '/' + audit.previousFlatBenchmarkComparator.file,
        audit.previousFlatBenchmarkComparator.sha256
    );
    const smoke = read(root + '/smoke.json');
    assert.equal(smoke.results.length, 2);
    assert.deepEqual(smoke.errors, []);
    assert(smoke.browserAndContextsClosed && smoke.realMinifiedApplication);
    assert.equal(smoke.physicalClockCostsMeasured, false);
    for (const variant of ['reference', 'candidate']) {
        const report = read(root + '/tests-' + variant + '.json');
        assert(report.success);
        assert.equal(report.numPassedTests, 9);
        assert.equal(report.numFailedTests, 0);
        const typed = read(root + '/typecheck-' + variant + '.json');
        assert.deepEqual(typed.diagnostics, []);
        assert.equal(typed.virtualFiles, variant === 'reference' ? 4 : 11);
        const folder = root + '/qualified-web-' + variant,
            manifest = read(folder + '/manifest.json');
        assert.equal(manifest.files.length, 55);
        assert(
            !manifest.packCopied &&
                !manifest.APKCreated &&
                !manifest.publicAssetsCopied
        );
        for (const p of manifest.files) {
            assert(!/\.(apk|aab|pmtiles)$/.test(p.file));
            assert.equal(
                sha(fs.readFileSync(folder + '/dist/' + p.file)),
                p.sha256
            );
        }
        for (const p of manifest.sourcePins) pin(main + '/' + p.file, p.sha256);
        const binding = audit.variants.find((v) => v.variant === variant);
        assert.equal(
            sha(fs.readFileSync(folder + '/manifest.json')),
            binding.manifestSHA256
        );
        assert.equal(binding.selectedModules.length, 2);
        for (const p of binding.selectedModules)
            pin(main + '/' + p.file, p.sha256);
        const seen = smoke.results.find((r) => r.variant === variant);
        assert.equal(seen.reads, 8);
        assert.equal(seen.failure.details.elapsedMs, 7);
        assert.equal(seen.failure.details.budgetMs, 5);
        assert.equal(seen.failure.details.code, 'RESIDENCE_BUDGET');
        assert.equal(seen.failure.details.cacheEntryCount, seen.cacheEntries);
        assert.equal(seen.failure.details.completeSnapshotAdmitted, false);
        assert(seen.clockRestored && seen.clockSyntheticForFailureInjection);
    }
    const quality = read(root + '/quality.json');
    assert.equal(quality.files.length, 9);
    for (const p of quality.files) {
        assert(p.syntax && p.lint && p.formatEquivalent);
        pin(root + '/' + p.file, p.sha256);
    }
    for (const name of fs
        .readdirSync(root)
        .filter(
            (f) =>
                /\.(json|md|log|tap)$/.test(f) && !f.startsWith('preservation-')
        ))
        pin(root + '/' + name);
    for (const variant of ['reference', 'candidate'])
        pin(root + '/qualified-web-' + variant + '/manifest.json');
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
            actualCompiledCacheIdentified: true,
            previousComparatorLimitExplicit: true,
            noRejectedOptimizationAdopted: true,
            onlyOneSnapshotImportReplaced: true,
            unchangedFiveMillisecondLimitAndSuccessPath: true,
            threeNodeTestsPassed: true,
            nineRealModuleTestsPerVariant: true,
            fullTypecheckBothVariants: true,
            bothFullMinifiedWebBuilds: true,
            compiledFailureCountsAndClockRestore: true,
            nonTestInterfaceAbsent: true,
            syntheticClockAndEmptyPackLimitsExplicit: true,
            firstStaleDocumentPinFailurePreserved: true,
            previousProduct2015TestsReusedSourcesUnchanged: true,
            knownSevenFormatIssuesPreserved: true,
            syntaxLintSemanticFormat: true,
            fiveWorkspacesPreserved: true,
            noProductAPKDeviceOrCampaign: true,
        },
        sources: [...pins.values()],
        localFailureCountWiringQualified: true,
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
            nodeTests: 3,
            moduleTests: 18,
            webBuilds: 2,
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
                        'qualified-web-reference',
                        'qualified-web-candidate',
                    ].includes(e.name)
                )
                    walk(path.join(dir, e.name), name + '/');
                continue;
            }
            if (
                !/\.(mjs|py|json|md|log|tap|csv|sql|bin|pending)$/.test(name) ||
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
        'test(terrain-lab): wire actual capture reference and preserve failure counts in diagnostic builds'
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
