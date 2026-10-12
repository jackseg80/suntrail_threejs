/* global window */
import { beforeEach, describe, it, expect, vi } from 'vitest';
import * as THREE from 'three';
import * as cache from '../../../src/modules/tileCache';
import * as queue from '../../../src/modules/terrain/tileQueue';
import { state } from '../../../src/modules/state';
import {
    activeTiles,
    fadingOutTiles,
    prefetchAdjacentLODs,
} from '../../../src/modules/terrain';
import { tileWorkerManager } from '../../../src/modules/workerManager';
vi.mock('../../../src/modules/utils', async (original) => ({
    ...(await original()),
    isMobileDevice: () => true,
}));
vi.mock('../../../src/modules/terrain/tileQueue', async (original) => ({
    ...(await original()),
    processLoadQueue: vi.fn(),
}));
function texture() {
    return new THREE.Texture({ width: 2, height: 2 });
}
function add(key) {
    cache.addToCache(
        key,
        texture(),
        new Uint8ClampedArray(16),
        texture(),
        null,
        texture()
    );
}
describe('real module residence observer', () => {
    beforeEach(() => {
        window.history.replaceState({}, '', '/?mode=test');
        cache.disposeAllCachedTiles();
        activeTiles.clear();
        fadingOutTiles.clear();
        queue.clearLoadQueue();
        Object.assign(state, {
            IS_2D_MODE: false,
            isProcessingTiles: false,
            PERFORMANCE_PRESET: 'balanced',
            MAP_SOURCE: 'swisstopo',
            RESOLUTION: 64,
            ZOOM: 14,
            RANGE: 5,
            isPro: false,
            MAX_ALLOWED_ZOOM: 14,
            originTile: { x: 8557, y: 5786, z: 14 },
            camera: new THREE.PerspectiveCamera(),
            controls: { target: new THREE.Vector3() },
        });
    });
    it('does not change LRU eviction, cache statistics, ownership or disposal', () => {
        let disposed = 0;
        for (let i = 0; i < 120; i++) add('k' + i);
        cache.markCacheKeyActive('k0');
        cache
            .getFromCache('k1')
            .elev.addEventListener('dispose', () => disposed++);
        const before = cache.getTileCacheStats(),
            first = cache.__residencyCache();
        expect(first.entries.length).toBe(120);
        for (let i = 0; i < 20; i++)
            expect(cache.__residencyCache()).toEqual(first);
        expect(cache.getTileCacheStats()).toEqual(before);
        expect(disposed).toBe(0);
        add('new');
        expect(cache.hasInCache('k0')).toBe(true);
        expect(cache.hasInCache('k2')).toBe(false);
        expect(cache.hasInCache('k1')).toBe(true);
        expect(disposed).toBe(0);
    });
    it('reports private mesh build work even when the public loading queue is empty', () => {
        const callbacks = [];
        vi.stubGlobal('requestAnimationFrame', (fn) => {
            callbacks.push(fn);
            return 1;
        });
        try {
            queue.queueBuildMesh({
                key: 'pending',
                status: 'loading',
                diagnosticTraceId: null,
            });
            const seen = queue.__residencyQueue();
            expect(seen.loadKeys).toEqual([]);
            expect(seen.buildKeys).toEqual(['pending']);
            expect(seen.processingBuild).toBe(true);
            expect(state.isProcessingTiles).toBe(true);
            expect(callbacks.length).toBe(1);
        } finally {
            queue.clearLoadQueue();
            vi.unstubAllGlobals();
        }
    });
    it('observes actual adjacent-LOD selection without changing its queue', () => {
        vi.stubGlobal('requestAnimationFrame', () => 1);
        try {
            const rows = [];
            const manager = queue.processLoadQueue;
            void manager;
            prefetchAdjacentLODs();
            for (const t of queue.loadQueue) rows.push(t.key);
            expect(rows.length).toBeGreaterThan(0);
            expect(rows.length).toBeLessThanOrEqual(20);
            const seen = queue.__residencyQueue();
            expect(seen.loadKeys).toEqual(rows.sort());
            expect(queue.__residencyQueue()).toEqual(seen);
            for (const t of queue.loadQueue) t.status = 'disposed';
            queue.clearLoadQueue();
        } finally {
            vi.unstubAllGlobals();
        }
    });
    it('observes live worker tasks, saturation and pending dispatch without exposing URLs', async () => {
        vi.useFakeTimers();
        vi.stubGlobal(
            'Worker',
            class {
                postMessage = vi.fn();
            }
        );
        state.USE_WORKERS = true;
        try {
            const manager = new tileWorkerManager.constructor(1),
                jobs = [];
            for (let i = 0; i < 5; i++)
                jobs.push(
                    manager.loadTile(
                        i,
                        i,
                        'private-color-url',
                        'private-elev-url',
                        null,
                        14
                    )
                );
            const first = manager.__residencyWorkers();
            expect(first).toEqual({
                tasks: 4,
                pending: 1,
                inFlight: 5,
                dispatched: 4,
                busyWorkers: 1,
            });
            for (let i = 0; i < 20; i++)
                expect(manager.__residencyWorkers()).toEqual(first);
            expect(JSON.stringify(first)).not.toContain('url');
            for (const j of jobs) manager.cancelTile(j.taskId);
            await Promise.all(jobs.map((j) => j.promise));
            expect(manager.__residencyWorkers()).toEqual({
                tasks: 0,
                pending: 0,
                inFlight: 0,
                dispatched: 0,
                busyWorkers: 0,
            });
        } finally {
            vi.clearAllTimers();
            vi.useRealTimers();
            vi.unstubAllGlobals();
        }
    });
});
