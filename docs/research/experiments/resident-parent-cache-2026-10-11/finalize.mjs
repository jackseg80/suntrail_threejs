import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import {
    snapshots,
    main,
} from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
const root = path.dirname(fileURLToPath(import.meta.url));
const folder = 'docs/research/experiments/resident-parent-cache-2026-10-11';
const documents = [
    'docs/research/PARTAGE_DEM_PARENT_CACHE_BORNE_2026-10-11.md',
    'docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md',
];
const read = (p) => JSON.parse(fs.readFileSync(p));
const hash = (p) =>
    crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const write = (p, value) =>
    fs.writeFileSync(p, JSON.stringify(value, null, 2) + '\n', { flag: 'wx' });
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
const before = read(root + '/preservation-before.json');
assert.deepEqual(
    before,
    read(
        main +
            '/outputs/progressive-terrain/resident-parent-prototype-local-2026-10-11/preservation-after-commit.json'
    )
);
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
assert.deepEqual(strip(snapshots()), before);
assert.equal(git('diff', '--cached', '--name-only'), '');
assert.equal(
    git(
        'diff',
        '--exit-code',
        '17ecefcb63a95f4e632809bb98451250d58d61a2',
        'HEAD',
        '--',
        'src'
    ),
    ''
);
assert.equal(git('diff', '--exit-code', '--', 'src'), '');
const r = read(root + '/results.json'),
    b = read(root + '/benchmark.json');
assert.equal(r.sourceHead, git('rev-parse', 'HEAD'));
for (const pin of [...r.inputs, ...b.inputs])
    assert.equal(hash(main + '/' + pin.file), pin.sha256);
assert(Object.values(r.checks).every((v) => v === true));
assert(Object.values(b.checks).every((v) => v === true));
assert.equal(read(root + '/test-receipt.json').exitCode, 0);
const tap = fs.readFileSync(root + '/tests.tap', 'utf8');
assert.match(tap, /# tests 24\r?\n/);
assert.match(tap, /# pass 24\r?\n/);
assert.match(tap, /# fail 0\r?\n/);
assert.equal(r.metrics.cpuQueries, 134244);
assert.equal(r.metrics.vegetationQueries, 134244);
assert.equal(r.metrics.ownershipExample.totalOwnedTypedArrayBytes, 1114112);
assert.equal(r.metrics.ownershipExample.afterLastOwner.residentBytes, 0);
assert.equal(r.metrics.ownershipExample.afterLastCacheOwner.byteBudgetUsed, 0);
assert.equal(b.results.length, 4);
let minRatio = Infinity,
    maxRatio = 0;
for (const result of b.results) {
    assert.equal(result.trials.length, 5);
    assert.equal(result.policies.length, 3);
    const median = (name) =>
        result.trials
            .map((t) => t.runs.find((run) => run.variant === name).elapsedMs)
            .sort((a, c) => a - c)[2];
    assert.equal(result.referenceMedianMs, median('A'));
    for (const policy of result.policies) {
        assert.equal(policy.cachedMedianMs, median('C' + policy.budget));
        assert.equal(
            policy.cachedToReference,
            policy.cachedMedianMs / result.referenceMedianMs
        );
        assert(policy.cachedToReference > 1);
        minRatio = Math.min(minRatio, policy.cachedToReference);
        maxRatio = Math.max(maxRatio, policy.cachedToReference);
    }
    for (const trial of result.trials)
        for (const run of trial.runs) {
            assert.equal(run.checksum, trial.runs[0].checksum);
            assert.equal(run.count, 20000);
            if (run.variant.startsWith('C')) {
                assert.equal(
                    run.finalCache.byteBudgetUsed,
                    Number(run.variant.slice(1))
                );
                assert.equal(run.measuredHits + run.measuredMisses, 80000);
            }
        }
}
const scripts = [
    'parent-store.mjs',
    'cached-child.mjs',
    'prototype.test.mjs',
    'cache-policy.test.mjs',
    'run.mjs',
    'benchmark.mjs',
    'eslint.config.mjs',
    'finalize.mjs',
    'commit.mjs',
];
const commands = scripts.map((file) => [
    'node',
    ['--check', root + '/' + file],
]);
commands.push([
    'node',
    [
        main + '/node_modules/prettier/bin/prettier.cjs',
        '--ignore-path',
        root + '/prettier.ignore',
        '--check',
        ...scripts.map((file) => root + '/' + file),
        ...documents.map((file) => main + '/' + file),
    ],
]);
commands.push([
    'node',
    [
        main + '/node_modules/eslint/bin/eslint.js',
        '--config',
        root + '/eslint.config.mjs',
        ...scripts.map((file) => root + '/' + file),
    ],
]);
const receipts = commands.map(([command, args]) => ({
    command,
    args,
    exitCode: 0,
    output: execFileSync(command, args, {
        cwd: main,
        encoding: 'utf8',
        windowsHide: true,
    }),
}));
write(root + '/local-checks.json', {
    at: new Date().toISOString(),
    receipts,
    globalCheck:
        'Source unchanged, seven historical formatting errors remain; no global green claimed.',
});
const q = {
    at: new Date().toISOString(),
    decision: 'CLOSE_CURRENT_CPU_PARENT_TEXEL_CACHE_NO_PROMOTION',
    checks: {
        twentyFourTestsPassed: true,
        cachedConsumerValuesRemainExact: true,
        globalTypedArrayBudgetsHeld: true,
        sourceAndCacheArraysReleased: true,
        allWorkloadChecksumsExact: true,
        allTwelveMediansSlowerThanReference: true,
        pilotEvidencePreserved: true,
        scopeAndProvenanceQualified: true,
        productSourceUnchanged: true,
        fiveGitWorkspacesPreserved: true,
        scopedSyntaxFormatLintPassed: true,
        indexEmpty: true,
    },
    minRatioLocal: minRatio,
    maxRatioLocal: maxRatio,
    nativeComparisonRecommended: false,
    noAdditionalBudgetRetriesRecommended: true,
    next: 'Local audit of physical texture/bitmap formats, uploads, owners and restore, first normal maps. Stages 6/8 remain conditional; no device required.',
};
write(root + '/qualification-final.json', q);
assert.deepEqual(strip(snapshots()), before);
const files = [
    ...scripts,
    'prettier.ignore',
    'results.json',
    'tests.tap',
    'test-receipt.json',
    'test-command-clarification.json',
    'benchmark.json',
    'pilot-64k/benchmark.json',
    'pilot-64k/benchmark.mjs',
    'local-checks.json',
    'qualification-final.json',
    'HANDOFF.md',
].sort();
fs.mkdirSync(main + '/' + folder, { recursive: true });
const manifest = files.map((file) => {
    fs.mkdirSync(path.dirname(main + '/' + folder + '/' + file), {
        recursive: true,
    });
    fs.copyFileSync(
        root + '/' + file,
        main + '/' + folder + '/' + file,
        fs.constants.COPYFILE_EXCL
    );
    return {
        file,
        bytes: fs.statSync(main + '/' + folder + '/' + file).size,
        sha256: hash(main + '/' + folder + '/' + file),
    };
});
write(main + '/' + folder + '/manifest.json', manifest);
assert.deepEqual(strip(snapshots()), before);
write(root + '/preservation-after-local.json', snapshots());
console.log(
    JSON.stringify({
        decision: q.decision,
        minRatio,
        maxRatio,
        archiveFiles: manifest.length,
        archiveBytes: manifest.reduce((n, f) => n + f.bytes, 0),
        checks: q.checks,
    })
);
