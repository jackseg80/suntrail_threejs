import fs from 'node:fs';
import assert from 'node:assert/strict';
import { spawnSync, execFileSync } from 'node:child_process';
import { format } from 'prettier';
import { root, main, hash } from './overlay.mjs';
import { candidateEntries } from '../normal-rg8-wiring-local-2026-10-11/prepare.mjs';
import { documents } from './archive-files.mjs';
const read = (name) => JSON.parse(fs.readFileSync(root + '/' + name));
const write = (name, data) =>
    fs.writeFileSync(root + '/' + name, JSON.stringify(data, null, 2) + '\n', {
        flag: 'wx',
    });
const inputs = [];
for (const pin of read('chain-v5/preflight.json').pins) {
    if (
        pin.file.startsWith(
            'outputs/progressive-terrain/normal-rg8-chain-local-2026-10-11/'
        )
    ) {
        const name = pin.file.split('/').at(-1);
        assert.equal(
            hash(fs.readFileSync(root + '/chain-v5/' + name)),
            pin.sha256
        );
    } else {
        assert.equal(hash(fs.readFileSync(main + '/' + pin.file)), pin.sha256);
        inputs.push(pin);
    }
}
assert.equal(candidateEntries().size, 7);
const proof = read('chain-v5/qualification.json');
assert.equal(proof.cycles, 20);
assert.equal(proof.actualFrameParityPairs, 10);
assert.deepEqual(proof.errors, []);
assert.deepEqual(proof.external, []);
let totalChecks = 0,
    maxCollectorMs = 0,
    maxObserverMs = 0;
for (const axis of proof.axes) {
    const r = read('chain-v5/' + axis.name + '-results.json');
    assert.equal(r.checks.length, 232);
    assert(r.checks.every((c) => c.passed));
    assert.equal(r.cycles.length, 5);
    totalChecks += r.checks.length;
    for (const c of r.cycles) {
        assert.equal(c.loaded.normalGPUBytes, axis.rg ? 1048576 : 2097152);
        assert.equal(
            c.loaded.cache.estimatedTextureBytes,
            axis.rg ? 5242880 : 6291456
        );
        assert.equal(c.loaded.uniqueNormalArrayBytes, axis.rg ? 524288 : 0);
        assert.equal(c.loaded.uniqueDEMArrayBytes, 1048576);
        assert.equal(c.released.rendererTextures, 1);
        assert.equal(c.released.cache.entries, 0);
        assert.equal(c.released.uniqueNormalTextures, 0);
        assert.equal(c.warmReleaseError, axis.guarded ? 0 : 1282);
        assert.equal(c.finalReleaseError, axis.guarded ? 0 : 1282);
        maxObserverMs = Math.max(maxObserverMs, c.instrumentationMs);
        for (const stage of [
            'loaded',
            'afterRestore',
            'evicted',
            'afterFirst',
            'lastOwner',
            'released',
        ])
            maxCollectorMs = Math.max(maxCollectorMs, c[stage].collectorMs);
    }
    const afterFive = r.gcSnapshots[5].weak;
    if (axis.rg) {
        assert.equal(afterFive['normal-buffer'].alive, 5);
        assert.equal(r.gcSnapshots[6].weak['normal-buffer'].alive, 0);
    }
    assert.equal(afterFive['dem-buffer'].alive, 0);
}
assert.equal(totalChecks, 928);
assert(maxCollectorMs <= 5 && maxObserverMs <= 5);
const retained = read('retainers-v2/qualification.json'),
    cleanup = read('cleanup-v1/qualification.json');
