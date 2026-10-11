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
const folder = 'docs/research/experiments/normal-rg8-2026-10-11';
const documents = [
    'docs/research/NORMALES_RG8_PROTOTYPE_LOCAL_2026-10-11.md',
    'docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md',
];
const hash = (p) =>
    crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const read = (p) => JSON.parse(fs.readFileSync(p));
const before = read(root + '/preservation-before.json');
assert.deepEqual(
    before,
    read(
        main +
            '/outputs/progressive-terrain/normal-restore-disposal-local-2026-10-11/preservation-after-commit.json'
    )
);
assert.deepEqual(
    snapshots().map((row) =>
        row.cwd === main
            ? {
                  ...row,
                  status: row.status
                      .split('\n')
                      .filter(
                          (line) =>
                              !documents.some((f) => line.endsWith(' ' + f))
                      )
                      .join('\n'),
                  files: row.files.filter((f) => !documents.includes(f.file)),
              }
            : row
    ),
    before
);
const review = read(root + '/review.json');
assert(Object.values(review.checks).every((x) => x === true));
for (const p of review.inputs)
    assert.equal(hash(main + '/' + p.file), p.sha256);
assert.equal(
    execFileSync('git', ['diff', '--cached', '--name-only'], {
        cwd: main,
        encoding: 'utf8',
    }).trim(),
    ''
);
assert(!fs.existsSync(main + '/' + folder), 'Preserve prior archives');
const files = [
    'fixture.html',
    'fixture.mjs',
    'worker.mjs',
    'bank.mjs',
    'payload.mjs',
    'run.mjs',
    'patch.mjs',
    'review.mjs',
    'finalize.mjs',
    'commit.mjs',
    'eslint.config.mjs',
    'prettier.ignore',
    'HANDOFF.md',
    'quality.json',
    'review.json',
];
if (fs.existsSync(root + '/quality-failure.json'))
    files.push('quality-failure.json');
for (const name of fs.readdirSync(root + '/rg-v1')) {
    assert(/\.(json|mjs|html)$/.test(name));
    files.push('rg-v1/' + name);
}
const bytes = files.reduce((n, f) => n + fs.statSync(root + '/' + f).size, 0);
assert(bytes < 1024 * 1024, 'Keep archive under 1 MiB');
fs.mkdirSync(main + '/' + folder, { recursive: true });
const manifest = files.sort().map((file) => {
    const source = root + '/' + file,
        target = main + '/' + folder + '/' + file;
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(source, target, fs.constants.COPYFILE_EXCL);
    return { file, bytes: fs.statSync(source).size, sha256: hash(source) };
});
fs.writeFileSync(
    main + '/' + folder + '/manifest.json',
    JSON.stringify(manifest, null, 2) + '\n',
    { flag: 'wx' }
);
fs.writeFileSync(
    root + '/qualification-final.json',
    JSON.stringify(
        {
            at: new Date().toISOString(),
            decision: review.decision,
            archiveFiles: manifest.length,
            archiveBytes: bytes,
            checks: {
                evidenceQualified: true,
                noProductPromotion: true,
                fiveWorkspacesPreserved: true,
                indexEmpty: true,
                sourceAndDependenciesUnchanged: true,
                archiveUnder1MiB: true,
            },
            documents,
        },
        null,
        2
    ) + '\n',
    { flag: 'wx' }
);
console.log(
    JSON.stringify({
        files: manifest.length,
        bytes,
        fiveWorkspacesPreserved: true,
        noPromotion: true,
    })
);
