import fs from 'node:fs';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { root, main, hash, candidateEntries } from './prepare.mjs';
import { folder, documents } from './archive-files.mjs';
import { snapshots } from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
const read = (file) => JSON.parse(fs.readFileSync(file));
const before = read(root + '/preservation-before.json');
const manifestPath = main + '/' + folder + '/manifest.json';
const manifest = read(manifestPath);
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
const owned = [
    ...documents,
    folder + '/manifest.json',
    ...manifest.map((p) => folder + '/' + p.file),
].sort();
assert.deepEqual(
    git('diff', '--cached', '--name-only').split('\n').sort(),
    owned
);
assert.deepEqual(
    snapshots().map((row) =>
        row.cwd === main
            ? {
                  ...row,
                  index: '',
                  status: row.status
                      .split('\n')
                      .filter(
                          (line) => !owned.some((f) => line.endsWith(' ' + f))
                      )
                      .join('\n'),
                  files: row.files.filter((f) => !owned.includes(f.file)),
              }
            : row
    ),
    before
);
candidateEntries();
for (const p of manifest)
    assert.equal(
        hash(fs.readFileSync(main + '/' + folder + '/' + p.file)),
        p.sha256
    );
for (const p of read(root + '/review.json').inputs)
    assert.equal(hash(fs.readFileSync(main + '/' + p.file)), p.sha256);
assert(
    Object.values(read(root + '/qualification-final.json').checks).every(
        (v) => v === true
    )
);
// Preserve the exact executed candidate. This whitespace is inside an unchanged inherited GLSL literal.
const file = 'candidate/src/modules/terrain/Tile.ts';
const line = fs.readFileSync(root + '/' + file, 'utf8').split('\n')[610];
assert(line.endsWith('uniform float uTime; '));
assert(
    fs
        .readFileSync(main + '/src/modules/terrain/Tile.ts', 'utf8')
        .replaceAll('\r\n', '\n')
        .split('\n')
        .includes(line)
);
const whitespace = spawnSync(
    'git',
    ['-C', main, 'diff', '--cached', '--check'],
    { encoding: 'utf8', windowsHide: true, timeout: 30000 }
);
assert.equal(whitespace.status, 2);
assert.equal(
    whitespace.stdout,
    folder + '/' + file + ':611: trailing whitespace.\n+' + line + '\n'
);
assert.equal(whitespace.stderr, '');
const qualification = {
    at: new Date().toISOString(),
    firstCommitStoppedBeforeCommit: true,
    exactInheritedShaderWhitespace: {
        file,
        line: 611,
        text: line,
        sourceOriginalContainsExactLine: true,
    },
    exhaustiveWhitespaceDiagnostic: whitespace.stdout,
    allOtherWhitespaceChecksPass: true,
    productShaderUnchanged: true,
};
fs.writeFileSync(
    root + '/commit-whitespace-qualification.json',
    JSON.stringify(qualification, null, 2) + '\n',
    { flag: 'wx' }
);
for (const name of [
    'commit-completion.mjs',
    'commit-whitespace-qualification.json',
]) {
    fs.copyFileSync(
        root + '/' + name,
        main + '/' + folder + '/' + name,
        fs.constants.COPYFILE_EXCL
    );
    manifest.push({
        file: name,
        bytes: fs.statSync(root + '/' + name).size,
        sha256: hash(fs.readFileSync(root + '/' + name)),
    });
}
manifest.sort((a, b) => a.file.localeCompare(b.file));
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
const finalOwned = [
    ...documents,
    folder + '/manifest.json',
    ...manifest.map((p) => folder + '/' + p.file),
].sort();
git(
    'add',
    '-f',
    '--',
    folder + '/manifest.json',
    folder + '/commit-completion.mjs',
    folder + '/commit-whitespace-qualification.json'
);
assert.deepEqual(
    git('diff', '--cached', '--name-only').split('\n').sort(),
    finalOwned
);
const finalCheck = spawnSync(
    'git',
    ['-C', main, 'diff', '--cached', '--check'],
    { encoding: 'utf8', windowsHide: true, timeout: 30000 }
);
assert.equal(finalCheck.status, 2);
assert.equal(finalCheck.stdout, whitespace.stdout);
assert.equal(finalCheck.stderr, '');
assert(manifest.reduce((n, p) => n + p.bytes, 0) < 1024 * 1024);
const result = git(
    'commit',
    '-m',
    'test(terrain): qualify RG8 real worker and tile wiring locally'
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
    owned: finalOwned,
    fiveWorkspacesPreserved: true,
    indexEmpty: true,
    push: false,
    knownInheritedShaderWhitespacePreserved: true,
    archiveFiles: manifest.length,
    archiveBytes: manifest.reduce((n, p) => n + p.bytes, 0),
});
console.log(
    JSON.stringify({
        head,
        files: finalOwned.length,
        archiveFiles: manifest.length,
        archiveBytes: manifest.reduce((n, p) => n + p.bytes, 0),
        indexEmpty: true,
        fiveWorkspacesPreserved: true,
        push: false,
    })
);
