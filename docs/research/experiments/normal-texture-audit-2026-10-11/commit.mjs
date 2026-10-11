import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
    snapshots,
    main,
} from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
const root = path.dirname(fileURLToPath(import.meta.url));
const folder = 'docs/research/experiments/normal-texture-audit-2026-10-11';
const read = (p) => JSON.parse(fs.readFileSync(p));
const hash = (p) =>
    crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const before = read(root + '/preservation-before.json');
assert(
    Object.values(read(root + '/qualification-final.json').checks).every(
        (x) => x === true
    )
);
const manifest = read(main + '/' + folder + '/manifest.json');
for (const p of manifest)
    assert.equal(hash(main + '/' + folder + '/' + p.file), p.sha256);
for (const p of read(root + '/review.json').inputs)
    assert.equal(hash(main + '/' + p.file), p.sha256);
const owned = [
    'docs/research/NORMALES_TEXTURES_FORMAT_PROPRIETAIRES_2026-10-11.md',
    'docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md',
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
assert(
    !fs.existsSync(root + '/commit-receipt.json'),
    'No second commit for consumed lot'
);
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
    'test(terrain): audit normal texture storage and isolate restore disposal defect'
);
const head = git('rev-parse', 'HEAD'),
    after = snapshots();
assert.deepEqual(
    after,
    before.map((row) => (row.cwd === main ? { ...row, head } : row))
);
const write = (name, value) =>
    fs.writeFileSync(root + '/' + name, JSON.stringify(value, null, 2) + '\n', {
        flag: 'wx',
    });
write('preservation-after-commit.json', after);
write('commit-receipt.json', {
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
        indexEmpty: true,
        fiveWorkspacesPreserved: true,
        push: false,
    })
);
