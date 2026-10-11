import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { root, main, hash, candidateEntries } from './prepare.mjs';
import { files, documents, folder } from './archive-files.mjs';
import { snapshots } from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
const read = (file) => JSON.parse(fs.readFileSync(file));
const before = read(root + '/preservation-before.json');
assert.deepEqual(
    before,
    read(
        main +
            '/outputs/progressive-terrain/normal-rg8-local-2026-10-11/preservation-after-commit.json'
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
candidateEntries();
const review = read(root + '/review.json');
assert(Object.values(review.checks).every((v) => v === true));
for (const p of review.inputs)
    assert.equal(hash(fs.readFileSync(main + '/' + p.file)), p.sha256);
assert.equal(
    execFileSync('git', ['diff', '--cached', '--name-only'], {
        cwd: main,
        encoding: 'utf8',
        windowsHide: true,
    }).trim(),
    ''
);
assert(!fs.existsSync(main + '/' + folder), 'Preserve prior archives');
const ownedFiles = files(),
    bytes = ownedFiles.reduce(
        (n, f) => n + fs.statSync(root + '/' + f).size,
        0
    );
assert(bytes < 1024 * 1024, 'Keep evidence archive under 1 MiB');
const manifest = ownedFiles.map((file) => {
    const source = root + '/' + file,
        target = main + '/' + folder + '/' + file;
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(source, target, fs.constants.COPYFILE_EXCL);
    return {
        file,
        bytes: fs.statSync(source).size,
        sha256: hash(fs.readFileSync(source)),
    };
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
