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
    'Separate reference-only installation authorization required'
);
assert.equal(process.argv.length, 3, 'No retry or extra argument');
const root = path.dirname(fileURLToPath(import.meta.url)),
    base = path.dirname(root),
    hash = (b) => crypto.createHash('sha256').update(b).digest('hex');
assert(
    fs.existsSync(base + '/qualification-native.json'),
    'Native APK not prepared: no device access'
);
const raw = fs.readFileSync(base + '/review.json'),
    local = JSON.parse(raw),
    native = JSON.parse(fs.readFileSync(base + '/qualification-native.json'));
validateNativeQualification(native, local);
assert.equal(native.driverQualificationSHA256, hash(raw));
for (const pin of local.sources)
    assert.equal(
        hash(fs.readFileSync(path.resolve(base, pin.file))),
        pin.sha256,
        pin.file
    );
const artifact = path.resolve(base, native.reference.file);
assert(
    artifact.startsWith(path.resolve('D:/Python/suntrail_threejs') + path.sep),
    'APK must stay in workspace'
);
const h = crypto.createHash('sha256');
for await (const b of fs.createReadStream(artifact)) h.update(b);
assert.equal(h.digest('hex'), native.reference.sha256);
assert(!fs.existsSync(root + '/run-1'), 'Consumed campaign: no retry');
fs.mkdirSync(root + '/run-1');
const { createNativeIO } = await import('./native.mjs');
const result = await runPilot(await createNativeIO(), AUTHORIZATION);
console.log(
    JSON.stringify({
        completed: result.completed,
        failures: result.failures,
        evidence: root + '/run-1',
    })
);
if (!result.completed) process.exitCode = 1;
