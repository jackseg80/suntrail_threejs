import fs from 'node:fs';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { format } from 'prettier';
import { main, root, hash, candidateEntries } from './prepare.mjs';
import { candidateEntries as rgEntries } from '../normal-rg8-wiring-local-2026-10-11/prepare.mjs';
const read = (name) => JSON.parse(fs.readFileSync(root + '/' + name));
const write = (name, value) =>
    fs.writeFileSync(root + '/' + name, JSON.stringify(value, null, 2) + '\n', {
        flag: 'wx',
    });
const canonical = (source, file) =>
    format(source, {
        filepath: file,
        singleQuote: true,
        semi: true,
        tabWidth: 4,
        trailingComma: 'es5',
    });
const inputs = [];
for (const pin of read('pool-v3/preflight.json').pins) {
    if (pin.file.startsWith(root + '/')) {
        const name = pin.file.slice(root.length + 1);
        const consumed = fs.readFileSync(root + '/pool-v3/' + name, 'utf8');
        assert.equal(hash(consumed), pin.sha256);
        assert.equal(
            await canonical(consumed, name),
            await canonical(fs.readFileSync(pin.file, 'utf8'), name)
        );
    } else {
        assert.equal(hash(fs.readFileSync(pin.file)), pin.sha256);
        inputs.push(pin);
    }
}
assert.equal(
    await canonical(
        fs.readFileSync(root + '/pool-v3/materialPool.ts', 'utf8'),
        'materialPool.ts'
    ),
    candidateEntries().get('src/modules/materialPool.ts')
);
assert.equal(rgEntries().size, 7);
for (const name of ['typecheck-v3', 'typecheck-v4'])
    assert.deepEqual(read(name + '.json').diagnostics, []);
const tests = read('tests-v2.json');
assert.equal(tests.numTotalTests, 47);
assert.equal(tests.numPassedTests, 47);
assert(tests.success);
assert.equal(read('tests-v1.json').numPassedTests, 44);
const proof = read('pool-v3/qualification.json');
assert.equal(proof.referenceChecks, 326);
assert.equal(proof.candidateChecks, 326);
assert.equal(proof.referenceRetainedRGBytesAfterFive, 2621440);
assert.equal(proof.candidateRetainedRGBytesAfterFive, 0);
assert.equal(proof.served.length, 1);
assert.equal(
    proof.served[0].sha256,
    read('pool-v3/source-manifest.json').candidateSHA256
);
let maxCollectorMs = 0,
    maxJournalMs = 0;
for (const [name, candidate] of [
    ['reference', false],
    ['candidate', true],
]) {
    const result = read('pool-v3/' + name + '-results.json');
    assert.equal(result.checks.length, 326);
    assert(result.checks.every((c) => c.passed));
    assert.deepEqual(result.errors, []);
    assert.deepEqual(result.consoleErrors, []);
    assert.deepEqual(result.external, []);
    assert.equal(result.collection.collected, 200);
    assert.equal(result.collection.retainedNormalSlots, 0);
    for (const row of result.rows) {
        assert.equal(
            row.weak['normal-buffer'].alive,
            candidate ? 0 : row.cycle
        );
        assert.equal(
            row.shaderOwners.uniqueHeldNormalBytes,
            candidate ? 0 : row.cycle * 524288
        );
        assert.equal(row.released.rendererTextures, 1);
        assert.equal(row.released.cache.entries, 0);
        assert.equal(row.warmReleaseError, 0);
        assert.equal(row.finalReleaseError, 0);
        maxJournalMs = Math.max(maxJournalMs, row.instrumentationMs);
        for (const stage of [
            'loaded',
            'afterRestore',
            'evicted',
            'afterFirst',
            'lastOwner',
            'released',
        ])
            maxCollectorMs = Math.max(maxCollectorMs, row[stage].collectorMs);
    }
}
assert(maxCollectorMs <= 5 && maxJournalMs <= 5);
const before = read('preservation-before.json');
assert.deepEqual(
    before,
    JSON.parse(
        fs.readFileSync(
            main +
                '/outputs/progressive-terrain/normal-rg8-chain-local-2026-10-11/preservation-after-commit.json'
        )
    )
);
execFileSync(
    'git',
    [
        '-C',
        main,
        'diff',
        '--exit-code',
        '17ecefcb63a95f4e632809bb98451250d58d61a2',
        'HEAD',
        '--',
        'src',
    ],
    { windowsHide: true }
);
execFileSync(
    'git',
    ['-C', main, 'diff', '--exit-code', '--', 'src', 'node_modules'],
    { windowsHide: true }
);
const current = fs
    .readdirSync(root)
    .filter((f) => f.endsWith('.mjs') || f === 'pool.test.ts')
    .map((f) => root + '/' + f);
current.push(root + '/candidate/src/modules/materialPool.ts');
const quality = [];
const check = (label, args) => {
    const result = spawnSync(process.execPath, args, {
        cwd: main,
        encoding: 'utf8',
        windowsHide: true,
        timeout: 30000,
    });
    quality.push({
        label,
        status: result.status,
        error: result.error?.message ?? null,
        stdout: result.stdout,
        stderr: result.stderr,
    });
    if (result.status !== 0) {
        write('quality-failure-' + Date.now() + '.json', quality);
        assert.fail(label);
    }
};
for (const f of current.filter((f) => f.endsWith('.mjs')))
    check('node ' + f, ['--check', f]);
check('prettier current scope', [
    main + '/node_modules/prettier/bin/prettier.cjs',
    '--check',
    ...current,
    root + '/HANDOFF.md',
    main + '/docs/research/NORMALES_POOL_SAMPLERS_BORNE_LOCAL_2026-10-11.md',
    main + '/docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md',
]);
check('eslint current scope', [
    main + '/node_modules/eslint/bin/eslint.js',
    '--config',
    root + '/eslint.config.mjs',
    ...current,
]);
write('quality.json', quality);
const unitPins = [
    'pool.test.ts',
    'vitest.config.mjs',
    'candidate/src/modules/materialPool.ts',
].map((file) => ({ file, sha256: hash(fs.readFileSync(root + '/' + file)) }));
write('test-source-pins.json', unitPins);
write('review.json', {
    at: new Date().toISOString(),
    inputs,
    current: current.map((file) => ({
        file,
        sha256: hash(fs.readFileSync(file)),
    })),
    unitPins,
    tests: 47,
    fullCandidateDiagnostics: 0,
    browserChecks: 652,
    maxCollectorMs,
    maxJournalMs,
    canonicalSourcesEquivalent: true,
    mainSourceUnchanged: true,
    dependenciesUnchanged: true,
    noDeviceAccess: true,
    noPromotion: true,
});
console.log(
    JSON.stringify({
        tests: 47,
        browserChecks: 652,
        maxCollectorMs,
        maxJournalMs,
        canonicalSourcesEquivalent: true,
        noPromotion: true,
    })
);
