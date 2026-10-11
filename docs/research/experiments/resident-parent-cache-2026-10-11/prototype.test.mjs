import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';
import ts from 'typescript';
import { transformSync } from 'esbuild';
import { ParentStore as RawStore } from './parent-store.mjs';
import { CachedChild, TexelCache } from './cached-child.mjs';
class ParentStore extends RawStore {
    cache = new TexelCache(65536);
    async request(...args) {
        const owner = await super.request(...args);
        return Object.freeze({
            ...owner,
            child: (...coordinates) =>
                new CachedChild(owner.child(...coordinates), this.cache),
        });
    }
}

const root = path.dirname(fileURLToPath(import.meta.url));
const main = 'D:/Python/suntrail_threejs';
const sourceFiles = [
    'src/modules/elevationParentTile.ts',
    'src/workers/terrainNormals.ts',
    'src/modules/analysis.ts',
    'src/modules/geo.ts',
    'src/modules/vegetation.ts',
    'src/modules/routeTerrain.ts',
    'src/modules/terrain/Tile.ts',
];
const hash = (file) =>
    crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const inputs = sourceFiles.map((file) => ({
    file,
    sha256: hash(main + '/' + file),
}));
const sources = new Map(
    sourceFiles.map((file) => [
        file,
        ts.createSourceFile(
            file,
            fs.readFileSync(main + '/' + file, 'utf8'),
            ts.ScriptTarget.Latest,
            true
        ),
    ])
);
const functionText = (file, name) => {
    const node = sources
        .get(file)
        .statements.find(
            (s) => ts.isFunctionDeclaration(s) && s.name?.text === name
        );
    assert(node, name);
    return node
        .getText(sources.get(file))
        .replace(/^export\s+/, '')
        .replace(/^function /, 'export function ');
};
const moduleFrom = async (code) =>
    import(
        'data:text/javascript;base64,' +
            Buffer.from(
                transformSync(code, { loader: 'ts', format: 'esm' }).code
            ).toString('base64')
    );
const { resampleParentElevation } = await moduleFrom(
    fs.readFileSync(main + '/' + sourceFiles[0], 'utf8')
);
const { terrainNormalPixels } = await moduleFrom(
    fs.readFileSync(main + '/' + sourceFiles[1], 'utf8')
);
const decode = functionText(sourceFiles[3], 'decodeTerrainRGB');
const cpu = await moduleFrom(`
${decode}
export const state = { RELIEF_EXAGGERATION: 1 };
const _queryPoint = { set() {} }; let _analysisTerrainHits = 0;
let lastUsedTile = null; const activeTiles = new Map(); const queryTiles = () => [];
${functionText(sourceFiles[2], 'getTerrainAltitudeAt')}
`);
const vegetation = await moduleFrom(
    `const THREE = { MathUtils: { clamp: (v, min, max) => Math.max(min, Math.min(max, v)) } };\n${decode}\n${functionText(sourceFiles[4], 'getSimpleAltitude')}`
);
const routeConstants = ['GRID', 'MAX_INT16', 'MIN_INT16']
    .map((name) => {
        let value;
        for (const statement of sources.get(sourceFiles[5]).statements)
            if (ts.isVariableStatement(statement)) {
                const declaration = statement.declarationList.declarations.find(
                    (d) => d.name.getText() === name
                );
                if (declaration) value = declaration.initializer.getText();
            }
        assert(value, name);
        return `export const ${name} = ${value};`;
    })
    .join('\n');
const route = await moduleFrom(
    `${decode}\n${routeConstants}\n${functionText(sourceFiles[5], 'buildGrid')}`
);
const tileClass = sources
    .get(sourceFiles[6])
    .statements.find(
        (s) => ts.isClassDeclaration(s) && s.name?.text === 'Tile'
    );
