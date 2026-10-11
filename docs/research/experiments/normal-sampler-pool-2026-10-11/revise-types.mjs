import fs from 'node:fs';
import assert from 'node:assert/strict';
import { format } from 'prettier';
import { root, file, hash, candidateEntries } from './prepare.mjs';
const original = candidateEntries().get(file);
assert.equal(
    fs.readFileSync(root + '/typecheck-v1-materialPool.ts', 'utf8'),
    original
);
const needle = 'function (\n            shader,';
assert.equal(original.split(needle).length - 1, 1);
const revised = await format(
    original.replace(
        needle,
        'function (\n            this: THREE.Material,\n            shader,'
    ),
    { parser: 'typescript', tabWidth: 4, singleQuote: true }
);
const manifest = JSON.parse(fs.readFileSync(root + '/source-manifest.json'));
fs.copyFileSync(
    root + '/source-manifest.json',
    root + '/typecheck-v1-source-manifest.json',
    fs.constants.COPYFILE_EXCL
);
fs.writeFileSync(root + '/candidate/' + file, revised);
manifest.candidateSHA256 = hash(revised);
fs.writeFileSync(
    root + '/source-manifest.json',
    JSON.stringify(manifest, null, 2) + '\n'
);
console.log(
    'Explicit receiver type added; first failing full-program check preserved.'
);
