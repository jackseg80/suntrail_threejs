import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { spawnSync, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url)),
    main = 'D:/Python/suntrail_threejs';
const read = (p) => JSON.parse(fs.readFileSync(root + '/' + p));
const hash = (p) =>
    crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const write = (file, v) =>
    fs.writeFileSync(root + '/' + file, JSON.stringify(v, null, 2) + '\n', {
        flag: 'wx',
    });
assert(!fs.existsSync(root + '/review.json'), 'Do not overwrite qualification');
const r = read('audit-v5/partial.json'),
    c = read('audit-v6/results.json'),
    pins = read('audit-v6/preflight.json');
assert.equal(r.checks.length, 58);
assert.equal(r.checks.filter((x) => x.passed).length, 57);
assert.deepEqual(
    r.checks
        .filter((x) => !x.passed)
        .map((x) => [x.label, x.detail.releaseError]),
    [['post restore release no error', 1282]]
);
assert.equal(c.before.error, 0);
assert.equal(c.afterRestore.error, 0);
assert.equal(c.afterDispose.error, 1282);
assert.equal(c.before.disposeListeners, 1);
assert.equal(c.afterRestore.disposeListeners, 2);
assert.equal(c.glMethodsWrapped, false);
assert.equal(c.afterDispose.textures, 0);
assert.equal(c.expectedLossError, 37442);
assert.equal(c.eventError, 0);
assert(read('audit-v6/receipt.json').passed);
assert.equal(r.observations.length, 6);
assert.equal(r.cycles.length, 5);
assert(r.cycles.every((x) => x.before === x.after));
assert.equal(pins.installedThree, '0.184.0');
for (const p of pins.inputs) assert.equal(hash(main + '/' + p.file), p.sha256);
const src = (file) => fs.readFileSync(main + '/' + file, 'utf8');
assert(
    src('src/modules/workerManager.ts').includes('useCompactNormalmap: true')
);
assert(
    src('src/modules/terrain.ts').includes(
        'terrainUniforms.uCompactNormalmap.value = 1.0'
    )
);
assert.equal(
    execFileSync(
        'git',
        [
            'diff',
            '--exit-code',
            '17ecefcb63a95f4e632809bb98451250d58d61a2',
            'HEAD',
            '--',
            'src',
        ],
        { cwd: main, encoding: 'utf8' }
    ),
    ''
);
assert.equal(
    execFileSync('git', ['diff', '--exit-code', '--', 'src'], {
        cwd: main,
        encoding: 'utf8',
    }),
    ''
);
const current = [
    'fixture.mjs',
    'run.mjs',
    'review.mjs',
    'finalize.mjs',
    'commit.mjs',
    'eslint.config.mjs',
];
const docs = [
    'docs/research/NORMALES_TEXTURES_FORMAT_PROPRIETAIRES_2026-10-11.md',
    'docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md',
];
const commands = current.map((f) => ['--check', root + '/' + f]);
commands.push([
    main + '/node_modules/prettier/bin/prettier.cjs',
    '--check',
    '--ignore-path',
    root + '/prettier.ignore',
    ...current.map((f) => root + '/' + f),
    root + '/fixture.html',
    root + '/HANDOFF.md',
    ...docs.map((f) => main + '/' + f),
]);
commands.push([
    main + '/node_modules/eslint/bin/eslint.js',
    '--config',
    root + '/eslint.config.mjs',
    ...current.map((f) => root + '/' + f),
]);
const receipts = [];
for (const args of commands) {
    const p = spawnSync(process.execPath, args, {
        cwd: main,
        encoding: 'utf8',
        windowsHide: true,
    });
    receipts.push({
        args,
        exitCode: p.status,
        stdout: p.stdout,
        stderr: p.stderr,
    });
    if (p.status !== 0) {
        write('quality-failure.json', receipts);
        throw new Error('Scoped quality check failed');
    }
}
write('quality.json', receipts);
write('review.json', {
    at: new Date().toISOString(),
    sourceHead: pins.sourceHead,
    decision: 'REFERENCE_NORMAL_RGBA8_CONFIRMED_RESTORE_DISPOSAL_OPEN',
    checks: {
        physicalRGBA8SixCases: true,
        noRepeatInitUpload: true,
        realCacheOwnersSynthetic: true,
        fiveOrdinaryCyclesNoGpuObjectAccumulation: true,
        restorePixelsExact: true,
        restoreDisposalFailurePreserved: true,
        uninstrumentedControlConfirmsFailure: true,
        sourceUnchanged: true,
        scopedSyntaxFormatLint: true,
    },
    runtimePassed: 57,
    runtimeTotal: 58,
    controlProofAssertions: 7,
    normal512GpuTexelBytes: 1048576,
    proposedRG8OnlyNominalBytes: 524288,
    inputs: pins.inputs,
    limits: [
        'No product change or RG candidate',
        'No native PSS/FPS/energy claim',
        'Global source formatting has seven historical failures; not rerun because unchanged',
        'v1 interrupted without saved script copy; preserved as unqualified',
        'Context restore baseline remains negative; no threshold relaxation',
    ],
});
console.log(
    'Evidence and scoped quality validated; baseline restore disposal remains negative.'
);