const hybridMethod = tileClass.members.find(
    (m) =>
        ts.isMethodDeclaration(m) && m.name.getText() === 'updateHybridSettings'
);
assert(hybridMethod);
const hybrid = await moduleFrom(
    `const getPow2 = n => 2 ** n;\nexport function ${hybridMethod.getText()}`
);
const metrics = {
    texels: 0,
    cpuQueries: 0,
    vegetationQueries: 0,
    routeGrids: 0,
    routeGridEntries: 0,
    normalMaps: 0,
    haloSamples: 0,
    descriptors: 0,
    maxAltitudeError: 0,
    dimensions: [],
    lifecycleChecks: [],
};
const meta = (width = 8, extra = {}) => ({
    source: 'synthetic-pack',
    version: 'v6-fixture',
    generation: 'terrain-1',
    decodePolicy: 'opaque-canvas-terrain-rgb-v1',
    z: 12,
    x: 1,
    y: 2,
    width,
    height: width,
    ...extra,
});
const encode = (h, a = 255) => {
    const n = Math.round((h + 10000) * 10);
    return [n >> 16, (n >> 8) & 255, n & 255, a];
};
const raster = (width, name = 'mixed') => {
    const p = new Uint8ClampedArray(width * width * 4);
    for (let y = 0; y < width; y++)
        for (let x = 0; x < width; x++) {
            let h = 100 + x * 0.1 + y * 0.2,
                alpha = 255;
            if (name === 'flat') h = 200;
            if (name === 'ridge') h = (x < width / 2 ? 100 : 1800) + y * 11.3;
            if (name === 'rgb-carry') h = x < width / 2 ? 3107.1 : 3107.2;
            if (
                (name === 'opaque-invalid' || name === 'transparent-void') &&
                x === width / 2 &&
                y === width / 2
            ) {
                h = -10000;
                alpha = name === 'transparent-void' ? 0 : 255;
            }
            if (name === 'mixed') {
                h = (x < width / 2 ? 3107.1 : 1800.2) + (y % 19) * 0.1;
                if (x === width / 2 && y === width / 2) h = -10000;
            }
            p.set(encode(h, alpha), (y * width + x) * 4);
        }
    return p;
};
const offset = () => ({
    x: 0,
    y: 0,
    set(x, y) {
        this.x = x;
        this.y = y;
    },
});
const referenceTile = (z, tx, ty, pixels) => {
    const t = {
        zoom: z,
        tx,
        ty,
        pixelData: pixels,
        elevOffset: offset(),
        colorOffset: offset(),
        worldX: 0,
        worldZ: 0,
        tileSizeMeters: 1024,
        status: 'loaded',
    };
    hybrid.updateHybridSettings.call(t);
    return t;
};
const deferred = () => {
    let resolve, reject;
    const promise = new Promise((r, j) => {
        resolve = r;
        reject = j;
    });
    return { promise, resolve, reject };
};
const tick = () => new Promise((r) => setImmediate(r));
const record = (label) => metrics.lifecycleChecks.push(label);