assert.equal(retained.afterFiveRetainedRGBytes, 2621440);
assert.equal(retained.afterMaterialPoolRetainedRGBytes, 2621440);
assert.equal(retained.afterRendererTeardownRetainedRGBytes, 0);
assert.equal(retained.historicalUniformBytes, 2621440);
assert.equal(cleanup.referenceRetainedRGBytesAfterFive, 2621440);
assert.equal(cleanup.candidateRetainedRGBytesAfterFive, 0);
assert.equal(cleanup.actualFrameParityPairs, 5);
assert(cleanup.cleanupTotalMs <= 5);
for (const mode of ['ordinary', 'restored']) {
    const r = read('retainers-v2/' + mode + '-results.json');
    assert.equal(r.checks, mode === 'ordinary' ? 227 : 232);
    r.rows.forEach((row, i) =>
        assert.equal(
            row.shaderOwners.uniqueHeldNormalBytes,
            mode === 'ordinary' ? 0 : (i + 1) * 524288
        )
    );
}
for (const mode of ['reference', 'candidate']) {
    const r = read('cleanup-v1/' + mode + '-results.json');
    assert.equal(r.checks, 232);
    r.rows.forEach((row, i) => {
        assert.equal(
            row.shaderOwners.uniqueHeldNormalBytes,
            mode === 'candidate' ? 0 : (i + 1) * 524288
        );
        assert.equal(
            row.weak['normal-buffer'].alive,
            mode === 'candidate' ? 0 : i + 1
        );
    });
}
for (const name of [
    'fixture.mjs',
    'bootstrap.mjs',
    'boundaries.mjs',
    'fixture-state.mjs',
    'fixture-loader.mjs',
    'overlay.mjs',
    'cleanup.mjs',
    'fixture.html',
]) {
    const options = {
        parser: name.endsWith('html') ? 'html' : 'babel',
        tabWidth: 4,
        singleQuote: true,
        trailingComma: 'es5',
    };
    assert.equal(
        await format(fs.readFileSync(root + '/' + name, 'utf8'), options),
        await format(
            fs
                .readFileSync(root + '/cleanup-v1/' + name, 'utf8')
                .replace(
                    "import { calls, configureFixture } from './fixture-loader.mjs';",
                    "import { configureFixture } from './fixture-loader.mjs';"
                ),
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
assert.equal(
    git('rev-parse', 'HEAD'),
    read('preservation-before.json')[0].head
);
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
const commands = scripts.map((f) => ['--check', f]);
commands.push([
    main + '/node_modules/prettier/bin/prettier.cjs',
    '--check',
    '--ignore-path',
    root + '/prettier.ignore',
    ...scripts,
    root + '/fixture.html',
    root + '/HANDOFF.md',
    ...documents.map((f) => main + '/' + f),
]);
commands.push([
    main + '/node_modules/eslint/bin/eslint.js',
    '--config',
    root + '/eslint.config.mjs',
    ...scripts,
]);
const receipts = [];
for (const args of commands) {
    const r = spawnSync(process.execPath, args, {
        cwd: main,
        encoding: 'utf8',
        windowsHide: true,
        timeout: 30000,
    });
    receipts.push({
        args,
        exitCode: r.status,
        stdout: r.stdout,
        stderr: r.stderr,
    });
    if (r.status !== 0) {
        let n = 1;
        while (fs.existsSync(root + '/quality-failure-v' + n + '.json')) n++;
        write('quality-failure-v' + n + '.json', receipts);
        throw new Error('Scoped quality failed');
    }
}
write('quality.json', receipts);
write('review.json', {
    at: new Date().toISOString(),
    sourceHead: git('rev-parse', 'HEAD'),
    decision: 'HISTORICAL_SAMPLER_CLEANUP_LOCAL_COUNTERTEST_PASS_NO_PROMOTION',
    inputs,
    realChainChecks: 928,
    retainerChecks: 459,
    cleanupChecks: 464,
    actualFrameParityPairs: 15,
    maxCollectorMs,
    maxObserverMs,
    cleanupTotalMs: cleanup.cleanupTotalMs,
    checks: {
        realChainFunctionalPass: true,
        physicalRGResourcesConfirmed: true,
        ownersAndWarmCachePreserved: true,
        restoredRetentionRecorded: true,
        ordinaryVsRestoredCountertest: true,
        historicalUniformOwnershipAttributed: true,
        isolatedCleanupReleasesRGWithoutTeardown: true,
        errorsAndNegativeAttemptsPreserved: true,
        scopedSyntaxFormatLint: true,
        candidateSourcesAndProductUnchanged: true,
    },
    limits: [
        'Fixture data/ancillary boundaries; shadows/depth render/navigation not qualified',
        'GC/backing/texel metrics are not native PSS/peak/FPS/energy',
        'Bitmap wrapper native lifetime remains unknown',
        'Cleanup adapter not wired to production materialPool',
        'Dependency disposal guard remains separate',
        'Global historical formatting faults unchanged',
    ],
});
console.log(
    JSON.stringify({
        realChainChecks: 928,
        retainerChecks: 459,
        cleanupChecks: 464,
        retainedRG: 2621440,
        cleanupRetainedRG: 0,
        noPromotion: true,
    })
);
