import fs from 'node:fs';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import { root, main, hash, readJSON, save } from './assembly.mjs';
import { folder, documents } from './archive.mjs';
import { snapshots } from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
const q = readJSON(root + '/qualification-prepared.json'),
    before = readJSON(root + '/preservation-before.json');
assert(Object.values(q.checks).every((v) => v === true));
for (const pin of q.dependencies)
    assert.equal(hash(fs.readFileSync(root + '/' + pin.file)), pin.sha256);
for (const pin of [...q.mainSourcePins, ...q.documentPins])
    assert.equal(hash(fs.readFileSync(main + '/' + pin.file)), pin.sha256);
async function artifactHash(file) {
    const result = crypto.createHash('sha256');
    for await (const chunk of fs.createReadStream(file)) result.update(chunk);
    return result.digest('hex');
}
for (const pin of [q.reference, q.candidate])
    assert.equal(await artifactHash(root + '/' + pin.file), pin.sha256);
const manifest = readJSON(main + '/' + folder + '/manifest.json');
for (const pin of manifest)
    assert.equal(
        hash(fs.readFileSync(main + '/' + folder + '/' + pin.file)),
        pin.sha256
    );
const owned = [
    ...documents,
    folder + '/manifest.json',
    ...manifest.map((p) => folder + '/' + p.file),
].sort();
const strip = (rows) =>
    rows.map((row) =>
        row.cwd === main
            ? {
                  ...row,
                  status: row.status
                      .split('\n')
                      .filter(
                          (line) => !owned.some((f) => line.endsWith(' ' + f))
                      )
                      .join('\n'),
                  files: row.files.filter((f) => !owned.includes(f.file)),
              }
            : row
    );
assert.deepEqual(strip(snapshots()), before);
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
assert.equal(git('diff', '--cached', '--name-only'), '');
git('add', '-f', '--', ...owned);
assert.deepEqual(
    git('diff', '--cached', '--name-only').split('\n').sort(),
    owned
);
git('diff', '--cached', '--check');
const result = git(
    'commit',
    '-m',
    'test(terrain): prepare isolated RG8 diagnostic APK pair without source copies'
);
const head = git('rev-parse', 'HEAD'),
    after = snapshots();
assert.deepEqual(
    after,
    before.map((row) => (row.cwd === main ? { ...row, head } : row))
);
save('preservation-after-commit.json', after);
save('commit-receipt.json', {
    at: new Date().toISOString(),
    head,
    result,
    owned,
    indexEmpty: true,
    fiveWorkspacesPreserved: true,
    push: false,
});
console.log(
    JSON.stringify({
        head,
        files: owned.length,
        indexEmpty: true,
        fiveWorkspacesPreserved: true,
        push: false,
    })
);