test('actual CPU/vegetation functions, byte/halo/normal contracts for all small children and hybrid LOD', async () => {
    const coords = [
        0, 0.015625, 0.125, 0.171875, 0.5, 0.71875, 0.875, 0.984375, 1,
    ];
    for (const fixture of [
        'flat',
        'fractional-plane',
        'ridge',
        'rgb-carry',
        'opaque-invalid',
        'transparent-void',
    ]) {
        const p = raster(8, fixture),
            store = new ParentStore(p.byteLength),
            owner = await store.request(meta(), () => p);
        for (const ratio of [1, 2, 4])
            for (let cy = 0; cy < ratio; cy++)
                for (let cx = 0; cx < ratio; cx++) {
                    const z = 12 + Math.log2(ratio),
                        tx = ratio + cx,
                        ty = 2 * ratio + cy;
                    const reference = resampleParentElevation(
                        p,
                        8,
                        8,
                        z,
                        tx,
                        ty,
                        12
                    );
                    const variants = [
                        { z, tx, ty },
                        ...(z === 14
                            ? [15, 18, 22].map((zoom) => {
                                  const scale = 2 ** (zoom - 14);
                                  return {
                                      z: zoom,
                                      tx: tx * scale + Math.floor(scale / 3),
                                      ty: ty * scale + scale - 1,
                                  };
                              })
                            : []),
                    ];
                    for (const v of variants) {
                        const child = owner.child(v.z, v.tx, v.ty),
                            tile = referenceTile(
                                v.z,
                                v.tx,
                                v.ty,
                                reference.pixels
                            );
                        metrics.descriptors++;
                        assert.equal(
                            child.descriptor.elevScale,
                            tile.elevScale
                        );
                        assert.equal(
                            child.descriptor.elevOffset.x,
                            tile.elevOffset.x
                        );
                        assert.equal(
                            child.descriptor.elevOffset.y,
                            tile.elevOffset.y
                        );
                        for (const exaggeration of [0, 1, 2.5, 5])
                            for (const ry of coords)
                                for (const rx of coords) {
                                    const wx = (rx - 0.5) * tile.tileSizeMeters,
                                        wz = (ry - 0.5) * tile.tileSizeMeters;
                                    cpu.state.RELIEF_EXAGGERATION =
                                        exaggeration;
                                    const expected = cpu.getTerrainAltitudeAt(
                                            wx,
                                            wz,
                                            tile
                                        ),
                                        actual = child.analysis(
                                            wx,
                                            wz,
                                            tile,
                                            exaggeration
                                        );
                                    assert.equal(actual, expected);
                                    metrics.cpuQueries++;
                                    metrics.maxAltitudeError = Math.max(
                                        metrics.maxAltitudeError,
                                        Math.abs(actual - expected)
                                    );
                                    assert.equal(
                                        child.vegetation(
                                            wx,
                                            wz,
                                            tile.tileSizeMeters,
                                            exaggeration
                                        ),
                                        vegetation.getSimpleAltitude(
                                            tile,
                                            wx,
                                            wz,
                                            exaggeration,
                                            8
                                        )
                                    );
                                    metrics.vegetationQueries++;
                                }
                        if (cx === ratio - 1 && cy === ratio - 1) {
                            assert.deepEqual(
                                child.routeGrid(route.GRID),
                                route.buildGrid(reference.pixels.buffer)
                            );
                            metrics.routeGrids++;
                            metrics.routeGridEntries += route.GRID ** 2;
                        }
                        child.release();
                    }
                    const child = owner.child(z, tx, ty);
                    for (let y = 0; y < 8; y++)
                        for (let x = 0; x < 8; x++) {
                            assert.deepEqual(child.texel(x, y), [
                                ...reference.pixels.slice(
                                    (y * 8 + x) * 4,
                                    (y * 8 + x) * 4 + 4
                                ),
                            ]);
                            metrics.texels++;
                        }
                    for (let y = -1; y <= 8; y++)
                        for (let x = -1; x <= 8; x++) {
                            assert.equal(
                                child.normalHeight(x, y),
                                reference.sampleHeight(x, y)
                            );
                            metrics.haloSamples++;
                        }
                    for (const compact of [false, true]) {
                        assert.deepEqual(
                            terrainNormalPixels(
                                reference.pixels,
                                8,
                                8,
                                2,
                                compact,
                                (x, y) => child.normalHeight(x, y)
                            ),
                            terrainNormalPixels(
                                reference.pixels,
                                8,
                                8,
                                2,
                                compact,
                                reference.sampleHeight
                            )
                        );
                        metrics.normalMaps++;
                    }
                    child.release();
                }
        owner.release();
        assert.equal(store.stats().residentBytes, 0);
    }
});

