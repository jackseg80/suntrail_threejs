import { describe, it, expect, vi, beforeEach } from 'vitest';

const { mockState, mockActiveTiles } = vi.hoisted(() => {
    const state: Record<string, any> = {
        RELIEF_EXAGGERATION: 1.0,
        SHOW_SLOPES: false,
        SHOW_HYDROLOGY: false,
        originTile: { x: 0, y: 0, z: 0 },
        HYBRID_MODE: false,
        HYBRID_SHOW_MID_ZOOM_NAMES: false,
        IS_2D_MODE: false,
        RESOLUTION: 64,
        camera: null,
    };
    const activeTiles = new Set<string>();
    return { mockState: state, mockActiveTiles: activeTiles };
});

vi.mock('D:/Python/suntrail_threejs/src/modules/state.ts', () => ({
    state: mockState,
}));
vi.mock('D:/Python/suntrail_threejs/src/modules/terrain.ts', () => ({
    activeTiles: mockActiveTiles,
}));
vi.mock('D:/Python/suntrail_threejs/src/modules/memory.ts', () => ({
    disposeObject: vi.fn(),
}));
vi.mock('D:/Python/suntrail_threejs/src/modules/geo.ts', () => ({
    EARTH_CIRCUMFERENCE: 40075016.686,
    getTileBounds: vi.fn((tile: any) => ({
        north: tile.ty === 0 ? 85.05 : 0,
        south: tile.ty === 0 ? 66.51 : -85.05,
        east: 180,
        west: -180,
    })),
    getPow2: vi.fn((z: number) => Math.pow(2, z)),
    lonToXNorm: vi.fn((lon: number) => (lon + 180) / 360),
    latToYNorm: vi.fn((lat: number) => (90 - lat) / 180),
}));
vi.mock('D:/Python/suntrail_threejs/src/modules/tileCache.ts', () => ({
    getFromCache: vi.fn(() => null),
    addToCache: vi.fn(),
    getTileCacheKey: vi.fn(
        (key: string, zoom: number, dataMode2D = false) =>
            `${zoom}/${dataMode2D ? '2d' : '3d'}/${key}`
    ),
    markCacheKeyActive: vi.fn(),
    markCacheKeyInactive: vi.fn(),
    hasInCache: vi.fn(() => false),
    retainCachedTileData: vi.fn(),
    releaseCachedTileData: vi.fn(),
    restoreCachedPixelData: vi.fn(() => null),
}));
vi.mock('D:/Python/suntrail_threejs/src/modules/tileLoader.ts', () => ({
    loadTileData: vi.fn().mockResolvedValue({}),
    cancelTileLoad: vi.fn(),
}));
vi.mock('D:/Python/suntrail_threejs/src/modules/geometryCache.ts', () => ({
    getPlaneGeometry: vi.fn(),
}));
vi.mock('D:/Python/suntrail_threejs/src/modules/materialPool.ts', () => ({
    materialPool: { getMaterial: vi.fn(), getOverlayMaterial: vi.fn() },
}));
vi.mock('D:/Python/suntrail_threejs/src/modules/terrain/tileQueue.ts', () => ({
    removeFromLoadQueue: vi.fn(),
    queueBuildMesh: vi.fn(),
}));
vi.mock('D:/Python/suntrail_threejs/src/modules/vegetation.ts', () => ({
    createForestForTile: vi.fn(),
}));
vi.mock('D:/Python/suntrail_threejs/src/modules/poi.ts', () => ({
    loadPOIsForTile: vi.fn(),
}));
vi.mock('D:/Python/suntrail_threejs/src/modules/buildings.ts', () => ({
    loadBuildingsForTile: vi.fn(),
}));
vi.mock('D:/Python/suntrail_threejs/src/modules/hydrology.ts', () => ({
    loadHydrologyForTile: vi.fn(),
}));

import { Tile } from 'D:/Python/suntrail_threejs/src/modules/terrain/Tile.ts';
import { loadTileData } from 'D:/Python/suntrail_threejs/src/modules/tileLoader.ts';
import {
    queueBuildMesh,
    removeFromLoadQueue,
} from 'D:/Python/suntrail_threejs/src/modules/terrain/tileQueue.ts';
import {
    addToCache,
    getFromCache,
    markCacheKeyActive,
    markCacheKeyInactive,
    restoreCachedPixelData,
} from 'D:/Python/suntrail_threejs/src/modules/tileCache.ts';

