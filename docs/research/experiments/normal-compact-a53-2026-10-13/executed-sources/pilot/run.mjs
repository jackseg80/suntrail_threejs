// Never run this entry point without human authorization for these exact APKs.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { runPilot, AUTHORIZATION } from './pilot.mjs';
assert.equal(
    process.argv[2],
    AUTHORIZATION,
    'Separate installation authorization required'
);
assert.equal(
    process.argv.length,
    3,
    'No extra arguments, retry or alternative campaign'
);
const root = path.dirname(fileURLToPath(import.meta.url));
const qualification = JSON.parse(
    fs.readFileSync(root + '/../qualification-prepared.json')
);
assert(
    Object.values(qualification.checks).every((v) => v === true),
    'Qualified local driver required'
);
for (const pin of qualification.sources) {
    const file = path.resolve(root, '..', pin.file);
    assert.equal(
        crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),
        pin.sha256,
        'Prepared source changed: ' + pin.file
    );
}
const evidence = root + '/run-1';
assert(!fs.existsSync(evidence), 'Consumed pilot evidence: no automatic retry');
fs.mkdirSync(evidence);
const { createNativeIO } = await import('./native.mjs');
const result = await runPilot(await createNativeIO(), AUTHORIZATION);
console.log(
    JSON.stringify({
        completed: result.completed,
        failures: result.failures,
        evidence,
    })
);
if (!result.completed) process.exitCode = 1;