test('representative dimensions 256/512/1024 and ratios 1/2/4 keep caller values and route grids', async () => {
    for (const width of [256, 512, 1024]) {
        const p = raster(width),
            store = new ParentStore(p.byteLength),
            owner = await store.request(meta(width), () => p);
        metrics.dimensions.push(width);
        for (const ratio of [1, 2, 4]) {
            const z = 12 + Math.log2(ratio),
                tx = ratio * 2 - 1,
                ty = ratio * 3 - 1;
            const reference = resampleParentElevation(
                    p,
                    width,
                    width,
                    z,
                    tx,
                    ty,
                    12
                ),
                child = owner.child(z, tx, ty);
            const tile = referenceTile(z, tx, ty, reference.pixels);
            metrics.descriptors++;
            for (const y of [0, 1, width / 2, width - 2, width - 1])
                for (const x of [0, 1, width / 2, width - 2, width - 1]) {
                    assert.deepEqual(child.texel(x, y), [
                        ...reference.pixels.slice(
                            (y * width + x) * 4,
                            (y * width + x) * 4 + 4
                        ),
                    ]);
                    metrics.texels++;
                }
            for (const r of [0, 0.001, 0.127, 0.5, 0.999, 1])
                for (const ex of [1, 2.5]) {
                    const x = (r - 0.5) * tile.tileSizeMeters,
                        y = (0.127 - 0.5) * tile.tileSizeMeters;
                    cpu.state.RELIEF_EXAGGERATION = ex;
                    assert.equal(
                        child.analysis(x, y, tile, ex),
                        cpu.getTerrainAltitudeAt(x, y, tile)
                    );
                    metrics.cpuQueries++;
                    assert.equal(
                        child.vegetation(x, y, tile.tileSizeMeters, ex),
                        vegetation.getSimpleAltitude(tile, x, y, ex, width)
                    );
                    metrics.vegetationQueries++;
                }
            assert.deepEqual(
                child.routeGrid(route.GRID),
                route.buildGrid(reference.pixels.buffer)
            );
            metrics.routeGrids++;
            metrics.routeGridEntries += route.GRID ** 2;
            child.release();
        }
        owner.release();
        assert.equal(store.stats().residentBytes, 0);
    }
});

test('sixteen children own exactly one 512-square parent snapshot, final release drops it', async () => {
    const width = 512,
        source = raster(width),
        store = new ParentStore(source.byteLength);
    const owner = await store.request(meta(width), () => source);
    const children = [];
    for (let y = 0; y < 4; y++)
        for (let x = 0; x < 4; x++)
            children.push(owner.child(14, 4 + x, 8 + y));
    owner.release();
    const held = store.stats();
    const heldCache = store.cache.stats();
    assert.equal(held.uniqueBuffers, 1);
    assert.equal(held.residentBytes, 1048576);
    assert.equal(held.owners.active, 16);
    for (const child of children.slice(0, -1)) child.release();
    assert.equal(store.stats().residentBytes, source.byteLength);
    children.at(-1).release();
    assert.equal(store.stats().residentBytes, 0);
    assert.equal(store.stats().uniqueBuffers, 0);
    assert.throws(() => children[0].height(0, 0), /Released/);
    metrics.ownershipExample = {
        held,
        heldCache,
        totalOwnedTypedArrayBytes:
            held.residentBytes + heldCache.byteBudgetUsed,
        afterLastCacheOwner: store.cache.stats(),
        afterLastOwner: store.stats(),
        hypotheticalSixteenChildRastersBytes: 16 * source.byteLength,
        storeOwnedCpuDifferenceBytes: 15 * source.byteLength,
        exclusions:
            'Loader input, reference arrays, descriptor/Map overhead, temporary per-query arrays, route grids, GPU/bitmap/normal allocations and process memory are not included.',
    };
    record(
        'one parent buffer for sixteen children; release last owner; stale child blocked'
    );
});

