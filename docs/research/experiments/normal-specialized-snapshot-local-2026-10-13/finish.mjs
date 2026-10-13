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
    'docs/research/experiments/normal-specialized-snapshot-local-2026-10-13';
const documents = [
    'docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md',
    'docs/research/NORMALES_CAPTURE_SPECIALISEE_LOCAL_2026-10-13.md',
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
if (process.argv[2] === 'review') {
    assert.deepEqual(strip(snapshots()), before);
    assert.equal(
        git('diff', '--name-only', 'HEAD', '--', 'src', 'android'),
        ''
    );
    const prior =
            main +
            '/outputs/progressive-terrain/normal-cache-capture-local-2026-10-13',
        qualified = read(prior, 'review'),
        pins = [];
    assert(Object.values(qualified.checks).every((v) => v === true));
    for (const p of qualified.sources) {
        const file = path.resolve(prior, p.file);
        assert.equal(sha(fs.readFileSync(file)), p.sha256, p.file);
        pins.push({
            file: path.relative(root, file).replaceAll(path.sep, '/'),
            sha256: p.sha256,
        });
    }
    const files = fs
        .readdirSync(root)
        .filter((f) => f.endsWith('.mjs') && f !== 'browser-bundle.mjs');
    for (const file of files)
        pins.push({ file, sha256: sha(fs.readFileSync(root + '/' + file)) });
    const staticChecks = read(root, 'static-review-final'),
        format = read(root, 'format-review-final'),
        tap = fs.readFileSync(root + '/tests-final.tap', 'utf8');
    assert(staticChecks.syntax && staticChecks.eslint);
    assert(
        format.every(
            (p) =>
                p.semanticEquivalent &&
                p.syntax &&
                sha(fs.readFileSync(root + '/' + p.file)) === p.finalSHA256
        )
    );
    assert(
        tap.includes('# tests 11') &&
            tap.includes('# pass 11') &&
            tap.includes('# fail 0') &&
            !tap.includes('not ok ')
    );
    const integration = [],
        typecheck = [];
    for (const variant of ['reference', 'candidate']) {
        const tests = read(root, 'vitest-' + variant),
            types = read(root, 'typecheck-' + variant);
        assert(
            tests.success &&
                tests.numTotalTests === 7 &&
                tests.numPassedTests === 7 &&
                tests.numFailedTests === 0
        );
        assert.equal(types.diagnostics.length, 0);
        assert.equal(types.changes.length, 5);
        for (const file of types.changes) {
            assert.equal(
                sha(
                    fs.readFileSync(
                        root + '/overlay-' + variant + '/' + file.file
                    )
                ),
                file.assembledSHA256
            );
            pins.push({
                file: 'overlay-' + variant + '/' + file.file,
                sha256: file.assembledSHA256,
            });
        }
        integration.push({ variant, tests: 7, passed: 7 });
        typecheck.push({ variant, diagnostics: 0, observerFiles: 5 });
    }
    const browser = read(root, 'browser'),
        bundle = read(root, 'bundle-proof');
    assert.equal(browser.results.length, 120);
    assert.deepEqual(browser.errors, []);
    assert(Object.values(browser.checks).every((v) => v === true));
    assert(
        browser.results.every(
            (v) =>
                v.fullOutputCompared &&
                !v.coldRefused &&
                v.hotRefusals.every((n) => n === 0)
        )
    );
    assert.equal(
        sha(fs.readFileSync(root + '/browser-bundle.mjs')),
        bundle.sha256
    );
    for (const p of bundle.sources) {
        const formatted = format.find(
            (f) => path.resolve(main, p.file) === path.resolve(root, f.file)
        );
        assert.equal(
            formatted
                ? formatted.originalSHA256
                : sha(fs.readFileSync(main + '/' + p.file)),
            p.sha256,
            p.file
        );
    }
    for (const fixture of browser.fixtures)
        if (fixture.file)
            assert.equal(
                sha(fs.readFileSync(main + '/' + fixture.file)),
                fixture.sha256
            );
    const observed = browser.summary.filter((v) =>
            v.label.startsWith('observed-')
        ),
        bounds = browser.summary.filter((v) =>
            v.label.startsWith('synthetic-')
        );
    assert.equal(observed.length, 6);
    assert(observed.every((v) => v.coldRatio < 1));
    assert(observed.some((v) => v.hotRatio > 1.09));
    assert(bounds.some((v) => v.coldRatio > 1.1));
    const nativeStops = [];
    for (const file of [
        'normal-compact-apks-prepared-2026-10-13/pilot/run-1/reference-raw-snapshot-1.json',
        'normal-camera-pair-local-2026-10-13/pilot/run-1/reference-raw-snapshot-1.json',
    ]) {
        const p = main + '/outputs/progressive-terrain/' + file,
            raw = fs.readFileSync(p),
            r = JSON.parse(raw),
            needle = 'RESIDENCE_BUDGET ',
            at = r.failure.indexOf(needle),
            detail = JSON.parse(
                r.failure.slice(at + needle.length).split('\n')[0]
            );
        assert.equal(r.raw, null);
        assert.equal(r.decoded, false);
        assert.equal(detail.budgetMs, 5);
        assert(detail.elapsedMs > 5);
        nativeStops.push({ file, sha256: sha(raw), ...detail });
    }
    assert(nativeStops.some((v) => v.phases.cache > 5));
    save(root + '/native-stop-context.json', {
        stops: nativeStops,
        newPhoneAccess: false,
        causeNotIdentified: true,
    });
    save(root + '/preservation.json', {
        before,
        after: strip(snapshots()),
        fiveWorkspacesExact: true,
    });
    save(root + '/review.json', {
        at: new Date().toISOString(),
        checks: {
            node11: true,
            thousandPopulationComparisons: true,
            rawAndCanonicalExact: true,
            perBindingMetadataReread: true,
            LRUAliasesAndPinsPreserved: true,
            readonlyBoundedCacheTraversalActual: true,
            noMutableMapExposed: true,
            twoVariantModules7Each: true,
            typeScriptZeroBoth: true,
            eightClockReadsAnd5msRetained: true,
            readerFailurePhasesUnchanged: true,
            minifiedFreshContexts120: true,
            allFirstCallAndWarmCostsRetained: true,
            sixObservedColdMediansLower: true,
            warmAndBoundaryRegressionsRetained: true,
            noBudgetRetryOrGC: true,
            priorQualifiedSourcesUnchanged: true,
            noNewAPK: true,
            noPhoneAccess: true,
            syntax: true,
            eslint: true,
            formatSemanticEquality: true,
            fiveWorkspacesPreserved: true,
            productSourcesUnchanged: true,
        },
        sources: pins,
        integration,
        typecheck,
        summary: browser.summary,
        nativeStops,
        selectedForAPK: false,
        selectionReason:
            'Warm regressions and boundary first-call regression; no demonstrated robust native 5ms margin',
        functionalLocalQualified: true,
        nativeControlCostQualified: false,
        memoryComparisonAdmitted: false,
        performanceQualified: false,
        phoneAccess: false,
        newAPK: false,
        installationAuthorized: false,
        nativeExecutionReady: false,
        push: false,
    });
    console.log(
        JSON.stringify({
            reviewPassed: true,
            node: 11,
            moduleTests: integration,
            typecheck,
            selectedForAPK: false,
            phoneAccess: false,
        })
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
                    e.name === 'executed-sources' ||
                    e.name === 'sources-before-format-final' ||
                    e.name === 'snapshot-only-stage' ||
                    e.name === 'direct-map-model-stage' ||
                    e.name.startsWith('overlay-') ||
                    e.name === 'sources-before-format' ||
                    rel.startsWith('executed-sources/') ||
                    rel.startsWith('sources-before-format/') ||
                    rel.startsWith('sources-before-format-final/') ||
                    rel.startsWith('snapshot-only-stage/') ||
                    rel.startsWith('direct-map-model-stage/') ||
                    rel.startsWith('overlay-')
                )
                    walk(dir + '/' + e.name, name + '/');
                continue;
            }
            if (
                !/\.(mjs|py|json|md|tap|log|ts)$/.test(name) ||
                name.includes('private')
            )
                continue;
            const raw = fs.readFileSync(dir + '/' + e.name),
                compressed =
                    name.endsWith('.json') ||
                    name.endsWith('.tap') ||
                    name.endsWith('.log') ||
                    name.endsWith('.ts'),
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
            'test(terrain-lab): qualify specialized full capture and retain mixed cost evidence'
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
