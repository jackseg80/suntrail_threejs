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
const documents = [
    'docs/research/NORMALES_TEXTURES_FORMAT_PROPRIETAIRES_2026-10-11.md',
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
            '/outputs/progressive-terrain/resident-parent-cache-local-2026-10-11/preservation-after-commit.json'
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
    'tile-factory.mjs',
    'run.mjs',
    'review.mjs',
    'finalize.mjs',
    'commit.mjs',
    'eslint.config.mjs',
    'prettier.ignore',
    'HANDOFF.md',
    'attempt-notes.json',
    'quality.json',
    'quality-failure.json',
    'quality-final.json',
    'review.json',
];
for (const attempt of [
    'audit-v1',
    'audit-v2',
    'audit-v3',
    'audit-v4',
    'audit-v5',
    'audit-v6',
])
    for (const name of fs.readdirSync(root + '/' + attempt)) {
        assert(/\.(json|mjs|html)$/.test(name));
        files.push(attempt + '/' + name);
    }
fs.mkdirSync(main + '/' + folder, { recursive: true });
const manifest = files.sort().map((file) => {
    const source = root + '/' + file,
        target = main + '/' + folder + '/' + file;
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(source, target, fs.constants.COPYFILE_EXCL);
    return { file, bytes: fs.statSync(source).size, sha256: hash(source) };
});
const bytes = manifest.reduce((n, f) => n + f.bytes, 0);
assert(bytes < 1024 * 1024, 'Keep the audit archive below 1 MiB');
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
                baselineNegativePreserved: true,
                fiveWorkspacesPreserved: true,
                indexEmpty: true,
                sourceUnchanged: true,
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
        baselineRestoreDisposal: 'negative',
        fiveWorkspacesPreserved: true,
    })
);