test('coalescing plus cancellation of one waiter preserves the other request', async () => {
    const d = deferred(),
        store = new ParentStore(256),
        a = new AbortController();
    let loads = 0,
        loadSignal;
    const loader = (signal) => {
        loads++;
        loadSignal = signal;
        return d.promise;
    };
    const one = store.request(meta(), loader, { signal: a.signal });
    const rejection = assert.rejects(one, { name: 'AbortError' });
    const two = store.request(meta(), loader);
    await tick();
    a.abort();
    await rejection;
    assert.equal(loads, 1);
    assert.equal(loadSignal.aborted, false);
    assert.equal(store.stats().waiters, 1);
    d.resolve(raster(8));
    const owner = await two;
    assert.equal(store.stats().uniqueBuffers, 1);
    owner.release();
    assert.equal(store.stats().residentBytes, 0);
    record('coalesced load and independent waiter cancellation');
});

test('last waiter cancellation aborts source and late old reply cannot replace a newer same-key request', async () => {
    const old = deferred(),
        fresh = deferred(),
        store = new ParentStore(256),
        c = new AbortController();
    let oldSignal;
    const one = store.request(
        meta(),
        (signal) => {
            oldSignal = signal;
            return old.promise;
        },
        { signal: c.signal }
    );
    const rejection = assert.rejects(one, { name: 'AbortError' });
    await tick();
    c.abort();
    await rejection;
    assert.equal(oldSignal.aborted, true);
    assert.equal(store.stats().reservedBytes, 0);
    const two = store.request(meta(), () => fresh.promise);
    await tick();
    old.resolve(raster(8, 'flat'));
    await tick();
    assert.equal(store.stats().uniqueBuffers, 0);
    assert.equal(store.stats().pending, 1);
    fresh.resolve(raster(8));
    const owner = await two;
    const child = owner.child(12, 1, 2);
    const referencePixels = raster(8);
    assert.equal(
        child.height(0, 0),
        cpu.decodeTerrainRGB(...referencePixels.slice(0, 3), 1)
    );
    child.release();
    owner.release();
    record(
        'last waiter abort, reserved bytes released, ABA late reply rejected'
    );
});

test('cache eviction preserves active owner; request owner survives until explicit release', async () => {
    const store = new ParentStore(256),
        active = await store.request(meta(), () => raster(8), {
            kind: 'active',
        });
    const cached = active.fork('cache'),
        request = active.fork('request');
    store.evictCacheOwners();
    assert.throws(() => cached.channel(0), /Released/);
    assert.equal(store.stats().owners.active, 1);
    assert.equal(store.stats().residentBytes, 256);
    active.release();
    assert.equal(store.stats().owners.request, 1);
    assert.equal(store.stats().residentBytes, 256);
    request.release();
    assert.equal(store.stats().residentBytes, 0);
    assert.equal(request.release(), false);
    record('cache/active/request owner separation; idempotent release');
});

test('cache-only owner is dropped by eviction; new request can reload exact pixels', async () => {
    const store = new ParentStore(256),
        source = raster(8);
    const cached = await store.request(meta(), () => source, { kind: 'cache' });
    store.evictCacheOwners();
    assert.equal(store.stats().residentBytes, 0);
    assert.throws(() => cached.channel(0), /Released/);
    const restored = await store.request(meta(), () => source),
        child = restored.child(12, 1, 2);
    assert.deepEqual(child.texel(0, 0), [...source.slice(0, 4)]);
    assert.equal(store.stats().loads, 2);
    child.release();
    restored.release();
    record(
        'cache-only eviction; local reload restores exact source without resident child copies'
    );
});

