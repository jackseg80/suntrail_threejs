import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { spawnSync, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { patchModule, originalDelete, guardedDelete } from './patch.mjs';
const root = path.dirname(fileURLToPath(import.meta.url)),
    main = 'D:/Python/suntrail_threejs';
const read = (file) => JSON.parse(fs.readFileSync(root + '/' + file));
const hash = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex');
const write = (file, value) =>
    fs.writeFileSync(root + '/' + file, JSON.stringify(value, null, 2) + '\n', {
        flag: 'wx',
    });
const r = read('counter-v1/results.json'),
    p = read('counter-v1/preflight.json');
assert.equal(r.decision, 'ISOLATED_DELETE_GUARD_LOCAL_PASS_NO_PROMOTION');
assert(Object.values(r.checks).every((v) => v === true));
assert.equal(r.results.length, 20);
assert.equal(
    r.results.reduce((n, c) => n + c.checks.length, 0),
    636
);
assert.equal(
    new Set(
        r.results.map((c) => [c.candidate, c.compact, c.scenario].join('/'))
    ).size,
    20
);
for (const c of r.results) {
    assert(c.checks.every((x) => x.passed));
    assert.equal(c.glMethodsWrapped, false);
    assert.equal(c.final.error, c.candidate ? 0 : 1282);
    assert.equal(c.final.textures, 0);
    assert(c.final.oldTextureCounts.every((n) => n === 0));
    assert.equal(c.final.normalListeners, 0);
    assert.equal(c.final.bitmapWidth, 5);
    assert.equal(c.snapshots.length, c.scenario === 'five-restores' ? 5 : 1);
    if (c.scenario === 'five-restores')
        assert.equal(c.snapshots.at(-1).normalListeners, 6);
}
assert.equal(r.external.length, 0);
assert.equal(r.errors.length, 0);
for (const pin of p.pins)
    assert.equal(hash(fs.readFileSync(main + '/' + pin.file)), pin.sha256);
const module = fs.readFileSync(
    main + '/node_modules/three/build/three.module.js',
    'utf8'
);
assert.equal(hash(module), p.patch.originalSHA256);
assert.equal(hash(patchModule(module)), p.patch.candidateSHA256);
assert.equal(
    patchModule(module).replace(guardedDelete, originalDelete),
    module
);
for (const candidate of [false, true])
    assert(
        r.transforms.some(
            (t) =>
                t.candidate === candidate &&
                t.servedSHA256 ===
                    (candidate
                        ? p.patch.candidateSHA256
                        : p.patch.originalSHA256)
        )
    );
const git = (...args) =>
    execFileSync('git', args, {
        cwd: main,
        encoding: 'utf8',
        windowsHide: true,
    }).trim();
assert.equal(git('rev-parse', 'HEAD'), p.sourceHead);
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
    'run.mjs',
    'patch.mjs',
    'review.mjs',
    'finalize.mjs',
    'commit.mjs',
    'eslint.config.mjs',
].map((f) => root + '/' + f);
const documents = [
    'docs/research/NORMALES_RESTAURATION_LIBERATION_LOCALE_2026-10-11.md',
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
    sourceHead: p.sourceHead,
    decision: r.decision,
    cases: 20,
    assertions: 636,
    referenceError: 1282,
    candidateError: 0,
    inputs: p.pins,
    checks: {
        isolatedModuleGuardOnly: true,
        referenceFailureConfirmed: true,
        candidateCasesPass: true,
        pixelsExact: true,
        ownersPreserved: true,
        bookkeepingReleased: true,
        bitmapPreserved: true,
        liveListenersLimitRecorded: true,
        productAndDependenciesUnchanged: true,
        scopedSyntaxFormatLint: true,
    },
    limits: [
        'No app/native/PSS/FPS qualification',
        'Live listeners remain until dispose, not full renderer retention cleanup',
        'Global product format errors unchanged',
    ],
});
console.log(
    'Twenty counter-test cases and scoped quality validated; no product promotion.'
);
