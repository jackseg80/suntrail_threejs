import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {hash, assertPrepared} from './prepare.mjs';
import {snapshots, main} from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
const root = path.dirname(fileURLToPath(import.meta.url));
const folder = 'docs/research/experiments/prefilter-attribution-native-2026-10-11';
await assertPrepared();
const proof = JSON.parse(fs.readFileSync(root + '/qualification-native-final.json'));
assert(Object.values(proof.checks).every(v => v === true));
assert.equal(hash(main + '/' + folder + '/manifest.json'), proof.archiveManifestSHA256);
const manifest = JSON.parse(fs.readFileSync(main + '/' + folder + '/manifest.json'));
for (const item of manifest) assert.equal(hash(main + '/' + folder + '/' + item.file), item.sha256);
const owned = ['docs/research/CONTINUITE_2D_3D_PREFILTRE_DETAILLE_A53_2026-10-11.md',
    ...manifest.map(item => folder + '/' + item.file), folder + '/manifest.json'].sort();
const before = JSON.parse(fs.readFileSync(root + '/preservation-after-commit.json'));
const normalized = snapshots().map(row => row.cwd === main ? {
    ...row, index: row.index.split('\n').filter(file => file && !owned.includes(file)).join('\n'),
    status: row.status.split('\n').filter(line => !owned.some(file => line.endsWith(' ' + file))).join('\n'),
    files: row.files.filter(item => !owned.includes(item.file))
} : row);
assert.deepEqual(normalized, before);
assert(!fs.existsSync(root + '/commit-native-receipt.json'), 'Preserve receipt');
const git = (...args) => execFileSync('git', ['-C', main, '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', ...args],
    {encoding: 'utf8', windowsHide: true}).trim();
assert(git('diff', '--cached', '--name-only').split('\n').filter(Boolean).every(file => owned.includes(file)));
git('add', '-f', '--', ...owned);
assert.deepEqual(git('diff', '--cached', '--name-only').split('\n').sort(), owned);
git('diff', '--cached', '--check');
const result = git('commit', '-m', 'docs(terrain): close A53 early admission with measured phase-summary abort');
const head = git('rev-parse', 'HEAD');
const after = snapshots();
assert.deepEqual(after, before.map(row => row.cwd === main ? {...row, head} : row));
fs.writeFileSync(root + '/preservation-after-native-commit.json', JSON.stringify(after, null, 2) + '\n', {flag: 'wx'});
const receipt = {at: new Date().toISOString(), head, result, owned,
    checks: {qualifiedArchiveHashes: true, stagedScopeExact: true, stagedDiffCheck: true, fiveWorkspacesPreserved: true}, push: false};
fs.writeFileSync(root + '/commit-native-receipt.json', JSON.stringify(receipt, null, 2) + '\n', {flag: 'wx'});
console.log(JSON.stringify({head, files: owned.length, checks: receipt.checks, push: false}));