test('reset invalidates resident descriptors and rejects pending replies across generations', async () => {
    const store = new ParentStore(512),
        owner = await store.request(meta(), () => raster(8)),
        child = owner.child(12, 1, 2);
    const d = deferred(),
        pending = store.request(meta(8, { x: 2 }), () => d.promise),
        rejection = assert.rejects(pending, { name: 'AbortError' });
    await tick();
    store.reset();
    await rejection;
    assert.throws(() => child.height(0, 0), /stale/);
    assert.equal(store.stats().residentBytes, 0);
    assert.equal(store.stats().reservedBytes, 0);
    const replacement = await store.request(meta(), () => raster(8));
    d.resolve(raster(8));
    await tick();
    assert.equal(store.stats().sources, 1);
    replacement.release();
    assert.equal(store.stats().residentBytes, 0);
    record(
        'resident invalidation and pending reset; generation boundary rejects late reply'
    );
});

test('canonical source/version/generation/XYZ/dimensions/decode keys do not alias', async () => {
    const variants = [
        meta(),
        meta(8, { source: 'another-pack' }),
        meta(8, { version: 'v7' }),
        meta(8, { generation: 'terrain-2' }),
        meta(8, { decodePolicy: 'different-decode' }),
        meta(8, { z: 13 }),
        meta(8, { x: 2 }),
        meta(8, { y: 3 }),
        meta(16),
    ];
    const store = new ParentStore(4096),
        owners = [];
    for (const identity of variants)
        owners.push(
            await store.request(identity, () => raster(identity.width))
        );
    assert.equal(store.stats().uniqueBuffers, variants.length);
    for (const owner of owners) owner.release();
    assert.equal(store.stats().residentBytes, 0);
    record('all canonical source identity dimensions separated');
});

test('byte reservations bound concurrent distinct sources; same parent leases do not consume another raster budget', async () => {
    const store = new ParentStore(256),
        d = deferred();
    const one = store.request(meta(), () => d.promise);
    await tick();
    await assert.rejects(
        store.request(meta(8, { x: 2 }), () => raster(8)),
        /budget/
    );
    assert.equal(store.stats().reservedBytes, 256);
    d.resolve(raster(8));
    const a = await one;
    const b = await store.request(meta(), () => {
        throw new Error('Must not reload');
    });
    assert.equal(store.stats().uniqueBuffers, 1);
    assert.equal(store.stats().peakAdmittedBytes, 256);
    a.release();
    b.release();
    await assert.rejects(
        new ParentStore(0).request(meta(), () => raster(8)),
        /budget/
    );
    record(
        'hard byte admission including pending reservations; same source reused'
    );
});

test('loader failure and invalid/detached data return reservations; retry is independent', async () => {
    const store = new ParentStore(256);
    await assert.rejects(
        store.request(meta(), () => {
            throw new Error('decode failed');
        }),
        /decode failed/
    );
    assert.equal(store.stats().reservedBytes, 0);
    await assert.rejects(
        store.request(meta(), () => new Uint8ClampedArray(4)),
        /Invalid parent pixels/
    );
    const detached = raster(8);
    structuredClone(detached.buffer, { transfer: [detached.buffer] });
    await assert.rejects(
        store.request(meta(), () => detached),
        /Invalid parent pixels/
    );
    const owner = await store.request(meta(), () => raster(8));
    owner.release();
    assert.equal(store.stats().sources, 0);
    record('decode error, wrong size, detached input, subsequent retry');
});

test('source snapshot cannot be changed/detached by a loader caller; oversized backing view does not enter store accounting', async () => {
    const buffer = new ArrayBuffer(4096),
        view = new Uint8ClampedArray(buffer, 256, 256);
    view.set(raster(8));
    const store = new ParentStore(256),
        owner = await store.request(meta(), () => view),
        child = owner.child(12, 1, 2);
    const expected = child.texel(0, 0);
    view.fill(0);
    structuredClone(buffer, { transfer: [buffer] });
    assert.deepEqual(child.texel(0, 0), expected);
    assert.equal(store.stats().residentBytes, 256);
    child.release();
    owner.release();
    record(
        'private exact-size source snapshot, immutable to caller mutation/detachment'
    );
});

