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
const folder = 'docs/research/experiments/resident-parent-prototype-2026-10-11';
const report = 'docs/research/PARTAGE_DEM_PARENT_PROTOTYPE_CPU_2026-10-11.md';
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
            '/outputs/progressive-terrain/resident-parent-audit-local-2026-10-11/preservation-after-commit.json'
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
                              !line.endsWith(' ' + report) &&
                              !line.includes(' ' + folder + '/')
                      )
                      .join('\n'),
                  files: row.files.filter(
                      (f) =>
                          f.file !== report && !f.file.startsWith(folder + '/')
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
const result = read(root + '/results.json'),
    benchmark = read(root + '/benchmark.json');
assert.equal(result.sourceHead, git('rev-parse', 'HEAD'));
for (const input of [...result.inputs, ...benchmark.inputs])
    assert.equal(hash(main + '/' + input.file), input.sha256);
assert(Object.values(result.checks).every((v) => v === true));
assert(Object.values(benchmark.checks).every((v) => v === true));
assert.equal(read(root + '/test-receipt.json').exitCode, 0);
const tap = fs.readFileSync(root + '/tests.tap', 'utf8');
assert.match(tap, /# tests 16\r?\n/);
assert.match(tap, /# pass 16\r?\n/);
assert.match(tap, /# fail 0\r?\n/);
assert.equal(result.metrics.cpuQueries, 134244);
assert.equal(result.metrics.vegetationQueries, 134244);
assert.equal(result.metrics.maxAltitudeError, 0);
assert.equal(result.metrics.routeGridEntries, 737280);
assert.equal(result.metrics.lifecycleChecks.length, 13);
assert.equal(result.metrics.ownershipExample.held.uniqueBuffers, 1);
assert.equal(result.metrics.ownershipExample.held.residentBytes, 1048576);
assert.equal(result.metrics.ownershipExample.afterLastOwner.residentBytes, 0);
assert.equal(benchmark.pairs.length, 5);
for (const pair of benchmark.pairs) {
    assert.equal(pair.runs[0].checksum, pair.runs[1].checksum);
    assert(
        pair.runs.find((r) => r.variant === 'C').elapsedMs >
            pair.runs.find((r) => r.variant === 'A').elapsedMs
    );
}
assert(benchmark.ratio > 1);
const old = read(root + '/attempt-v2/benchmark.json');
assert(benchmark.ratio < old.ratio);
assert.equal(read(root + '/attempt-v1/test-receipt.json').exitCode, 1);
assert.equal(read(root + '/attempt-v2/test-receipt.json').exitCode, 0);
const scriptFiles = [
    'parent-store.mjs',
    'prototype.test.mjs',
    'run.mjs',
    'benchmark.mjs',
    'eslint.config.mjs',
    'finalize.mjs',
    'commit.mjs',
];
const commands = scriptFiles.map((file) => [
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
        ...scriptFiles.map((file) => root + '/' + file),
        main + '/' + report,
    ],
]);
commands.push([
    'node',
    [
        main + '/node_modules/eslint/bin/eslint.js',
        '--config',
        root + '/eslint.config.mjs',
        ...scriptFiles.map((file) => root + '/' + file),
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
        'Source unchanged; reuse qualified source checks. Seven pre-existing formatting errors remain; no global green claimed.',
});
const qualification = {
    at: new Date().toISOString(),
    decision:
        'ISOLATED_CPU_PROTOTYPE_EXACT_MEMORY_OWNERSHIP_VALIDATED_CPU_COST_RISK_NO_PROMOTION',
    checks: {
        actualConsumerNumericsExactOnFixtures: true,
        haloAndNormalBytesExact: true,
        sourceOwnershipBudgetAndCancellationPassed: true,
        logicalUniqueBuffersReturnToZero: true,
        noProductSourceChange: true,
        sourceInputsPinned: true,
        rejectedAttemptAndCostHistoryPreserved: true,
        scopedSyntaxFormatLintPassed: true,
        fiveGitWorkspacesPreserved: true,
        indexEmpty: true,
        remainingCpuCostExplicit: true,
    },
    memoryScope:
        'One store-owned 1MiB buffer for sixteen 512-square children, not heap/PSS or GPU reduction.',
    remainingCpuRatioLocal: benchmark.ratio,
    nativeComparisonRecommendedNow: false,
    next: 'Bounded prepared reads or hot-query cache, exact reference and explicit byte budget; decide whether to close CPU variant. No GPU/native/app integration while CPU cost unresolved.',
};
write(root + '/qualification-final.json', qualification);
assert.deepEqual(strip(snapshots()), before);
const files = [
    ...scriptFiles,
    'prettier.ignore',
    'tests.tap',
    'test-receipt.json',
    'results.json',
    'benchmark.json',
    'local-checks.json',
    'qualification-final.json',
    'HANDOFF.md',
    ...[
        'parent-store.mjs',
        'prototype.test.mjs',
        'run.mjs',
        'tests.tap',
        'test-receipt.json',
        'qualification.json',
    ].map((file) => 'attempt-v1/' + file),
    ...[
        'parent-store.mjs',
        'prototype.test.mjs',
        'benchmark.mjs',
        'tests.tap',
        'test-receipt.json',
        'results.json',
        'benchmark.json',
    ].map((file) => 'attempt-v2/' + file),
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
        checks: qualification.checks,
        archiveFiles: manifest.length,
        archiveBytes: manifest.reduce((n, f) => n + f.bytes, 0),
        decision: qualification.decision,
    })
);
