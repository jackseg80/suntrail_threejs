import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
    snapshots,
    main,
} from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
const root = path.dirname(fileURLToPath(import.meta.url));
const folder = 'docs/research/experiments/resident-parent-cache-2026-10-11';
const documents = [
    'docs/research/PARTAGE_DEM_PARENT_CACHE_BORNE_2026-10-11.md',
    'docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md',
];
const hash = (p) =>
    crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const read = (p) => JSON.parse(fs.readFileSync(p));
const before = read(root + '/preservation-before.json');
assert(
    Object.values(read(root + '/qualification-final.json').checks).every(
        (v) => v === true
    )
);
for (const pin of read(root + '/results.json').inputs)
    assert.equal(hash(main + '/' + pin.file), pin.sha256);
const manifest = read(main + '/' + folder + '/manifest.json');
for (const f of manifest)
    assert.equal(hash(main + '/' + folder + '/' + f.file), f.sha256);
const owned = [
    ...documents,
    folder + '/manifest.json',
    ...manifest.map((f) => folder + '/' + f.file),
].sort();
const strip = (rows) =>
    rows.map((row) =>
        row.cwd === main
            ? {
                  ...row,
                  status: row.status
                      .split('\n')
                      .filter(
                          (line) =>
                              !owned.some((file) => line.endsWith(' ' + file))
                      )
                      .join('\n'),
                  files: row.files.filter((f) => !owned.includes(f.file)),
              }
            : row
    );
assert.deepEqual(strip(snapshots()), before);
assert(!fs.existsSync(root + '/commit-receipt.json'));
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
    'test(terrain): close bounded parent CPU cache and update memory plan'
);
const head = git('rev-parse', 'HEAD'),
    after = snapshots();
assert.deepEqual(
    after,
    before.map((row) => (row.cwd === main ? { ...row, head } : row))
);
const write = (p, value) =>
    fs.writeFileSync(p, JSON.stringify(value, null, 2) + '\n', { flag: 'wx' });
write(root + '/preservation-after-commit.json', after);
write(root + '/commit-receipt.json', {
    at: new Date().toISOString(),
    head,
    result,
    owned,
    fiveWorkspacesPreserved: true,
    indexEmpty: true,
    push: false,
});
console.log(
    JSON.stringify({
        head,
        files: owned.length,
        fiveWorkspacesPreserved: true,
        push: false,
    })
);
