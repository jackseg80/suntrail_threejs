import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { hash, assertInputs } from './prepare.mjs';
import {
    snapshots,
    main,
} from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
const root = path.dirname(fileURLToPath(import.meta.url));
const folder = 'docs/research/experiments/early-continuity-visual-2026-10-11';
assertInputs();
const q = JSON.parse(fs.readFileSync(root + '/qualification-final.json'));
assert(Object.values(q.checks).every((value) => value === true));
assert.equal(q.requiredVisualContinuityPassed, false);
assert.equal(q.decision, 'CLOSE_CURRENT_3D_CONTINUITY_PROTOTYPE_NO_PROMOTION');
assert.equal(q.nativeComparisonRecommendedForCurrentPrototype, false);
const manifest = JSON.parse(
    fs.readFileSync(main + '/' + folder + '/manifest.json')
);
for (const item of manifest)
    assert.equal(
        hash(main + '/' + folder + '/' + item.file),
        item.sha256,
        item.file
    );
const owned = [
    'docs/research/CONTINUITE_2D_3D_PRECOCE_VISUELLE_LOCALE_2026-10-11.md',
    folder + '/manifest.json',
    ...manifest.map((item) => folder + '/' + item.file),
].sort();
const before = JSON.parse(fs.readFileSync(root + '/preservation-before.json'));
const normalized = snapshots().map((row) =>
    row.cwd === main
        ? {
              ...row,
              index: row.index
                  .split('\n')
                  .filter((file) => file && !owned.includes(file))
                  .join('\n'),
              status: row.status
                  .split('\n')
                  .filter(
                      (line) => !owned.some((file) => line.endsWith(' ' + file))
                  )
                  .join('\n'),
              files: row.files.filter((item) => !owned.includes(item.file)),
          }
        : row
);
assert.deepEqual(normalized, before);
assert(
    !fs.existsSync(root + '/commit-receipt.json'),
    'Preserve commit receipt'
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
    'test(terrain): close early continuity prototype with projected coverage failures'
);
const head = git('rev-parse', 'HEAD'),
    after = snapshots();
assert.deepEqual(
    after,
    before.map((row) => (row.cwd === main ? { ...row, head } : row))
);
fs.writeFileSync(
    root + '/preservation-after-commit.json',
    JSON.stringify(after, null, 2) + '\n',
    { flag: 'wx' }
);
fs.writeFileSync(
    root + '/commit-receipt.json',
    JSON.stringify(
        {
            at: new Date().toISOString(),
            head,
            result,
            owned,
            fiveWorkspacesPreserved: true,
            indexEmpty: true,
            push: false,
        },
        null,
        2
    ) + '\n',
    { flag: 'wx' }
);
console.log(
    JSON.stringify({
        head,
        files: owned.length,
        fiveWorkspacesPreserved: true,
        push: false,
    })
);
