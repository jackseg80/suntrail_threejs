import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('D:/Python/suntrail_threejs/src/modules/state.ts', () => ({
    state: {
        DEBUG_MODE: false,
        USE_WORKERS: true,
        IS_OFFLINE: false,
    },
}));

vi.mock('D:/Python/suntrail_threejs/src/modules/networkMonitor.ts', () => ({
    reportNetworkFailure: vi.fn(),
    reportNetworkSuccess: vi.fn(),
}));
vi.mock('D:/Python/suntrail_threejs/src/modules/config.ts', () => ({
    rotateMapTilerKey: vi.fn(() => true),
}));
vi.mock('D:/Python/suntrail_threejs/src/modules/tileCache.ts', () => ({
    disposeAllCachedTiles: vi.fn(),
}));

import { state } from 'D:/Python/suntrail_threejs/src/modules/state.ts';

describe('TileWorkerManager', () => {
    let TileWorkerManager: any;

    beforeEach(() => {
        vi.clearAllMocks();
        state.USE_WORKERS = true;
        state.IS_OFFLINE = false;

        vi.stubGlobal(
            'Worker',
            class {
                onmessage: ((e: any) => void) | null = null;
                onerror: ((e: any) => void) | null = null;
                postMessage = vi.fn();
                terminate = vi.fn();
                constructor(_url: string, _options?: any) {}
            }
        );

        vi.stubGlobal('navigator', {
            hardwareConcurrency: 4,
            userAgent: 'Mozilla/5.0',
        });

        // Force re-import to get fresh module with stubs
        vi.resetModules();
    });

    it('opts in to RG and preserves the coalesced transferred buffer after one cancellation', async () => {
        const mod =
            await import('D:/Python/suntrail_threejs/src/modules/workerManager.ts');
        const Manager = mod.tileWorkerManager.constructor as any;
        const m = new Manager(1);
        const a = m.loadTile(0, 0, 'a', 'b', null, 12);
        const b = m.loadTile(0, 0, 'a', 'b', null, 12);
        const worker = m.workers[0];
        expect(worker.postMessage).toHaveBeenCalledTimes(1);
        expect(worker.postMessage.mock.calls[0][0].useRGNormalTexture).toBe(
            true
        );
        expect(a.promise).toBe(b.promise);
        m.cancelTile(a.taskId);
        expect(worker.postMessage).toHaveBeenCalledTimes(1);
        const pixels = {
            data: new Uint8Array([1, 2]).buffer,
            width: 1,
            height: 1,
        };
        worker.onmessage({
            data: {
                id: a.taskId,
                cacheHits: 0,
                networkRequests: 0,
                normalPixels: pixels,
            },
        });
        const [ra, rb] = await Promise.all([a.promise, b.promise]);
        expect(ra).toBe(rb);
        expect(rb.normalPixels).toBe(pixels);
        expect(pixels.data.byteLength).toBe(2);
        expect(m.inFlight.size).toBe(0);
        expect(m.tasks.size).toBe(0);
    });
    it('sends cancellation only after the last shared owner leaves', async () => {
        const mod =
            await import('D:/Python/suntrail_threejs/src/modules/workerManager.ts');
        const Manager = mod.tileWorkerManager.constructor as any;
        const m = new Manager(1);
        const a = m.loadTile(0, 0, 'a', 'b', null, 12);
        const b = m.loadTile(0, 0, 'a', 'b', null, 12);
        const worker = m.workers[0];
        m.cancelTile(a.taskId);
        expect(worker.postMessage).toHaveBeenCalledTimes(1);
        m.cancelTile(b.taskId);
        expect(worker.postMessage).toHaveBeenLastCalledWith({
            type: 'cancel',
            id: a.taskId,
        });
        expect(await b.promise).toBeNull();
        expect(m.inFlight.size).toBe(0);
        expect(m.tasks.size).toBe(0);
    });
});
