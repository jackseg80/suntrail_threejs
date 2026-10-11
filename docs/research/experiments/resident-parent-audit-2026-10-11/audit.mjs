import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { transformSync } from 'esbuild';

const root = path.dirname(fileURLToPath(import.meta.url));
const main = 'D:/Python/suntrail_threejs';
const hash = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const files = [
    'src/modules/elevationParentTile.ts',
    'src/modules/analysis.ts',
    'src/modules/geo.ts',
    'src/workers/terrainNormals.ts',
    'src/workers/tileWorker.ts',
    'src/modules/terrain/Tile.ts',
    'src/modules/tileCache.ts',
    'src/modules/workerManager.ts',
    'src/modules/tileLoader.ts',
    'src/modules/tileResponseMerge.ts',
];
const inputs = files.map((file) => ({ file, sha256: hash(main + '/' + file) }));
const load = async (file) => {
    const code = transformSync(fs.readFileSync(main + '/' + file, 'utf8'), { loader: 'ts', format: 'esm' }).code;
    return import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));
};
const { resampleParentElevation } = await load(files[0]);
const { terrainNormalPixels } = await load(files[3]);
const w = 8;
const clamp = (v) => Math.max(0, Math.min(w - 1, v));
const rawHeight = (p, x, y) => {
    const i = (clamp(y) * w + clamp(x)) * 4;
    return -10000 + (p[i] * 65536 + p[i + 1] * 256 + p[i + 2]) * 0.1;
};
const alpha = (p, x, y) => p[(clamp(y) * w + clamp(x)) * 4 + 3];
// CPU interpolation transcribed independently from analysis.ts: clamp each
// integer sample, retain the fractional coordinate even beyond the last texel.
const interpolate = (get, x, y) => {
    const x0 = Math.floor(x), y0 = Math.floor(y);
    const x1 = Math.min(x0 + 1, w - 1), y1 = Math.min(y0 + 1, w - 1);
    const dx = x - x0, dy = y - y0;
    return get(x0, y0) * (1 - dx) * (1 - dy) + get(x1, y0) * dx * (1 - dy) + get(x0, y1) * (1 - dx) * dy + get(x1, y1) * dx * dy;
};
// Source-domain interpolation with the same sentinel fallback. A direct
// parent lookup uses this only once; the current child samples it at integer
// child texels, rounds to 0.1m, then CPU analysis interpolates those samples.
const sourceSample = (p, x, y) => {
    x = clamp(x); y = clamp(y);
    const x0 = Math.floor(x), y0 = Math.floor(y);
    const corners = [[x0, y0], [Math.min(x0 + 1, w - 1), y0], [x0, Math.min(y0 + 1, w - 1)], [Math.min(x0 + 1, w - 1), Math.min(y0 + 1, w - 1)]];
    const valid = corners.every(([cx, cy]) => alpha(p, cx, cy) !== 0 && rawHeight(p, cx, cy) >= -1000 && rawHeight(p, cx, cy) <= 9000);
    if (!valid) return rawHeight(p, Math.round(x), Math.round(y));
    // Preserve the actual operation order, including Float64 rounding: an
    // algebraically equivalent weighted sum changed normal-map bytes in v1.
    const fx = x - x0, fy = y - y0;
    const [h00, h10, h01, h11] = corners.map(([cx, cy]) => rawHeight(p, cx, cy));
    const top = h00 + (h10 - h00) * fx;
    const bottom = h01 + (h11 - h01) * fx;
    return top + (bottom - top) * fy;
};
const encode = (h, a = 255) => {
    const n = Math.round((h + 10000) * 10);
    return [n >> 16, (n >> 8) & 255, n & 255, a];
};
const fixtures = [
    ['flat', () => 200],
    ['fractional-plane', (x, y) => 100 + x * 0.1 + y * 0.2],
    ['ridge', (x, y) => (x < 4 ? 100 : 1800) + y * 11.3],
    ['rgb-carry', (x) => x < 4 ? 3107.1 : 3107.2],
    ['opaque-invalid', (x, y) => x === 4 && y === 4 ? -10000 : 100 + x * 4 + y * 8],
    ['transparent-void', (x, y) => x === 4 && y === 4 ? -10000 : 100 + x * 4 + y * 8],
];
const coords = [0, 0.125, 0.5, 1, 1.375, 3.5, 5.75, 7, 7.875, 8];
const rows = [];
let samples = 0, comparedTexels = 0, haloSamples = 0, normalMaps = 0;
let virtualMaxError = 0, directMismatches = 0, directMaxError = 0;
for (const [name, heightAt] of fixtures) {
    const p = new Uint8ClampedArray(w * w * 4);
    for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) p.set(encode(heightAt(x, y), name === 'transparent-void' && x === 4 && y === 4 ? 0 : 255), (y * w + x) * 4);
    for (const ratio of [1, 2, 4]) {
        const row = { fixture: name, ratio, samples: 0, directMismatches: 0, directMaxError: 0, virtualMaxError: 0, firstCounterexample: null };
        for (let cy = 0; cy < ratio; cy++) for (let cx = 0; cx < ratio; cx++) {
            const reference = resampleParentElevation(p, w, w, 12 + Math.log2(ratio), cx, cy, 12);
            const position = (v, child) => child * w / ratio + (v + 0.5) / ratio - 0.5;
            const unquantized = (x, y) => sourceSample(p, position(x, cx), position(y, cy));
            const virtualTexel = (x, y) => -10000 + Math.round((unquantized(clamp(x), clamp(y)) + 10000) * 10) * 0.1;
            const referenceGet = (x, y) => rawHeight(reference.pixels, x, y);
            for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
                const sx = clamp(position(x, cx)), sy = clamp(position(y, cy));
                const rgba = encode(unquantized(x, y), alpha(p, Math.round(sx), Math.round(sy)));
                assert.deepEqual([...reference.pixels.slice((y * w + x) * 4, (y * w + x) * 4 + 4)], rgba);
                comparedTexels++;
            }
            for (let y = -1; y <= w; y++) for (let x = -1; x <= w; x++) {
                assert(Math.abs(unquantized(x, y) - reference.sampleHeight(x, y)) <= 1e-10);
                haloSamples++;
            }
            for (const compact of [false, true]) {
                assert.deepEqual(terrainNormalPixels(reference.pixels, w, w, 2, compact, unquantized), terrainNormalPixels(reference.pixels, w, w, 2, compact, reference.sampleHeight));
                normalMaps++;
            }
            for (const y of coords) for (const x of coords) {
                const expected = interpolate(referenceGet, x, y);
                const virtual = interpolate(virtualTexel, x, y);
                const direct = unquantized(x, y);
                const error = Math.abs(virtual - expected);
                assert(error <= 1e-10);
                virtualMaxError = Math.max(virtualMaxError, error);
                row.virtualMaxError = Math.max(row.virtualMaxError, error);
                const d = Math.abs(direct - expected);
                if (d > 1e-10) {
                    directMismatches++; row.directMismatches++;
                    row.firstCounterexample ??= { cx, cy, x, y, reference: expected, direct, error: d };
                }
                directMaxError = Math.max(directMaxError, d);
                row.directMaxError = Math.max(row.directMaxError, d);
                samples++; row.samples++;
            }
        }
        rows.push(row);
    }
}
assert(directMismatches > 0);
assert(rows.filter((r) => r.fixture === 'flat').every((r) => r.directMismatches === 0));
// Actual identities/transfer semantics, no cache statistic interpreted as
// two copies. This is a platform primitive probe, not a live scene census.
const buffer = new ArrayBuffer(256), view = new Uint8ClampedArray(buffer);
const cache = { pixelData: view }, tile = { pixelData: cache.pixelData };
assert.equal(cache.pixelData.buffer, tile.pixelData.buffer);
const transferred = structuredClone({ pixelData: buffer }, { transfer: [buffer] });
assert.equal(buffer.byteLength, 0);
assert.equal(new Uint8ClampedArray(transferred.pixelData).buffer, transferred.pixelData);
const result = {
    at: new Date().toISOString(), sourceHead: '5b068a5a596f8554f83072347c59c4c968563622', inputs,
    scope: 'Synthetic numerical contract and JS ownership primitives; no resident application implementation, GPU test, native test or PSS measurement.',
    samples, comparedTexels, haloSamples, normalMaps, virtualMaxError, directMismatches, directMaxError, rows,
    ownershipChecks: { cacheAndTileAlias: true, mainTypedArrayAliasesTransferredBuffer: true, senderDetachedByTransfer: true },
    arithmeticExamples: [256, 512, 1024].map((size) => ({ width: size, height: size, hypotheticalChildren: 16, childRgbaBytes: size * size * 4, sixteenChildCpuBytes: 16 * size * size * 4, sharedParentCpuBytes: size * size * 4, nominalCpuReductionBytes: 15 * size * size * 4, workerUnquantizedHaloBytes: (size + 2) ** 2 * 8 })),
    checks: { virtualCpuEquivalentOnFixture: true, virtualBytesEquivalentOnFixture: true, virtualHaloEquivalentOnFixture: true, bothNormalEncodingsEquivalentOnFixture: true, directParentReplacementNotEquivalent: true, noProductChanges: true },
    decision: 'AUDIT_COMPLETE_REJECT_DIRECT_PARENT_LOOKUP_REQUIRE_VIRTUAL_CHILD_CONTRACT',
    next: 'One CPU-only source descriptor prototype, byte budget and owner lifetime tests; keep current renderer unchanged. GPU equivalence and native performance remain separate gates.',
};
for (const input of inputs) assert.equal(hash(main + '/' + input.file), input.sha256);
fs.writeFileSync(root + '/results.json', JSON.stringify(result, null, 2) + '\n', { flag: 'wx' });
console.log(JSON.stringify({ samples, comparedTexels, haloSamples, normalMaps, virtualMaxError, directMismatches, directMaxError, decision: result.decision }));
