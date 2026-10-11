import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { gzipSync, gunzipSync } from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { root, main, hash } from './overlay.mjs';
import { files, folder, documents } from './archive-files.mjs';
import { snapshots } from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
const read = (file) => JSON.parse(fs.readFileSync(file)),
    before = read(root + '/preservation-before.json');
assert.deepEqual(
    before,
    read(
        main +
            '/outputs/progressive-terrain/normal-rg8-wiring-local-2026-10-11/preservation-after-commit.json'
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
assert(!fs.existsSync(main + '/' + folder), 'Preserve consumed archives');
const manifest = [];
for (const originalFile of files()) {
    const raw = fs.readFileSync(root + '/' + originalFile),
        compressed =
            originalFile.includes('/') &&
            !originalFile.endsWith('qualification.json') &&
            !originalFile.endsWith('.png');
    const data = compressed ? gzipSync(raw, { level: 9 }) : raw,
        file = originalFile + (compressed ? '.gz' : '');
    if (compressed) assert.equal(hash(gunzipSync(data)), hash(raw));
    const target = main + '/' + folder + '/' + file;
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, data, { flag: 'wx' });
    manifest.push({
        file,
        bytes: data.byteLength,
        sha256: hash(data),
        originalFile,
        rawBytes: raw.byteLength,
        rawSHA256: hash(raw),
        encoding: compressed ? 'gzip' : 'raw',
    });
}
const bytes = manifest.reduce((n, p) => n + p.bytes, 0),
    rawBytes = manifest.reduce((n, p) => n + p.rawBytes, 0);
assert(bytes < 1024 * 1024, 'Keep evidence archive under 1 MiB');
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
            rawBytes,
            checks: {
                evidenceQualified: true,
                compressedRawEvidenceExact: true,
                sourceAndDependenciesUnchanged: true,
                noPromotion: true,
                fiveWorkspacesPreserved: true,
                indexEmpty: true,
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
        rawBytes,
        fiveWorkspacesPreserved: true,
        noPromotion: true,
    })
);
