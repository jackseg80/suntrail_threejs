import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { snapshots } from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
const main = 'D:/Python/suntrail_threejs',
    root =
        main + '/outputs/progressive-terrain/normal-clock-pss-local-2026-10-16';
const folder = 'docs/research/experiments/normal-clock-pss-local-2026-10-16';
const documents = [
    'docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md',
    'docs/research/NORMALES_PREPARATION_HORLOGES_PSS_2026-10-16.md',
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
            'HEAD',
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
    const priorRoot =
        main +
        '/outputs/progressive-terrain/normal-offline-analysis-local-2026-10-16';
    const previous = read(priorRoot + '/review.json');
    assert(Object.values(previous.checks).every((v) => v === true));
    pin(priorRoot + '/review.json');
    for (const p of previous.sources)
        if (!documents.includes(p.file)) pin(main + '/' + p.file, p.sha256);
    assert.equal(
        fs.readFileSync(priorRoot + '/product-eslint.log', 'utf8').trim(),
        ''
    );
    const helper = read(root + '/alignment-pin.json');
    pin(main + '/outputs/progressive-terrain/' + helper.file, helper.sha256);
    const replay = read(root + '/replay-final/archived-parser-replay.json');
    assert(
        replay.onlyParserCompatibility &&
            !replay.historicalAttributionReclassified &&
            !replay.historicalPlateauAnalyzed &&
            !replay.phoneAccess
    );
    assert.deepEqual(
        replay.parserResults.map((r) => r.selectedProcessSumPssKiB),
        [1164244, 1156030]
    );
    for (const p of replay.sources)
        pin(main + '/outputs/progressive-terrain/' + p.file, p.sha256);
    const pss = read(root + '/replay-final/synthetic-pss.json');
    assert.equal(pss.evidenceKind, 'synthetic-callback-fixture');
    assert.equal(pss.result.rounds.length, 6);
    assert.equal(pss.result.plateau.sampleCount, 6);
    assert.equal(pss.result.maxObservedSelectedProcessSumPssKiB, 150000);
    for (const key of [
        'appTotalPssQualified',
        'membershipIndependentlyQualified',
        'samplingCostQualified',
        'preparationNeutralityQualified',
        'peakPssQualified',
        'nativeExecutionReady',
        'memoryComparisonAdmitted',
    ])
        assert.equal(pss.result[key], false);
    assert.equal(pss.result.phoneAccess, null);
    const clock = read(root + '/replay-final/synthetic-clock.json');
    assert.equal(clock.result.anchors.length, 8);
    assert.equal(clock.result.physicalPrecisionAndDriftMeasured, false);
    assert.equal(clock.result.nativeAlignmentQualified, false);
    const tests = fs.readFileSync(root + '/tests-release.log', 'utf8');
    assert(
        tests.includes('Ran 16 tests') &&
            tests.trim().endsWith('OK') &&
            !tests.includes('FAILED')
    );
    const product = fs.readFileSync(root + '/product-tests.log', 'utf8');
    assert(product.includes('2015 passed') && product.includes('172 passed'));
    const check = fs.readFileSync(root + '/product-check.log', 'utf8');
    assert(
        check.includes('Checking formatting...') &&
            check.includes('Code style issues found in 7 files')
    );
    const python = read(root + '/python-quality.json');
    assert.equal(python.files.length, 3);
    assert(python.earlierAndFinalReplaysExact);
    for (const p of python.files) {
        assert(p.syntax);
        pin(root + '/' + p.file, p.sha256);
    }
    for (const p of read(root + '/quality.json').files) {
        assert(p.syntax && p.lint && p.formatEquivalent);
        pin(root + '/' + p.file, p.sha256);
    }
    for (const name of fs
        .readdirSync(root)
        .filter(
            (f) => /\.(json|md|log)$/.test(f) && !f.startsWith('preservation-')
        ))
        pin(root + '/' + name);
    for (const name of fs.readdirSync(root + '/replay-final'))
        pin(root + '/replay-final/' + name);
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
            syntheticClockAnchorsFeedPinnedAlignment: true,
            physicalClockBoundsNeverClaimedMeasured: true,
            strictPSSHeaderAndTotalsParsing: true,
            cadenceAndDeadlineChecksIncludeReadersAndSink: true,
            callbackTimeoutLimitationExplicit: true,
            selectedMembershipAndPIDReuseGuard: true,
            exactPlateauPerProcessAndSum: true,
            errorsAndPartialEvidencePreserved: true,
            syntheticAndArchivedParserFixturesOnly: true,
            historicalResultsUnchanged: true,
            python16TestsPassed: true,
            product2015TestsAndTypeScriptPassed: true,
            previousProductESLintReusedSourcesUnchanged: true,
            knownSevenFormatIssuesPreserved: true,
            syntaxAndHelperQualityChecked: true,
            fiveWorkspacesPreserved: true,
            noProductAPKDeviceOrCampaign: true,
        },
        sources: [...pins.values()],
        localClockAndPSSPreparationQualified: true,
        actualDeviceAdapterQualified: false,
        physicalClockBoundsQualified: false,
        independentPSSAttributionQualified: false,
        samplingCostQualified: false,
        nativeExecutionReady: false,
        memoryComparisonAdmitted: false,
        performanceQualified: false,
        phoneAccess: false,
        push: false,
    });
    console.log(
        JSON.stringify({
            reviewed: true,
            pythonTests: 16,
            productTests: 2015,
            localClockAndPSSPreparationQualified: true,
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
                if (['sources-before-format', 'replay-final'].includes(e.name))
                    walk(path.join(dir, e.name), name + '/');
                continue;
            }
            if (
                !/\.(mjs|py|json|md|log|tap|csv|sql)$/.test(name) ||
                /^(preservation-before|preservation-after-commit|commit-receipt)/.test(
                    name
                )
            )
                continue;
            const raw = fs.readFileSync(path.join(dir, e.name));
            const compressed = /\.(json|log|tap|csv)$/.test(name),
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
    git('add', '--', ...files);
    assert.deepEqual(
        git('diff', '--cached', '--name-only').split('\n').sort(),
        files
    );
    git('diff', '--cached', '--check');
    const result = git(
        'commit',
        '-m',
        'test(terrain-lab): prepare bounded clock and selected-process PSS readers'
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
