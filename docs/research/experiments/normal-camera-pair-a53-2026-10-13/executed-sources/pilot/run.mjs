// Never run this entry point without human authorization for these exact APKs.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { runPilot, AUTHORIZATION } from './pilot.mjs';
import { validateNativeQualification } from './admission.mjs';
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
const qualification = JSON.parse(fs.readFileSync(root + '/../review.json'));
const native = JSON.parse(
    fs.readFileSync(root + '/../qualification-native.json')
);
validateNativeQualification(native, qualification);
const hash = (b) => crypto.createHash('sha256').update(b).digest('hex');
assert.equal(
    native.driverQualificationSHA256,
    hash(fs.readFileSync(root + '/../review.json'))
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
for (const artifact of [native.reference, native.candidate]) {
    const file = path.resolve(root, '..', artifact.file);
    assert(
        file.startsWith(path.resolve('D:/Python/suntrail_threejs') + path.sep),
        'APK must stay in workspace'
    );
    assert.equal(fs.statSync(file).size, artifact.bytes);
    const sha = crypto.createHash('sha256');
    for await (const bytes of fs.createReadStream(file)) sha.update(bytes);
    assert.equal(sha.digest('hex'), artifact.sha256);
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
