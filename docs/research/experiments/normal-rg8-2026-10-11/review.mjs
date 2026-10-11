import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { spawnSync, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url)),
    main = 'D:/Python/suntrail_threejs';
const read = (file) => JSON.parse(fs.readFileSync(root + '/' + file));
const hash = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex');
const write = (file, value) =>
    fs.writeFileSync(root + '/' + file, JSON.stringify(value, null, 2) + '\n', {
        flag: 'wx',
    });
const preflight = read('rg-v1/preflight.json'),
    summary = read('rg-v1/results.json');
assert.equal(summary.decision, 'COMPACT_RG8_LOCAL_FORMAT_PASS_NO_PROMOTION');
assert(Object.values(summary.checks).every((v) => v === true));
for (const pin of preflight.pins)
    assert.equal(hash(fs.readFileSync(main + '/' + pin.file)), pin.sha256);
for (const file of [
    'fixture.html',
    'fixture.mjs',
    'worker.mjs',
    'bank.mjs',
    'payload.mjs',
    'patch.mjs',
    'run.mjs',
])
    assert.equal(
        hash(fs.readFileSync(root + '/' + file)),
        hash(fs.readFileSync(root + '/rg-v1/' + file))
    );
assert.equal(summary.errors.length, 0);
assert.equal(summary.external.length, 0);
let totalChecks = 0,
    comparedDecodedPixels = 0;
for (const guarded of [false, true]) {
    const r = read(
        'rg-v1/' + (guarded ? 'guarded' : 'original') + '-results.json'
    );
    assert.equal(r.guarded, guarded);
    assert.equal(r.checks.length, 410);
    assert(r.checks.every((c) => c.passed));
    totalChecks += r.checks.length;
    assert.equal(r.observations.length, 18);
    assert.equal(
        new Set(r.observations.map((o) => o.fixture + '/' + o.compact)).size,
        18
    );
    assert.equal(r.cycles.length, 5);
    assert(
        r.cycles.every(
            (c) =>
                c.textures === 2 &&
                c.candidateOwnedArrayBytes === 70 &&
                c.pixelsIdentical
        )
    );
    assert.equal(r.referenceReleaseError, guarded ? 0 : 1282);
    assert.equal(r.candidateReleaseError, guarded ? 0 : 1282);
    for (const o of r.observations) {
        assert.equal(o.referenceNominalGpuBytes, o.w * o.h * 4);
        assert.equal(
            o.candidateNominalGpuBytes,
            o.w * o.h * (o.compact ? 2 : 4)
        );
        assert.equal(o.candidateFormat, o.compact ? 'RG8' : 'RGBA8');
        assert.equal(o.normalComputedTransientRGBABytes, o.w * o.h * 4);
        assert.equal(
            o.candidateRetainedArrayBytes,
            o.compact ? o.w * o.h * 2 : 0
        );
        assert(
            o.workerTransport.reference.senderDetached &&
                o.workerTransport.candidate.senderDetached
        );
        assert.equal(
            o.workerTransport.candidate.transport,
            o.compact ? 'ArrayBuffer' : 'ImageBitmap'
        );
        assert.equal(o.allocationCalls.length, 2);
        assert.equal(o.allocationCalls[0].args[2], 32856);
        assert.equal(o.allocationCalls[1].args[2], o.compact ? 33323 : 32856);
        comparedDecodedPixels += o.comparedDecodedPixels;
    }
    assert.equal(
        r.calls.filter((c) => c.method === 'generateMipmap').length,
        0
    );
    const typedUploads = r.calls.filter(
        (c) => c.method === 'texSubImage2D' && c.args[8]?.kind === 'typed'
    );
    assert.equal(typedUploads.length, 16);
    for (const u of typedUploads) {
        assert.equal(u.args[6], 33319);
        assert.equal(u.args[7], 5121);
        assert.equal(u.args[8].bytes, u.args[4] * u.args[5] * 2);
    }
    assert(
        summary.transforms.some(
            (t) =>
                t.guarded === guarded &&
                t.servedSHA256 ===
                    (guarded
                        ? preflight.guardedThreeSHA256
                        : preflight.originalThreeSHA256)
        )
    );
}
assert.equal(totalChecks, 820);
assert.equal(comparedDecodedPixels, 5335576);
const git = (...args) =>
    execFileSync('git', args, {
        cwd: main,
        encoding: 'utf8',
        windowsHide: true,
    }).trim();
assert.equal(git('rev-parse', 'HEAD'), preflight.sourceHead);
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
const scripts = [
    'fixture.mjs',
    'worker.mjs',
    'bank.mjs',
    'payload.mjs',
    'patch.mjs',
    'run.mjs',
    'review.mjs',
    'finalize.mjs',
    'commit.mjs',
    'eslint.config.mjs',
].map((f) => root + '/' + f);
const documents = [
    'docs/research/NORMALES_RG8_PROTOTYPE_LOCAL_2026-10-11.md',
    'docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md',
].map((f) => main + '/' + f);
const commands = scripts.map((f) => ['--check', f]);
commands.push([
    main + '/node_modules/prettier/bin/prettier.cjs',
    '--check',
    '--ignore-path',
    root + '/prettier.ignore',
    ...scripts,
    root + '/fixture.html',
    root + '/HANDOFF.md',
    ...documents,
]);
commands.push([
    main + '/node_modules/eslint/bin/eslint.js',
    '--config',
    root + '/eslint.config.mjs',
    ...scripts,
]);
const receipts = [];
for (const args of commands) {
    const c = spawnSync(process.execPath, args, {
        cwd: main,
        encoding: 'utf8',
        windowsHide: true,
    });
    receipts.push({
        args,
        exitCode: c.status,
        stdout: c.stdout,
        stderr: c.stderr,
    });
    if (c.status !== 0) {
        write('quality-failure.json', receipts);
        throw new Error('Scoped quality failed');
    }
}
write('quality.json', receipts);
write('review.json', {
    at: new Date().toISOString(),
    sourceHead: preflight.sourceHead,
    decision: summary.decision,
    comparisons: 36,
    assertions: 820,
    comparedDecodedPixels,
    inputs: preflight.pins,
    checks: {
        physicalRG8Confirmed: true,
        bytesAndRendersExact: true,
        realWorkerTransferPass: true,
        noncompactFallbackPass: true,
        oddRowsAndParentHaloPass: true,
        cacheAndRestorationPass: true,
        disposalAxesSeparated: true,
        transientRGBAAndRetainedCpuBytesRecorded: true,
        productAndDependenciesUnchanged: true,
        scopedSyntaxFormatLint: true,
    },
    nominal512: {
        referenceGpuTexels: 1048576,
        candidateGpuTexels: 524288,
        candidateCpuArray: 524288,
        transientComputedRGBA: 1048576,
    },
    limits: [
        'No product integration',
        'Dedicated prototype worker, not application worker',
        'No PSS/frame/energy or packing-cost claim',
        'Original disposal failure persists for both formats without separate guard',
        'Global product formatting errors unchanged',
    ],
});
console.log(
    'Thirty-six RG normal pairs, physical uploads and scoped quality validated; no promotion.'
);
