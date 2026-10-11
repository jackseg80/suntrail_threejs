import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { transformSync } from 'esbuild';
import { ParentStore } from './parent-store.mjs';
const main = 'D:/Python/suntrail_threejs',
    root = path.dirname(fileURLToPath(import.meta.url));
const files = [
    'src/modules/analysis.ts',
    'src/modules/geo.ts',
    'src/modules/elevationParentTile.ts',
];
const inputs = files.map((file) => ({
    file,
    sha256: crypto
        .createHash('sha256')
        .update(fs.readFileSync(main + '/' + file))
        .digest('hex'),
}));
const extract = (file, name) => {
    const sf = ts.createSourceFile(
        file,
        fs.readFileSync(main + '/' + file, 'utf8'),
        ts.ScriptTarget.Latest,
        true
    );
    const fn = sf.statements.find(
        (s) => ts.isFunctionDeclaration(s) && s.name?.text === name
    );
    assert(fn);
    return fn
        .getText(sf)
        .replace(/^export\s+/, '')
        .replace(/^function /, 'export function ');
};
const load = async (text) =>
    import(
        'data:text/javascript;base64,' +
            Buffer.from(
                transformSync(text, { loader: 'ts', format: 'esm' }).code
            ).toString('base64')
    );
const current = await load(`${extract(files[1], 'decodeTerrainRGB')}
const state = { RELIEF_EXAGGERATION: 1 }; const _queryPoint = { set() {} };
let _analysisTerrainHits = 0, lastUsedTile = null; const activeTiles = new Map(); const queryTiles = () => [];
${extract(files[0], 'getTerrainAltitudeAt')}`);
const { resampleParentElevation } = await load(
    fs.readFileSync(main + '/' + files[2], 'utf8')
);
const width = 512,
    pixels = new Uint8ClampedArray(width * width * 4);
for (let y = 0; y < width; y++)
    for (let x = 0; x < width; x++) {
        const n = Math.round(
                (10000 + 1800 + (x % 31) * 0.1 + (y % 29) * 0.2) * 10
            ),
            i = (y * width + x) * 4;
        pixels.set([n >> 16, (n >> 8) & 255, n & 255, 255], i);
    }
const store = new ParentStore(pixels.byteLength);
const owner = await store.request(
    {
        source: 'synthetic',
        version: 'bench-v1',
        generation: '1',
        decodePolicy: 'rgb',
        z: 12,
        x: 1,
        y: 2,
        width,
        height: width,
    },
    () => pixels
);
const child = owner.child(14, 7, 11);
const tile = {
    pixelData: resampleParentElevation(pixels, width, width, 14, 7, 11, 12)
        .pixels,
    elevScale: 1,
    elevOffset: { x: 0, y: 0 },
    worldX: 0,
    worldZ: 0,
    tileSizeMeters: 1024,
};
const points = Array.from({ length: 128 }, (_, i) => ({
    x: (((i * 37) % 127) / 127 - 0.5) * 1024,
    y: (((i * 59) % 127) / 127 - 0.5) * 1024,
}));
const query = {
    A: (p) => current.getTerrainAltitudeAt(p.x, p.y, tile),
    C: (p) => child.analysis(p.x, p.y, tile, 1),
};
for (const point of points) assert.equal(query.A(point), query.C(point));
const measure = (name, count) => {
    let checksum = 0;
    const start = performance.now();
    for (let i = 0; i < count; i++)
        checksum += query[name](points[i % points.length]);
    return {
        variant: name,
        count,
        elapsedMs: performance.now() - start,
        checksum,
    };
};
measure('A', 5000);
measure('C', 5000);
const pairs = [];
for (let i = 0; i < 5; i++) {
    const order = i % 2 ? ['C', 'A'] : ['A', 'C'];
    const pair = order.map((name) => measure(name, 20000));
    assert.equal(pair[0].checksum, pair[1].checksum);
    pairs.push({ order, runs: pair });
}
child.release();
owner.release();
assert.equal(store.stats().residentBytes, 0);
const median = (name) =>
    pairs
        .map((pair) => pair.runs.find((r) => r.variant === name).elapsedMs)
        .sort((a, b) => a - b)[2];
const a = median('A'),
    c = median('C');
const result = {
    at: new Date().toISOString(),
    inputs,
    scope: 'Local Node synthetic warm CPU microbenchmark, forced hint tile, no real navigation, WebView, GPU or A53 inference.',
    pairs,
    referenceMedianMs: a,
    prototypeMedianMs: c,
    ratio: c / a,
    checks: { checksumsExact: true, finalStoreOwnedBytesZero: true },
    decision:
        c > a
            ? 'LOCAL_CPU_COST_RISK_KEEP_PROTOTYPE_ISOLATED'
            : 'LOCAL_COST_ONLY_NO_NATIVE_PROMOTION',
};
fs.writeFileSync(
    root + '/benchmark.json',
    JSON.stringify(result, null, 2) + '\n',
    { flag: 'wx' }
);
console.log(
    JSON.stringify({
        referenceMedianMs: a,
        prototypeMedianMs: c,
        ratio: c / a,
        decision: result.decision,
    })
);
