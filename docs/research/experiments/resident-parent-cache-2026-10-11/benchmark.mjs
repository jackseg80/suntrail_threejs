import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { transformSync } from 'esbuild';
import { ParentStore } from './parent-store.mjs';
import { TexelCache, CachedChild } from './cached-child.mjs';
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
        const n = Math.round((11800 + (x % 31) * 0.1 + (y % 29) * 0.2) * 10);
        pixels.set(
            [n >> 16, (n >> 8) & 255, n & 255, 255],
            (y * width + x) * 4
        );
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
const referenceTiles = [],
    bases = [];
for (let y = 0; y < 4; y++)
    for (let x = 0; x < 4; x++) {
        referenceTiles.push({
            pixelData: resampleParentElevation(
                pixels,
                width,
                width,
                14,
                4 + x,
                8 + y,
                12
            ).pixels,
            elevScale: 1,
            elevOffset: { x: 0, y: 0 },
            worldX: 0,
            worldZ: 0,
            tileSizeMeters: 1024,
        });
        bases.push(owner.child(14, 4 + x, 8 + y));
    }
const point = (i, child = 0) => ({
    child,
    x: (((i * 37) % 127) / 127 - 0.5) * 1024,
    y: (((i * 59) % 127) / 127 - 0.5) * 1024,
});
const workloads = [
    {
        name: 'hot-128-single',
        warmCache: true,
        points: Array.from({ length: 128 }, (_, i) => point(i)),
    },
    {
        name: 'hot-16-children',
        warmCache: true,
        points: Array.from({ length: 2048 }, (_, i) =>
            point(i % 128, Math.floor(i / 128))
        ),
    },
    {
        name: 'cold-dispersed-single',
        warmCache: false,
        points: Array.from({ length: 20000 }, (_, i) => {
            const key = (i * 971) % (512 * 512);
            return {
                child: 0,
                x: (((key % 512) + 0.375) / 512 - 0.5) * 1024,
                y: ((Math.floor(key / 512) + 0.25) / 512 - 0.5) * 1024,
            };
        }),
    },
    {
        name: 'clustered-scan-single',
        warmCache: false,
        points: Array.from({ length: 16384 }, (_, i) => ({
            child: 0,
            x: (((i % 128) + 0.375) / 512 - 0.5) * 1024,
            y: ((Math.floor(i / 128) + 0.25) / 512 - 0.5) * 1024,
        })),
    },
];
const rawQuery = (p) =>
    bases[p.child].analysis(p.x, p.y, referenceTiles[p.child], 1);
const referenceQuery = (p) =>
    current.getTerrainAltitudeAt(p.x, p.y, referenceTiles[p.child]);
for (let i = 0; i < 5000; i++) {
    const p = point(i);
    rawQuery(p);
    referenceQuery(p);
}
const results = [];
for (const workload of workloads) {
    for (const p of workload.points)
        assert.equal(rawQuery(p), referenceQuery(p));
    const trials = [];
    for (let trial = 0; trial < 5; trial++) {
        const variants = ['A', 'U', 'C65536', 'C262144', 'C1048576'];
        const order = variants.slice(trial).concat(variants.slice(0, trial));
        const runs = [];
        for (const variant of order) {
            let pool, children;
            let query = variant === 'A' ? referenceQuery : rawQuery;
            if (variant.startsWith('C')) {
                pool = new TexelCache(Number(variant.slice(1)));
                children = bases.map(
                    (b) =>
                        new CachedChild(
                            owner.child(
                                b.descriptor.z,
                                b.descriptor.x,
                                b.descriptor.y
                            ),
                            pool
                        )
                );
                query = (p) =>
                    children[p.child].analysis(
                        p.x,
                        p.y,
                        referenceTiles[p.child],
                        1
                    );
                if (workload.warmCache)
                    for (const p of workload.points)
                        assert.equal(query(p), referenceQuery(p));
            }
            const initialCache = pool?.stats();
            let checksum = 0;
            const start = performance.now();
            for (let i = 0; i < 20000; i++)
                checksum += query(workload.points[i % workload.points.length]);
            const elapsedMs = performance.now() - start;
            const finalCache = pool?.stats();
            if (pool)
                assert.equal(
                    finalCache.byteBudgetUsed,
                    Number(variant.slice(1))
                );
            if (children) {
                for (const c of children) c.release();
                assert.equal(pool.stats().byteBudgetUsed, 0);
            }
            runs.push({
                variant,
                count: 20000,
                elapsedMs,
                checksum,
                initialCache,
                finalCache,
                measuredHits: pool ? finalCache.hits - initialCache.hits : null,
                measuredMisses: pool
                    ? finalCache.misses - initialCache.misses
                    : null,
            });
        }
        for (const run of runs) assert.equal(run.checksum, runs[0].checksum);
        trials.push({ order, runs });
    }
    const median = (name) =>
        trials
            .map((t) => t.runs.find((r) => r.variant === name).elapsedMs)
            .sort((a, b) => a - b)[2];
    const a = median('A'),
        u = median('U');
    const policies = [65536, 262144, 1048576].map((budget) => {
        const c = median('C' + budget);
        return {
            budget,
            cachedMedianMs: c,
            cachedToReference: c / a,
            cachedToUncached: c / u,
        };
    });
    results.push({
        name: workload.name,
        pointCount: workload.points.length,
        warmCache: workload.warmCache,
        trials,
        referenceMedianMs: a,
        uncachedMedianMs: u,
        policies,
    });
}
for (const b of bases) b.release();
owner.release();
assert.equal(store.stats().residentBytes, 0);
const result = {
    at: new Date().toISOString(),
    inputs,
    scope: 'Synthetic local Node forced-hint CPU microbenchmarks. No real pack, application queries, WebView, native timings, GPU or PSS.',
    cacheBudgetsBytes: [65536, 262144, 1048576],
    countPerRun: 20000,
    results,
    checks: {
        allChecksumsExact: true,
        everyCacheReleased: true,
        sourceStoreOwnedBytesZero: true,
        allCacheArrayBudgetsHeld: true,
    },
    decision: 'REVIEW_ALL_PATTERNS_BEFORE_DECIDING_NO_NATIVE_PROMOTION',
};
fs.writeFileSync(
    root + '/benchmark.json',
    JSON.stringify(result, null, 2) + '\n',
    { flag: 'wx' }
);
console.log(
    JSON.stringify(
        results.map(
            ({ name, referenceMedianMs, uncachedMedianMs, policies }) => ({
                name,
                referenceMedianMs,
                uncachedMedianMs,
                policies,
            })
        )
    )
);
