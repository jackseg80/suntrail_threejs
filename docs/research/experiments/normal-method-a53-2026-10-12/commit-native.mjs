import fs from 'node:fs';
import assert from 'node:assert/strict';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { snapshots } from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
import { root, read } from './device.mjs';
const main = 'D:/Python/suntrail_threejs',
    folder = 'docs/research/experiments/normal-method-a53-2026-10-12';
const documents = [
    'docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md',
    'docs/research/NORMALES_METHODE_MESURE_A53_2026-10-12.md',
];
const hash = (b) => crypto.createHash('sha256').update(b).digest('hex');
const git = (...args) =>
    execFileSync(
        'git',
        [
            '-C',
            main,
            '-c',
            'core.quotepath=false',
            '-c',
            'gc.auto=0',
            '-c',
            'maintenance.auto=false',
            ...args,
        ],
        { encoding: 'utf8', windowsHide: true, maxBuffer: 2 * 1024 * 1024 }
    ).trim();
const own = (file) =>
    documents.includes(file) ||
    file === folder + '/' ||
    file.startsWith(folder + '/');
function strip(rows) {
    return rows.map((row, i) =>
        i
            ? row
            : {
                  ...row,
                  status: row.status
                      .split('\n')
                      .filter((line) => !own(line.slice(3)))
                      .join('\n'),
                  files: row.files.filter((f) => !own(f.file)),
              }
    );
}
assert(Object.values(read('qualification-native').checks).every(Boolean));
assert.equal(
    git('rev-parse', 'HEAD'),
    'd5e441e4a4f3a971c6ddb7fea5f815991cce747c'
);
assert.equal(git('diff', '--cached', '--name-only'), '');
const before = read('preservation-after-commit');
assert.deepEqual(strip(snapshots()), before);
assert.equal(git('diff', '--name-only', 'HEAD', '--', 'src'), '');
const manifest = JSON.parse(
    fs.readFileSync(main + '/' + folder + '/manifest.json')
);
for (const row of manifest.files) {
    const stored = fs.readFileSync(main + '/' + folder + '/' + row.file);
    assert.equal(hash(stored), row.sha256);
    assert.equal(
        hash(row.file.endsWith('.gz') ? zlib.gunzipSync(stored) : stored),
        row.rawSHA256
    );
}
const files = [
    ...documents,
    folder + '/manifest.json',
    ...manifest.files.map((row) => folder + '/' + row.file),
].sort();
git('add', '--', ...files);
assert.deepEqual(
    git('diff', '--cached', '--name-only').split('\n').sort(),
    files
);
git('diff', '--cached', '--check');
const result = git(
        'commit',
        '-m',
        'test(terrain): qualify matched native views and pixel coverage on A53'
    ),
    head = git('rev-parse', 'HEAD'),
    after = snapshots();
assert.deepEqual(after.slice(1), before.slice(1));
assert.deepEqual(after[0], { ...before[0], head });
assert.deepEqual(
    git('diff-tree', '--no-commit-id', '--name-only', '-r', 'HEAD')
        .split('\n')
        .sort(),
    files
);
fs.writeFileSync(
    root + '/commit-native-receipt.json',
    JSON.stringify(
        {
            at: new Date().toISOString(),
            head,
            files: files.length,
            result,
            foreignWorkspacesPreserved: true,
            productUnchanged: true,
            push: false,
        },
        null,
        2
    ) + '\n',
    { flag: 'wx' }
);
fs.writeFileSync(
    root + '/preservation-after-native-commit.json',
    JSON.stringify(after, null, 2) + '\n',
    { flag: 'wx' }
);
fs.appendFileSync(
    root + '/NATIVE_HANDOFF.md',
    '\nCommit final : `' +
        head +
        '`. Index vide, autres workspaces et fichiers étrangers conservés. Aucun push.\n'
);
console.log(
    JSON.stringify({
        head,
        files: files.length,
        foreignWorkspacesPreserved: true,
        push: false,
    })
);
