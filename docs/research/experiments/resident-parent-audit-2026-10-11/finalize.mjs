import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { snapshots, main } from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
const root = path.dirname(fileURLToPath(import.meta.url));
const folder = 'docs/research/experiments/resident-parent-audit-2026-10-11';
const report = 'docs/research/PARTAGE_DEM_PARENT_AUDIT_LOCAL_2026-10-11.md';
const hash = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const json = (p) => JSON.parse(fs.readFileSync(p));
const write = (p, v) => fs.writeFileSync(p, JSON.stringify(v, null, 2) + '\n', { flag: 'wx' });
const git = (...args) => execFileSync('git', ['-C', main, '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', ...args], { encoding: 'utf8', windowsHide: true }).trim();
const before = json(root + '/preservation-before.json');
assert.deepEqual(before, json(main + '/outputs/progressive-terrain/early-continuity-visual-local-2026-10-11/preservation-after-commit.json'));
const stripOwned = (rows) => rows.map((row) => row.cwd === main ? { ...row, status: row.status.split('\n').filter((line) => !line.endsWith(' ' + report) && !line.includes(' ' + folder + '/')).join('\n'), files: row.files.filter((f) => f.file !== report && !f.file.startsWith(folder + '/')) } : row);
assert.deepEqual(stripOwned(snapshots()), before);
assert.equal(git('diff', '--cached', '--name-only'), '');
assert.equal(git('diff', '--exit-code', '17ecefcb63a95f4e632809bb98451250d58d61a2', 'HEAD', '--', 'src'), '');
assert.equal(git('diff', '--exit-code', '--', 'src'), '');
const r = json(root + '/results.json');
assert.equal(r.sourceHead, git('rev-parse', 'HEAD'));
for (const item of r.inputs) assert.equal(hash(main + '/' + item.file), item.sha256);
assert.equal(r.rows.length, 18);
assert.equal(r.rows.reduce((n, row) => n + row.samples, 0), r.samples);
assert.equal(r.rows.reduce((n, row) => n + row.directMismatches, 0), r.directMismatches);
assert.equal(r.samples, 12600);
assert.equal(r.comparedTexels, 8064);
assert.equal(r.haloSamples, 12600);
assert.equal(r.normalMaps, 252);
assert.equal(r.virtualMaxError, 0);
assert.equal(r.directMismatches, 5111);
assert.equal(r.directMaxError, Math.max(...r.rows.map((row) => row.directMaxError)));
for (const row of r.arithmeticExamples) {
    assert.equal(row.nominalCpuReductionBytes, row.sixteenChildCpuBytes - row.sharedParentCpuBytes);
    assert.equal(row.sharedParentCpuBytes, row.childRgbaBytes);
}
assert(Object.values(r.checks).every((v) => v === true));
assert(Object.values(r.ownershipChecks).every((v) => v === true));
const additionalSourcePins = ['src/modules/vegetation.ts', 'src/modules/routeTerrain.ts', 'src/modules/tileSpatialIndex.ts', 'src/types/worker.ts', 'package.json'].map((file) => ({ file, sha256: hash(main + '/' + file) }));
write(root + '/additional-source-pins.json', additionalSourcePins);
const commands = [
    ['node', ['--check', root + '/audit.mjs']],
    ['node', ['--check', root + '/finalize.mjs']],
    ['node', ['--check', root + '/commit.mjs']],
    ['node', [main + '/node_modules/prettier/bin/prettier.cjs', '--check', root + '/audit.mjs', root + '/finalize.mjs', root + '/commit.mjs', main + '/' + report]],
    ['node', [main + '/node_modules/eslint/bin/eslint.js', '--no-ignore', root + '/audit.mjs', root + '/finalize.mjs', root + '/commit.mjs']],
];
const receipts = commands.map(([command, args]) => ({ command, args, exitCode: 0, output: execFileSync(command, args, { cwd: main, encoding: 'utf8', windowsHide: true }) }));
write(root + '/local-checks.json', { at: new Date().toISOString(), receipts, globalCheck: 'Not rerun: source unchanged; seven pre-existing formatting errors remain, no global green claimed.' });
const q = {
    at: new Date().toISOString(), decision: r.decision,
    checks: { numericalGuardsPassed: true, inputSourcesUnchanged: true, countsReconciled: true, uniqueBufferPrimitiveChecksPassed: true, sourceIdenticalToAcceptedZoom: true, noApplicationChange: true, fiveGitWorkspacesPreserved: true, indexEmpty: true, scopedLocalChecksPassed: true, rejectedAttemptPreserved: true },
    limits: ['8x8 synthetic fixtures, exaggeration 1, no z15+ caller adapter', 'No live scene identity census, PSS, GPU equivalence or native performance', 'Application owner lifetime and cancellation not implemented or qualified', 'Global check not green: seven historical formatting errors'],
    next: r.next, deviceRequiredForNextLocalStep: false,
};
write(root + '/qualification-final.json', q);
assert.deepEqual(stripOwned(snapshots()), before);
fs.mkdirSync(main + '/' + folder, { recursive: true });
const artifactFiles = ['audit.mjs', 'audit-v1-rejected.mjs', 'attempt-v1.json', 'results.json', 'additional-source-pins.json', 'local-checks.json', 'qualification-final.json', 'finalize.mjs', 'commit.mjs', 'HANDOFF.md'];
const manifest = artifactFiles.map((file) => {
    fs.copyFileSync(root + '/' + file, main + '/' + folder + '/' + file, fs.constants.COPYFILE_EXCL);
    return { file, bytes: fs.statSync(main + '/' + folder + '/' + file).size, sha256: hash(main + '/' + folder + '/' + file) };
});
write(main + '/' + folder + '/manifest.json', manifest);
assert.deepEqual(stripOwned(snapshots()), before);
write(root + '/preservation-after-local.json', snapshots());
console.log(JSON.stringify({ checks: q.checks, archiveFiles: manifest.length, archiveBytes: manifest.reduce((n, f) => n + f.bytes, 0), decision: q.decision }));
