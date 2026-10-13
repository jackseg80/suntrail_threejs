import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url)),
    base = path.dirname(root),
    old = base + '/normal-compact-apks-prepared-2026-10-13/pilot';
const sha = (x) => crypto.createHash('sha256').update(x).digest('hex'),
    files = [];
fs.mkdirSync(root + '/pilot', { recursive: true });
for (const name of [
    'device.mjs',
    'backup-data.mjs',
    'restore.mjs',
    'native.mjs',
    'settle.mjs',
    'trace-capture.mjs',
    'capture-readers.mjs',
    'fixture.mjs',
    'capture-readers.test.mjs',
    'native.test.mjs',
    'readiness-adapter.test.mjs',
    'persistence.test.mjs',
]) {
    const raw = fs.readFileSync(old + '/' + name, 'utf8');
    let generated = raw.replaceAll(
        '--authorized-normal-compact-witness-pilot',
        '--authorized-cache-counts-reference-2d'
    );
    if (name === 'capture-readers.mjs') {
        generated =
            "import {parseFailureTelemetry} from './failure-telemetry.mjs';\n" +
            generated;
        const anchor = '            receipt.failure = String(e.stack ?? e);';
        assert.equal(generated.split(anchor).length, 2);
        generated = generated.replace(
            anchor,
            anchor +
                '\n            receipt.failureTelemetry = parseFailureTelemetry(receipt.failure);'
        );
    }
    fs.writeFileSync(root + '/pilot/' + name, generated, { flag: 'wx' });
    files.push({
        source: path.relative(base, old + '/' + name).replaceAll('\\', '/'),
        file: 'pilot/' + name,
        originalSHA256: sha(raw),
        generatedSHA256: sha(generated),
    });
}
const preflightRaw = fs.readFileSync(old + '/preflight.mjs', 'utf8');
let preflight = preflightRaw.replaceAll(
    '--authorized-normal-compact-witness-pilot',
    '--authorized-cache-counts-reference-2d'
);
preflight = preflight.replace(
    "import fs from 'node:fs';",
    "import fs from 'node:fs';\nimport { validateNativeQualification } from './admission.mjs';"
);
preflight = preflight.replace(
    "qroot + '/qualification-prepared.json'",
    "qroot + '/qualification-native.json'"
);
preflight = preflight.replace(
    "assert.equal(q.candidate.variant, 'candidate');",
    "validateNativeQualification(q,JSON.parse(fs.readFileSync(qroot+'/review.json')));\nassert.equal(q.driverQualificationSHA256,await hash(qroot+'/review.json'));"
);
preflight = preflight.replace(
    'for (const p of [q.reference, q.candidate])',
    'for (const p of [q.reference])'
);
fs.writeFileSync(root + '/pilot/preflight.mjs', preflight, { flag: 'wx' });
files.push({
    source: path.relative(base, old + '/preflight.mjs').replaceAll('\\', '/'),
    file: 'pilot/preflight.mjs',
    originalSHA256: sha(preflightRaw),
    generatedSHA256: sha(preflight),
});
fs.writeFileSync(
    root + '/source-provenance.json',
    JSON.stringify({ files, phoneAccess: false, newAPK: false }, null, 2) +
        '\n',
    { flag: 'wx' }
);
