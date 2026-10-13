import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { root } from './assembly.mjs';
const file = root + '/build.mjs';
const raw = fs.readFileSync(file, 'utf8');
const pattern = /source:fs\.readFileSync\("D:[^\n]*?SMITHY_LICENSE\.txt"\)/g;
assert.equal([...raw.matchAll(pattern)].length, 1);
fs.writeFileSync(
    file,
    raw.replace(
        pattern,
        "source:fs.readFileSync('D:/Python/suntrail_threejs/outputs/progressive-terrain/normal-compact-witness-local-2026-10-13/SMITHY_LICENSE.txt')"
    )
);
const source = path.resolve(root, 'reference'),
    target = path.resolve(root, 'build-failure-2');
assert(
    source.startsWith(path.resolve(root) + path.sep) &&
        target.startsWith(path.resolve(root) + path.sep)
);
assert.equal(JSON.parse(fs.readFileSync(source + '/web-stage.json')).code, 1);
assert(!fs.existsSync(target));
fs.renameSync(source, target);
fs.renameSync(root + '/vite-reference.mjs', target + '/vite-reference.mjs');
