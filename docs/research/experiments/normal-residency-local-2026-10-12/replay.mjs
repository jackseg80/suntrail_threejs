import fs from 'node:fs';
import zlib from 'node:zlib';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { root, main } from './assembly.mjs';
import { admitResidencePair } from './residency.mjs';
const folder = main + '/docs/research/experiments/normal-method-a53-2026-10-12',
    file = 'native-v3/native-admission.json.gz',
    manifest = JSON.parse(fs.readFileSync(folder + '/manifest.json')),
    pin = manifest.files.find((x) => x.file === file),
    stored = fs.readFileSync(folder + '/' + file),
    sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
assert.equal(sha(stored), pin.sha256);
const raw = zlib.gunzipSync(stored);
assert.equal(sha(raw), pin.rawSHA256);
const old = JSON.parse(raw);
assert(old.completed);
const known = old.results.map((x) => ({
    variant: x.variant,
    cacheBefore: x.before.normal.cache.entries,
    cacheAfter: x.after.normal.cache.entries,
    inactiveBefore: x.before.normal.cache.cachedInactiveEntries,
    inactiveAfter: x.after.normal.cache.cachedInactiveEntries,
}));
assert.deepEqual(
    known.map((x) => [x.cacheBefore, x.cacheAfter]),
    [
        [105, 105],
        [84, 104],
    ]
);
const gate = admitResidencePair(
    old.results[0].before ? [old.results[0].before, old.results[0].after] : [],
    [old.results[1].before, old.results[1].after]
);
assert.equal(gate.residenceMatched, false);
fs.writeFileSync(
    root + '/replay-existing-pilot.json',
    JSON.stringify(
        {
            at: new Date().toISOString(),
            source: file,
            sourceSHA256: pin.rawSHA256,
            known,
            gate,
            missing: [
                'resident cache identities and LRU',
                'private build/load counters',
                'worker pending/in-flight',
                'prefetch callbacks',
                'three monotonic settling samples',
                'resident resource content fingerprints',
            ],
            priorMethodAdmissionPreserved: true,
            newNativeRun: false,
        },
        null,
        2
    ) + '\n'
);
console.log(
    JSON.stringify({
        priorPilotRejectedForResidence: true,
        knownCacheMismatch: true,
        newNativeRun: false,
    })
);
