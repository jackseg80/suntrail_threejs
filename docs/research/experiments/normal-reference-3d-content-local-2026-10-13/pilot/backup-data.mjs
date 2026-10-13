import fs from 'node:fs';
import assert from 'node:assert/strict';
import {
    root,
    pkg,
    dataDirs,
    binary,
    hash,
    read,
    record,
    dataManifest,
} from './device.mjs';
assert.equal(process.argv[2], '--authorized-reference-3d-compact-content');
assert.deepEqual(dataManifest(), read('preflight').dataManifest);
const data = binary(
    'exec-out',
    `run-as ${pkg} tar -cf - ${dataDirs.map((d) => "'" + d + "'").join(' ')}`
);
assert(data.length > 1024 && data.length < 20 * 1024 * 1024);
fs.writeFileSync(root + '/incoming-data-private.tar', data, { flag: 'wx' });
record('data-backup', {
    sha256: await hash(root + '/incoming-data-private.tar'),
    bytes: data.length,
    dirs: dataDirs,
});
console.log(
    'Small Diagnostic data backup verified: ' + data.length + ' bytes.'
);
