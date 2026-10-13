import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url)),
    base = path.dirname(root),
    old = base + '/normal-cache-diagnostic-pilot-local-2026-10-13';
const files = [],
    sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const names = (x) =>
    x
        .replaceAll(
            '--authorized-cache-counts-reference-2d',
            '--authorized-reference-3d-compact-content'
        )
        .replaceAll(
            'reference-only-2d-cache-counts',
            'reference-only-3d-compact-content'
        );
function once(code, anchor, replacement) {
    assert.equal(code.split(anchor).length, 2, anchor);
    return code.replace(anchor, replacement);
}
function save(name, edit = names) {
    const raw = fs.readFileSync(old + '/' + name, 'utf8'),
        code = edit(raw);
    fs.mkdirSync(path.dirname(root + '/' + name), { recursive: true });
    if (fs.existsSync(root + '/' + name))
        assert.equal(fs.readFileSync(root + '/' + name, 'utf8'), code);
    else fs.writeFileSync(root + '/' + name, code, { flag: 'wx' });
    files.push({
        source: path.relative(base, old + '/' + name).replaceAll('\\', '/'),
        file: name,
        originalSHA256: sha(raw),
        generatedSHA256: sha(code),
    });
}
for (const name of fs
    .readdirSync(old + '/pilot')
    .filter(
        (f) =>
            f.endsWith('.mjs') &&
            ![
                'pilot.mjs',
                'pilot.test.mjs',
                'admission.mjs',
                'admission.test.mjs',
            ].includes(f)
    ))
    save('pilot/' + name);
save('pilot/admission.mjs', (x) => {
    x = names(x);
    return once(
        x,
        "    assert.equal(native.reference?.variant, 'reference');",
        `    assert.equal(native.compiledCompactContentVerified,true);
    assert.equal(native.witnessRepresentation,'sha256-32');
    const content=local.sources.find(p=>p.file==='../normal-compact-witness-local-2026-10-13/content.mjs');assert(content);assert.equal(native.compactContentSourceSHA256,content.sha256);
    assert.equal(native.reference?.variant, 'reference');`
    );
});
save('pilot/admission.test.mjs', (x) => {
    x = names(x);
    x = once(
        x,
        "            sha256: 'a'.repeat(64),\n        },",
        "            sha256: 'a'.repeat(64),\n        },\n        {file:'../normal-compact-witness-local-2026-10-13/content.mjs',sha256:'e'.repeat(64)},"
    );
    x = once(
        x,
        '    compiledFailureTelemetryVerified: true,',
        "    compiledFailureTelemetryVerified: true,\n    compiledCompactContentVerified:true,witnessRepresentation:'sha256-32',compactContentSourceSHA256:'e'.repeat(64),"
    );
    x = once(
        x,
        "        (q) => (q.scope = 'two-version-pilot'),",
        "        (q) => (q.scope = 'two-version-pilot'),\n        q=>q.scope='reference-only-2d-cache-counts',\n        q=>q.compiledCompactContentVerified=false,\n        q=>q.witnessRepresentation='full-pixels',\n        q=>q.compactContentSourceSHA256='f'.repeat(64),"
    );
    return x;
});
const oldPilot = fs.readFileSync(old + '/pilot/pilot.mjs', 'utf8');
const start = oldPilot.indexOf('export function requireComplete2D(value) {'),
    end = oldPilot.indexOf('export async function runPilot');
assert(start > 0 && end > start);
const residence =
    "import assert from 'node:assert/strict';\nimport {admitResidencePair} from '../../normal-residency-local-2026-10-12/residency.mjs';\n" +
    oldPilot
        .slice(start, end)
        .replace(
            'requireComplete2D(value)',
            'requireCompleteResidence(value, mode2D)'
        )
        .replace('s.profile.mode2D === true', 's.profile.mode2D === mode2D') +
    '\nexport const requireComplete2D=value=>requireCompleteResidence(value,true);\n';
fs.mkdirSync(root + '/pilot', { recursive: true });
if (fs.existsSync(root + '/pilot/residence.mjs'))
    assert.equal(
        fs.readFileSync(root + '/pilot/residence.mjs', 'utf8'),
        residence
    );
else fs.writeFileSync(root + '/pilot/residence.mjs', residence, { flag: 'wx' });
files.push({
    source: path.relative(base, old + '/pilot/pilot.mjs').replaceAll('\\', '/'),
    file: 'pilot/residence.mjs',
    originalSHA256: sha(oldPilot),
    generatedSHA256: sha(residence),
});
save('pilot/pilot.mjs', (x) => {
    x = names(x.slice(0, start) + x.slice(end));
    x = once(
        x,
        "import { admitResidencePair } from '../../normal-residency-local-2026-10-12/residency.mjs';",
        "import {requireComplete2D} from './residence.mjs';\nexport {requireComplete2D} from './residence.mjs';\nimport {requireComplete3D} from './content-gate.mjs';"
    );
    x = once(
        x,
        '        result,\n        restoration;',
        '        result,prepared,threeDStarted=false,\n        restoration;'
    );
    x = once(
        x,
        '        requireComplete2D(result);',
        `        requireComplete2D(result);
        phase='reference:3d-content';threeDStarted=true;
        const value=await io.prepare3D('reference');requireComplete3D(value);prepared=value;`
    );
    x = once(
        x,
        'completed: failures.length === 0 && !!result,',
        'completed: failures.length === 0 && !!result && !!prepared,'
    );
    x = once(
        x,
        '        result,\n        restoration,',
        '        result,prepared,\n        restoration,'
    );
    x = x
        .replace('threeDReached: false,', 'threeDStarted,')
        .replace(
            'contentFingerprintReached: false,',
            'contentFingerprintAdmitted: !!prepared,'
        );
    return x;
});
fs.writeFileSync(
    root + '/source-provenance.json',
    JSON.stringify({ files, phoneAccess: false, newAPK: false }, null, 2) +
        '\n',
    { flag: 'wx' }
);
console.log(
    'Fresh reference 3D/content driver generated; no APK and no device access.'
);