import * as THREE from 'three';
import { mergeWorkerResponses } from 'D:/Python/suntrail_threejs/src/modules/tileResponseMerge.ts';
import { createTerrainNormalTexture } from 'D:/Python/suntrail_threejs/src/modules/terrainNormalTexture.ts';
const rg = () => ({
    data: new Uint8Array([1, 2, 3, 4, 5, 6]).buffer,
    width: 3,
    height: 1,
});
const response = (data: any) => ({
    id: 1,
    cacheHits: 0,
    networkRequests: 0,
    ...data,
});
const bitmap = () => ({ width: 3, height: 1, close: vi.fn() }) as any;
const envelope = (data: any) => ({
    taskId: 7,
    promise: Promise.resolve(data),
    usedLocalReads: true,
    localSourcesAvailable: false,
});
describe('isolated real Tile normal response integration', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.mocked(getFromCache).mockReturnValue(null);
        mockState.IS_2D_MODE = false;
        mockState.RESOLUTION = 64;
    });
    it('constructs RG DataTexture without copying the transferred buffer', async () => {
        const normal = rg();
        vi.mocked(loadTileData).mockResolvedValueOnce(
            envelope(
                response({ normalPixels: normal, colorBitmap: bitmap() })
            ) as any
        );
        const tile = new Tile(0, 0, 14, 'rg-direct', true);
        await tile.load();
        expect(tile.status).toBe('loaded');
        const texture = tile.normalTex as THREE.DataTexture;
        expect(texture.isDataTexture).toBe(true);
        expect(texture.format).toBe(THREE.RGFormat);
        expect(texture.image.data.buffer).toBe(normal.data);
        expect([...texture.image.data]).toEqual([1, 2, 3, 4, 5, 6]);
        expect(texture.unpackAlignment).toBe(1);
        expect(texture.minFilter).toBe(THREE.LinearFilter);
        expect(texture.magFilter).toBe(THREE.LinearFilter);
        expect(addToCache).toHaveBeenCalledWith(
            expect.anything(),
            expect.anything(),
            null,
            expect.anything(),
            null,
            texture
        );
    });
    it('preserves the bitmap fallback', async () => {
        const image = bitmap();
        vi.mocked(loadTileData).mockResolvedValueOnce(
            envelope(
                response({ normalBitmap: image, colorBitmap: bitmap() })
            ) as any
        );
        const tile = new Tile(0, 0, 14, 'bitmap-direct', true);
        await tile.load();
        expect(tile.normalTex?.image).toBe(image);
        expect((tile.normalTex as any).isDataTexture).not.toBe(true);
        expect(image.close).not.toHaveBeenCalled();
    });
    it('keeps a coalesced response intact when one waiting tile is disposed', async () => {
        const normal = rg(),
            data = response({ normalPixels: normal, colorBitmap: bitmap() });
        let finish!: (d: any) => void;
        const promise = new Promise((resolve) => {
            finish = resolve;
        });
        vi.mocked(loadTileData).mockResolvedValue({
            taskId: 7,
            promise,
            usedLocalReads: true,
        } as any);
        const a = new Tile(0, 0, 14, 'cancel-rg-a', true),
            b = new Tile(0, 0, 14, 'cancel-rg-b', true);
        const pa = a.load(),
            pb = b.load();
        await Promise.resolve();
        a.dispose();
        finish(data);
        await Promise.all([pa, pb]);
        expect(a.status).toBe('disposed');
        expect(a.normalTex).toBeNull();
        expect(b.status).toBe('loaded');
        expect((b.normalTex as THREE.DataTexture).image.data.buffer).toBe(
            normal.data
        );
        expect(data.normalPixels).toBe(normal);
        expect(normal.data.byteLength).toBe(6);
        expect(new Uint8Array(normal.data)).toEqual(
            new Uint8Array([1, 2, 3, 4, 5, 6])
        );
    });
    it('merges missing color with RG normals without mixing representations', async () => {
        const normal = rg(),
            discarded = bitmap();
        vi.mocked(loadTileData)
            .mockResolvedValueOnce({
                ...envelope(response({ normalPixels: normal })),
                usedLocalReads: false,
                localSourcesAvailable: true,
            } as any)
            .mockResolvedValueOnce(
                envelope(
                    response({
                        normalBitmap: discarded,
                        colorBitmap: bitmap(),
                    })
                ) as any
            );
        const tile = new Tile(0, 0, 14, 'fallback-rg');
        await tile.load();
        expect(tile.status).toBe('loaded');
        expect((tile.normalTex as THREE.DataTexture).image.data.buffer).toBe(
            normal.data
        );
        expect(discarded.close).not.toHaveBeenCalled();
        expect(normal.data.byteLength).toBe(6);
    });
    it('rejects malformed RG payload before creating a texture', () => {
        expect(() =>
            createTerrainNormalTexture(
                response({
                    normalPixels: {
                        data: new ArrayBuffer(2),
                        width: 3,
                        height: 1,
                    },
                })
            )
        ).toThrow('Invalid compact normal payload');
    });
    it('allows two texture views to share one source buffer without detaching', () => {
        const normal = rg(),
            data = response({ normalPixels: normal });
        const a = createTerrainNormalTexture(data) as THREE.DataTexture,
            b = createTerrainNormalTexture(data) as THREE.DataTexture;
        a.dispose();
        expect(b.image.data.buffer).toBe(normal.data);
        expect(normal.data.byteLength).toBe(6);
        expect(data.normalPixels).toBe(normal);
    });
});
describe('atomic normal merge with shared responses', () => {
    it('prefers first RG over fallback bitmap without closing a potentially shared bitmap', () => {
        const normal = rg(),
            image = bitmap(),
            merged = mergeWorkerResponses(
                response({ normalPixels: normal }),
                response({ normalBitmap: image })
            )!;
        expect(merged.normalPixels).toBe(normal);
        expect(merged.normalBitmap).toBeNull();
        expect(image.close).not.toHaveBeenCalled();
    });
    it('prefers first bitmap over fallback RG without detaching its buffer', () => {
        const normal = rg(),
            image = bitmap(),
            merged = mergeWorkerResponses(
                response({ normalBitmap: image }),
                response({ normalPixels: normal })
            )!;
        expect(merged.normalBitmap).toBe(image);
        expect(merged.normalPixels).toBeUndefined();
        expect(normal.data.byteLength).toBe(6);
    });
    it('uses fallback RG when first has no normals', () => {
        const normal = rg(),
            merged = mergeWorkerResponses(
                response({}),
                response({ normalPixels: normal })
            )!;
        expect(merged.normalPixels).toBe(normal);
        expect(merged.normalBitmap).toBeNull();
    });
    it('prefers first RG and leaves fallback RG available to another consumer', () => {
        const a = rg(),
            b = rg(),
            fallback = response({ normalPixels: b }),
            merged = mergeWorkerResponses(
                response({ normalPixels: a }),
                fallback
            )!;
        expect(merged.normalPixels).toBe(a);
        expect(fallback.normalPixels).toBe(b);
        expect(b.data.byteLength).toBe(6);
    });
});
