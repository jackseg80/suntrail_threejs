import fs from 'node:fs';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { cacheManifest } from './capture.mjs';
import { metadataModel } from './fixture.mjs';
import { inflateSnapshot } from './decode.mjs';
const root = 'outputs/progressive-terrain/normal-dense-cache-local-2026-10-13',
    base =
        'outputs/progressive-terrain/normal-reference-3d-content-local-2026-10-13/pilot/run-1/';
const rows = [];
for (const index of [1, 2, 3, 4, 5, 6, 8, 9, 10]) {
    const file = base + 'reference-raw-snapshot-' + index + '.json',
        source = fs.readFileSync(file),
        receipt = JSON.parse(source),
        raw = receipt.raw,
        c = metadataModel(raw.cache),
        cache = cacheManifest(c.map.entries(), c.pinned),
        dense = { ...raw, schema: 3, cache };
    assert.deepEqual(inflateSnapshot(JSON.parse(JSON.stringify(dense))), raw);
    const size = (x) => Buffer.byteLength(JSON.stringify(x)),
        oldBytes = size(raw),
        denseBytes = size(dense);
    assert.equal(oldBytes, receipt.transportBytes);
    assert(denseBytes < oldBytes);
    assert(denseBytes <= 4 * 1024 * 1024);
    rows.push({
        file,
        sha256: crypto.createHash('sha256').update(source).digest('hex'),
        mode2D: raw.profile.mode2D,
        entries: raw.cache.entries.length,
        active: raw.active.length,
        oldCacheBytes: size(raw.cache),
        denseCacheBytes: size(cache),
        oldSnapshotBytes: oldBytes,
        denseSnapshotBytes: denseBytes,
        snapshotReductionRatio: 1 - denseBytes / oldBytes,
        allFieldsReconstructed: true,
    });
}
fs.writeFileSync(
    root + '/size-proof.json',
    JSON.stringify(
        {
            at: new Date().toISOString(),
            rows,
            phoneAccess: false,
            pixelsReconstructed: false,
            CPUCostQualified: false,
            APKPrepared: false,
        },
        null,
        2
    ),
    { flag: 'wx' }
);
console.log(
    JSON.stringify(
        rows.map(
            ({
                mode2D,
                entries,
                oldSnapshotBytes,
                denseSnapshotBytes,
                snapshotReductionRatio,
            }) => ({
                mode2D,
                entries,
                oldSnapshotBytes,
                denseSnapshotBytes,
                reductionPercent: 100 * snapshotReductionRatio,
            })
        )
    )
);
