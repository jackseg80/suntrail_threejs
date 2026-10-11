import fs from 'node:fs';
import assert from 'node:assert/strict';
import { spawnSync, execFileSync } from 'node:child_process';
import { format } from 'prettier';
import { main, root, hash, candidateEntries, overlays } from './prepare.mjs';
import { documents } from './archive-files.mjs';
const read = (name) => JSON.parse(fs.readFileSync(root + '/' + name));
const write = (name, data) =>
    fs.writeFileSync(root + '/' + name, JSON.stringify(data, null, 2) + '\n', {
        flag: 'wx',
    });
const previous = JSON.parse(
    fs.readFileSync(
        main +
            '/outputs/progressive-terrain/normal-rg8-local-2026-10-11/rg-v1/preflight.json'
    )
);
for (const pin of previous.pins)
    assert.equal(hash(fs.readFileSync(main + '/' + pin.file)), pin.sha256);
const entries = candidateEntries();
assert.equal(entries.size, 7);
for (const [file, source] of overlays())
    assert.equal(
        await format(source, {
            parser: 'typescript',
            tabWidth: 4,
            singleQuote: true,
        }),
        entries.get(file)
    );
const tests = read('tests-v5.json'),
    types = read('typecheck.json'),
    result = read('worker-v1/results.json'),
    receipt = read('worker-v1/qualification.json');
assert.equal(tests.success, true);
assert.equal(tests.numTotalTests, 75);
assert.equal(tests.numPassedTests, 75);
assert.equal(tests.numFailedTests, 0);
assert.equal(types.candidateSources, 7);
assert.deepEqual(types.diagnostics, []);
assert.equal(result.rows.length, 21);
assert.equal(result.checks.length, 181);
assert(result.checks.every((c) => c.passed));
assert.deepEqual(receipt.errors, []);
assert.deepEqual(receipt.external, []);
assert.equal(receipt.localDelayedFetches, 1);
assert.equal(result.measurements.length, 10);
for (const size of [256, 512]) {
    const rows = result.measurements.filter((r) => r.size === size);
    assert.equal(rows.length, 5);
    rows.forEach((r, i) => {
        assert.equal(r.repetition, i + 1);
        assert.deepEqual(r.order, i % 2 ? [true, false] : [false, true]);
        assert.equal(r.rgBytes, size * size * 2);
    });
}
// Fixture/worker are preserved as actually executed. Formatting changes do not change their statements.
for (const file of [
    'fixture.mjs',
    'real-worker.mjs',
    'fixture.html',
    'prepare.mjs',
]) {
    const parser = file.endsWith('html') ? 'html' : 'babel';
    const options = {
        parser,
        singleQuote: true,
        tabWidth: 4,
        trailingComma: 'es5',
    };
    assert.equal(
        await format(fs.readFileSync(root + '/' + file, 'utf8'), options),
        await format(
            fs.readFileSync(root + '/worker-v1/' + file, 'utf8'),
            options
        )
    );
}
const git = (...args) =>
    execFileSync('git', args, {
        cwd: main,
        encoding: 'utf8',
        windowsHide: true,
    }).trim();
const baseline = read('preservation-before.json');
assert.equal(git('rev-parse', 'HEAD'), baseline[0].head);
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
const scripts = fs
    .readdirSync(root)
    .filter((f) => f.endsWith('.mjs'))
    .map((f) => root + '/' + f);
const testSources = fs
    .readdirSync(root)
    .filter((f) => f.endsWith('.ts'))
    .map((f) => root + '/' + f);
const candidateSources = [...entries.keys()].map(
    (f) => root + '/candidate/' + f
);
const commands = scripts.map((f) => ['--check', f]);
commands.push([
    main + '/node_modules/prettier/bin/prettier.cjs',
    '--check',
    '--ignore-path',
    root + '/prettier.ignore',
    ...scripts,
    ...testSources,
    root + '/fixture.html',
    root + '/HANDOFF.md',
    ...documents.map((f) => main + '/' + f),
]);
commands.push([
    main + '/node_modules/eslint/bin/eslint.js',
    '--config',
    root + '/eslint.config.mjs',
    ...scripts,
    ...testSources,
    ...candidateSources,
]);
const quality = [];
for (const args of commands) {
    const res = spawnSync(process.execPath, args, {
        cwd: main,
        encoding: 'utf8',
        windowsHide: true,
        timeout: 30000,
    });
    quality.push({
        args,
        exitCode: res.status,
        stdout: res.stdout,
        stderr: res.stderr,
    });
    if (res.status !== 0) {
        let n = 1;
        while (fs.existsSync(root + '/quality-failure-v' + n + '.json')) n++;
        write('quality-failure-v' + n + '.json', quality);
        throw new Error('Scoped quality failed');
    }
}
write('quality.json', quality);
write('review.json', {
    at: new Date().toISOString(),
    sourceHead: baseline[0].head,
    decision: receipt.decision,
    inputs: previous.pins,
    tests: 75,
    realWorkerPairs: 21,
    realWorkerAssertions: 181,
    medians: receipt.medians,
    checks: {
        candidateHashesAndGenerationExact: true,
        fullCandidateTypecheck: true,
        targetedTests: true,
        realWorkerBytesFallbackCancellation: true,
        coalescedResponseOwnership: true,
        boundedAlternatingLocalCostsRecorded: true,
        scopedSyntaxFormatLint: true,
        productAndDependenciesUnchanged: true,
    },
    limits: [
        'No product promotion or native PSS/FPS/energy evidence',
        'No complete application render in this lot',
        'Temporary RGBA allocation persists',
        'Mixed discarded bitmap not explicitly closed without final-owner proof',
        'Separate disposal guard not applied',
        'Historical product formatting errors untouched',
    ],
});
console.log(
    '75 tests and 21 real-worker pairs verified; local cost measured; no promotion.'
);
