import {
    decodeCache,
    decodeSnapshot,
} from '../normal-capture-local-2026-10-13/decode.mjs';
import { it, expect, vi } from 'vitest';
it('actual BoundedCache readonly traversal preserves LRU, pin/eviction state and propagates failures', async () => {
    const { BoundedCache } = await import('../../../src/modules/boundedCache');
    const evicted = [],
        cache = new BoundedCache({
            maxSize: 2,
            onEvict: (key) => evicted.push(key),
            isPinned: (key) => key === 'a',
        });
    cache.set('a', 1);
    cache.set('b', 2);
    cache.get('a');
    const before = [...cache.entries()],
        seen = [];
    expect(
        cache.__residencyForEach((value, key) => seen.push([key, value]))
    ).toBeUndefined();
    expect(seen).toEqual(before);
    expect([...cache.entries()]).toEqual(before);
    expect(evicted).toEqual([]);
    expect(() =>
        cache.__residencyForEach(() => {
            throw Error('Injected');
        })
    ).toThrow('Injected');
    expect([...cache.entries()]).toEqual(before);
    cache.set('c', 3);
    expect(evicted).toEqual(['b']);
    expect([...cache.entries()].map(([k]) => k)).toEqual(['a', 'c']);
});
import { cacheManifest as previousManifest } from '../normal-residency-local-2026-10-12/residency.mjs';
it('actual bridge failure retains 5ms budget and reports complete-cache counts', async () => {
    window.history.replaceState({}, '', '/?mode=test');
    vi.resetModules();
    await import('../../../src/modules/terrain');
    const cache = await import('../../../src/modules/tileCache'),
        THREE = await import('three');
    cache.disposeAllCachedTiles();
    const t = new THREE.DataTexture(new Uint8Array(16), 2, 2);
    for (let i = 0; i < 3; i++)
        cache.addToCache('telemetry-' + i, t, null, t, null, null);
    let clock = 0,
        failure;
    const spy = vi.spyOn(performance, 'now').mockImplementation(() => clock++);
    try {
        globalThis.__residencyDiagnostic.snapshot();
    } catch (e) {
        failure = e;
    } finally {
        spy.mockRestore();
        cache.disposeAllCachedTiles();
    }
    expect(failure.details.code).toBe('RESIDENCE_BUDGET');
    expect(failure.details.budgetMs).toBe(5);
    expect(failure.details.elapsedMs).toBe(7);
    expect(failure.details.cacheEntryCount).toBe(3);
    expect(failure.details.completeSnapshotAdmitted).toBe(false);
    expect(Object.keys(failure.details.phases)).toHaveLength(7);
});
it('real tile cache matches prior metadata with shared textures, pinned keys and actual LRU reads', async () => {
    const cache = await import('../../../src/modules/tileCache'),
        THREE = await import('three');
    cache.disposeAllCachedTiles();
    const shared = new THREE.Texture({ width: 2, height: 2 }),
        rows = new Map(),
        pins = new Set(['k0']);
    for (let i = 0; i < 20; i++) {
        const key = 'k' + i,
            color = new THREE.Texture({ width: 2, height: 2 }),
            pixels = new Uint8ClampedArray(16);
        const data = {
            elev: shared,
            color,
            overlay: null,
            normal: null,
            pixelData: pixels,
        };
        rows.set(key, data);
        cache.addToCache(key, shared, pixels, color, null, null);
    }
    cache.markCacheKeyActive('k0');
    const row = rows.get('k5');
    rows.delete('k5');
    rows.set('k5', row);
    cache.getFromCache('k5');
    const stats = cache.getTileCacheStats(),
        expected = previousManifest(rows.entries(), pins);
    for (let i = 0; i < 10; i++)
        expect(decodeCache(cache.__residencyCache())).toEqual(expected);
    expect(cache.getTileCacheStats()).toEqual(stats);
    cache.disposeAllCachedTiles();
});
it('bridge is absent outside test mode, and all prior helpers remain wired in test mode', async () => {
    window.history.replaceState({}, '', '/');
    delete globalThis.__residencyDiagnostic;
    vi.resetModules();
    await import('../../../src/modules/terrain');
    expect(globalThis.__residencyDiagnostic).toBeUndefined();
    window.history.replaceState({}, '', '/?mode=test');
    vi.resetModules();
    const terrain = await import('../../../src/modules/terrain');
    const { state } = await import('../../../src/modules/state');
    state.IS_2D_MODE = false;
    state.isProcessingTiles = false;
    const bridge = globalThis.__residencyDiagnostic;
    expect(typeof bridge.ready).toBe('function');
    expect(typeof bridge.fingerprint).toBe('function');
    expect(typeof bridge.clock.sample).toBe('function');
    expect(typeof bridge.snapshot).toBe('function');
    const result = bridge.ready();
    expect(result.activeCount).toBe(terrain.activeTiles.size);
    expect(result.ready).toBe(false);
    expect(result.residenceAdmitted).toBe(false);
    expect('cache' in result).toBe(false);
});
it('private mesh build queue blocks readiness without calling the cache manifest', async () => {
    const queue = await import('../../../src/modules/terrain/tileQueue');
    const { state } = await import('../../../src/modules/state');
    vi.stubGlobal('requestAnimationFrame', () => 1);
    try {
        queue.queueBuildMesh({
            key: 'pending-private',
            status: 'loading',
            diagnosticTraceId: null,
        });
        const counts = queue.__residencyReadinessQueue();
        expect(counts.loadCount).toBe(0);
        expect(counts.buildCount).toBe(1);
        expect(counts.processingBuild).toBe(true);
        expect(globalThis.__residencyDiagnostic.ready().ready).toBe(false);
        expect(state.isProcessingTiles).toBe(true);
    } finally {
        queue.clearLoadQueue();
        vi.unstubAllGlobals();
    }
});
it('private worker readiness matches actual outstanding work without dispatching it', async () => {
    vi.useFakeTimers();
    const posted = [];
    vi.stubGlobal(
        'Worker',
        class {
            postMessage(m) {
                posted.push(m);
            }
            terminate() {}
        }
    );
    const { tileWorkerManager } =
        await import('../../../src/modules/workerManager');
    const { state } = await import('../../../src/modules/state');
    state.USE_WORKERS = true;
    const manager = new tileWorkerManager.constructor(2);
    try {
        const jobs = [];
        for (let i = 0; i < 12; i++)
            jobs.push(
                manager.loadTile(
                    i,
                    i,
                    'private-color',
                    'private-elev',
                    null,
                    14
                )
            );
        const before = posted.length;
        const seen = manager.__residencyReadinessWorkers();
        expect(seen.tasks).toBeGreaterThan(0);
        expect(seen.dispatched).toBeGreaterThan(0);
        expect(seen.pending).toBeGreaterThan(0);
        expect(seen.busyWorkers).toBe(2);
        for (let i = 0; i < 10; i++)
            expect(manager.__residencyReadinessWorkers()).toEqual(seen);
        expect(posted.length).toBe(before);
        for (const j of jobs) manager.cancelTile(j.taskId);
        await Promise.all(jobs.map((j) => j.promise));
    } finally {
        vi.clearAllTimers();
        vi.useRealTimers();
        vi.unstubAllGlobals();
    }
});
it('complete snapshot retains raster/cache content and LRU; only failure telemetry differs', async () => {
    const cache = await import('../../../src/modules/tileCache');
    const { state } = await import('../../../src/modules/state');
    const { activeTiles, fadingOutTiles } =
        await import('../../../src/modules/terrain');
    const THREE = await import('three');
    activeTiles.clear();
    fadingOutTiles.clear();
    cache.disposeAllCachedTiles();
    state.isProcessingTiles = false;
    const texture = () => new THREE.Texture({ width: 2, height: 2 });
    for (let i = 0; i < 12; i++)
        cache.addToCache(
            'k' + i,
            texture(),
            new Uint8ClampedArray(16),
            texture(),
            null,
            texture()
        );
    const before = cache.__residencyCache(),
        stats = cache.getTileCacheStats();
    const seen = globalThis.__residencyDiagnostic.snapshot();
    expect(seen.schema).toBe(2);
    expect(decodeCache(seen.cache)).toEqual(decodeCache(before));
    expect(cache.getTileCacheStats()).toEqual(stats);
    expect('observerPhases' in seen).toBe(false);
    expect('epoch' in seen).toBe(false);
    expect(decodeSnapshot(JSON.parse(JSON.stringify(seen))).schema).toBe(1);
    cache.disposeAllCachedTiles();
});