test('pre-aborted and immediately cancelled requests do not start loader work', async () => {
    const store = new ParentStore(256),
        c = new AbortController();
    c.abort();
    let calls = 0;
    await assert.rejects(
        store.request(
            meta(),
            () => {
                calls++;
                return raster(8);
            },
            { signal: c.signal }
        ),
        { name: 'AbortError' }
    );
    const d = new AbortController(),
        p = store.request(
            meta(),
            () => {
                calls++;
                return raster(8);
            },
            { signal: d.signal }
        );
    const rejection = assert.rejects(p, { name: 'AbortError' });
    d.abort();
    await rejection;
    await tick();
    assert.equal(calls, 0);
    assert.equal(store.stats().sources, 0);
    record('pre-abort and cancellation before loader dispatch');
});

test('invalid identities, children and sampling requests do not acquire leaked owners', async () => {
    const store = new ParentStore(256);
    for (const identity of [
        meta(8, { width: 7 }),
        meta(8, { source: '' }),
        meta(8, { x: -1 }),
        meta(8, { z: 15 }),
    ])
        await assert.rejects(
            store.request(identity, () => raster(8)),
            /Invalid/
        );
    const owner = await store.request(meta(), () => raster(8));
    assert.throws(() => owner.child(14, 99, 99), /belong/);
    assert.throws(() => owner.child(12, -1, 2), /Invalid/);
    assert.throws(() => owner.child(12, 1, 2, 'bad-owner'), /owner kind/);
    assert.equal(store.stats().owners.request, 1);
    const child = owner.child(12, 1, 2);
    assert.throws(() => child.texel(0.5, 1), /integer/);
    assert.throws(() => child.normalHeight(0, NaN), /integer/);
    child.release();
    owner.release();
    record('invalid inputs do not acquire leaked ownership');
});

test('repeat five create/evict/reset cycles return store-owned sources to zero', async () => {
    const store = new ParentStore(256);
    for (let i = 0; i < 5; i++) {
        const owner = await store.request(meta(), () => raster(8));
        const child = owner.child(14, 4, 8);
        const cached = owner.fork('cache');
        owner.release();
        store.evictCacheOwners();
        assert.equal(store.stats().residentBytes, 256);
        assert.throws(() => cached.channel(0), /Released/);
        child.release();
        assert.equal(store.stats().residentBytes, 0);
        store.reset();
        assert.equal(store.stats().uniqueBuffers, 0);
        assert.equal(store.stats().reservedBytes, 0);
    }
    record(
        'five pure CPU lifetime cycles; logical buffers zero, no GC/PSS claim'
    );
});

test('record guarded results and pinned inputs only after all earlier cases', () => {
    for (const input of inputs)
        assert.equal(hash(main + '/' + input.file), input.sha256);
    assert.equal(metrics.maxAltitudeError, 0);
    assert.equal(metrics.normalMaps, 252);
    assert.equal(metrics.haloSamples, 12600);
    assert.equal(metrics.lifecycleChecks.length, 13);
    assert.equal(route.GRID, 128);
    fs.writeFileSync(
        root + '/results.json',
        JSON.stringify(
            {
                at: new Date().toISOString(),
                sourceHead: 'b888e66c4b307bdb56d7db20579db063e99c9773',
                inputs,
                metrics,
                scope: 'Isolated CPU store, actual extracted consumer functions with forced hint tile; no application/worker/GPU integration, real pack, PSS or navigation timings.',
                checks: {
                    cpuValuesExact: true,
                    vegetationValuesExact: true,
                    routeGridsExact: true,
                    rasterBytesExact: true,
                    halosAndNormalsExact: true,
                    sourceByteBudgetHeld: true,
                    lifecycleGuardsPassed: true,
                },
                decision:
                    'CPU_PROTOTYPE_QUALIFIED_FOR_ISOLATED_FIXTURES_NO_PROMOTION',
            },
            null,
            2
        ) + '\n',
        { flag: 'wx' }
    );
});
