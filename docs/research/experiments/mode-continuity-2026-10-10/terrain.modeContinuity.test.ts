import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { state } from './state';
import { Tile } from './terrain/Tile';
import {
    activeTiles,
    animateTiles,
    fadingOutTiles,
    rebuildActiveTiles,
    repositionAllTiles,
    resetTerrain,
    updateVisibleTiles,
} from './terrain';
import { queryTiles } from './tileSpatialIndex';
import { disposeAllCachedTiles, retainCachedTileData } from './tileCache';
import { materialPool } from './materialPool';
import { getTerrainAltitudeAt, resetAnalysisCache } from './analysis';

vi.mock('./terrain/tileQueue', async (original) => ({
    ...(await original<typeof import('./terrain/tileQueue')>()),
    processLoadQueue: vi.fn(),
}));

function show(tile: Tile) {
    tile.elevationTex = new THREE.Texture();
    tile.colorTex = new THREE.Texture();
    retainCachedTileData({
        elev: tile.elevationTex,
        color: tile.colorTex,
        overlay: null,
        normal: null,
    });
    tile.status = 'loaded';
    tile.buildMesh(32);
    if (tile.isFadingIn) tile.updateFade(1);
}

describe('isolated 2D to 3D visual continuity prototype', () => {
    beforeEach(() => {
        resetTerrain();
        disposeAllCachedTiles();
        materialPool.disposeAll();
        resetAnalysisCache();
        Object.assign(state, {
            scene: new THREE.Scene(),
            camera: new THREE.PerspectiveCamera(),
            controls: null,
            originTile: { x: 4270, y: 2895, z: 13 },
            ZOOM: 13,
            RANGE: 2,
            MAP_SOURCE: 'opentopomap',
            IS_2D_MODE: true,
            RESOLUTION: 32,
            SHOW_SIGNPOSTS: false,
            SHOW_VEGETATION: false,
            SHOW_BUILDINGS: false,
            SHOW_HYDROLOGY: false,
            SHOW_TRAILS: false,
            RELIEF_EXAGGERATION: 1,
            PERFORMANCE_PRESET: 'balanced',
        });
        state.camera!.position.set(0, 1000, 0);
    });
    afterEach(() => {
        resetTerrain();
        disposeAllCachedTiles();
        materialPool.disposeAll();
        vi.restoreAllMocks();
    });

    async function prepare() {
        await updateVisibleTiles();
        const old = activeTiles.get('opentopomap_4270_2895_13')!;
        show(old);
        // Warm the real sampler shortcut before the mode transition.
        expect(getTerrainAltitudeAt(old.worldX, old.worldZ)).toBeNull();
        const keys = [...activeTiles.keys()];
        state.IS_2D_MODE = false;
        rebuildActiveTiles();
        await updateVisibleTiles();
        return { old, replacement: activeTiles.get(old.key)!, keys };
    }

    it('keeps the exact existing mesh and textures for a twenty-second pending load', async () => {
        const { old } = await prepare();
        const mesh = old.mesh;
        const color = old.colorTex;
        for (let i = 0; i < 200; i++) expect(animateTiles(0.1)).toBe(false);
        expect(old.mesh).toBe(mesh);
        expect(old.colorTex).toBe(color);
        expect(mesh?.parent).toBe(state.scene);
        expect((mesh!.material as THREE.Material).opacity).toBe(1);
        expect(old.dataMode2D).toBe(true);
    });

    it('uses the same requested grid and a distinct real 3D data contract', async () => {
        const { old, replacement, keys } = await prepare();
        expect([...activeTiles.keys()]).toEqual(keys);
        expect(replacement).not.toBe(old);
        expect(replacement.dataMode2D).toBe(false);
        expect(replacement.cacheKey).not.toBe(old.cacheKey);
        expect(replacement.pixelData).toBeNull();
        expect(queryTiles(old.worldX, old.worldZ)).not.toContain(old);
        expect(queryTiles(old.worldX, old.worldZ)).toContain(replacement);
    });

    it('draws the backdrop before true terrain without writing depth or shadows', async () => {
        const { old } = await prepare();
        expect(old.mesh!.renderOrder).toBeLessThan(0);
        expect(old.mesh!.material).toMatchObject({
            transparent: false,
            depthWrite: false,
        });
        expect(old.mesh!.castShadow).toBe(false);
        expect(old.mesh!.receiveShadow).toBe(false);
    });

    it('keeps missing physical heights unknown and samples only the real replacement', async () => {
        const { old, replacement } = await prepare();
        expect(getTerrainAltitudeAt(old.worldX, old.worldZ)).toBeNull();
        show(replacement);
        // Terrain-RGB: -10000 + (1*65536 + 154*256 + 40)*0.1 = 500m.
        replacement.pixelData = new Uint8ClampedArray([1, 154, 40, 255]);
        expect(getTerrainAltitudeAt(old.worldX, old.worldZ)).toBeCloseTo(500);
        animateTiles(1);
        expect(getTerrainAltitudeAt(old.worldX, old.worldZ)).toBeCloseTo(500);
    });

    it('releases old imagery when the overlay/cache contract changes', async () => {
        const { old } = await prepare();
        state.SHOW_TRAILS = true;
        animateTiles(1);
        expect(old.mesh).toBeNull();
    });

    it('waits through the 3D fade, then disposes the backdrop exactly once', async () => {
        const { old, replacement } = await prepare();
        const dispose = vi.spyOn(old, 'dispose');
        show(replacement);
        replacement.isFadingIn = true;
        replacement.opacity = 0;
        animateTiles(0.01);
        expect(old.mesh?.parent).toBe(state.scene);
        animateTiles(1);
        expect(old.mesh).toBeNull();
        expect(replacement.mesh?.parent).toBe(state.scene);
        expect(dispose).toHaveBeenCalledOnce();
        animateTiles(1);
        expect(dispose).toHaveBeenCalledOnce();
    });

    it('keeps imagery while the loaded replacement is a solid-color placeholder', async () => {
        const { old, replacement } = await prepare();
        show(replacement);
        replacement.usesFallbackColor = true;
        animateTiles(1);
        expect(old.mesh?.parent).toBe(state.scene);
        replacement.usesFallbackColor = false;
        animateTiles(1);
        expect(old.mesh).toBeNull();
    });

    it('releases the backdrop if the replacement load definitively fails', async () => {
        const { old, replacement } = await prepare();
        replacement.status = 'failed';
        expect(animateTiles(1)).toBe(false);
        expect(old.mesh).toBeNull();
    });

    it('releases coverage after its key leaves the requested grid', async () => {
        const { old, replacement } = await prepare();
        activeTiles.delete(replacement.key);
        replacement.dispose();
        animateTiles(1);
        expect(old.mesh).toBeNull();
    });

    it('does not retain an unfinished tile or a solid-color 2D mesh', async () => {
        await updateVisibleTiles();
        const tiles = [...activeTiles.values()];
        show(tiles[0]);
        tiles[0].usesFallbackColor = true;
        tiles[1].status = 'loading';
        state.IS_2D_MODE = false;
        rebuildActiveTiles();
        expect(tiles.every((t) => t.status === 'disposed')).toBe(true);
        expect(fadingOutTiles.size).toBe(0);
    });

    it('cleans the backdrop immediately on a rapid 3D to 2D reversal', async () => {
        const { old } = await prepare();
        state.IS_2D_MODE = true;
        rebuildActiveTiles();
        expect(old.mesh).toBeNull();
        expect(fadingOutTiles.size).toBe(0);
    });

    it('keeps the current backdrop during a repeated 3D resolution rebuild', async () => {
        const { old } = await prepare();
        rebuildActiveTiles();
        expect(old.mesh?.parent).toBe(state.scene);
        expect(fadingOutTiles.size).toBe(1);
    });

    it('disposes the old generation on a LOD change', async () => {
        const { old } = await prepare();
        state.ZOOM = 14;
        await updateVisibleTiles();
        expect(old.mesh).toBeNull();
        expect(fadingOutTiles.has(old)).toBe(false);
    });

    it('disposes old-source images before requesting another source', async () => {
        const { old } = await prepare();
        state.MAP_SOURCE = 'satellite';
        await updateVisibleTiles();
        expect(old.mesh).toBeNull();
        expect(fadingOutTiles.size).toBe(0);
    });

    it('releases all texture owners on a pack/reset path', async () => {
        const { old } = await prepare();
        const material = old.mesh!.material as THREE.Material;
        const color = old.colorTex!;
        const release = vi.spyOn(color, 'dispose');
        resetTerrain();
        expect(release).toHaveBeenCalledOnce();
        expect(material.depthWrite).toBe(true);
        expect(activeTiles.size).toBe(0);
        expect(fadingOutTiles.size).toBe(0);
        expect(animateTiles(1)).toBe(false);
    });

    it('does not release a shared color texture until its real 3D owner goes away', async () => {
        const { old, replacement } = await prepare();
        const color = old.colorTex!;
        const release = vi.spyOn(color, 'dispose');
        replacement.colorTex = color;
        retainCachedTileData({
            elev: null,
            color,
            overlay: null,
            normal: null,
        });
        replacement.elevationTex = new THREE.Texture();
        replacement.status = 'loaded';
        replacement.buildMesh(32);
        animateTiles(1);
        expect(old.mesh).toBeNull();
        expect(release).not.toHaveBeenCalled();
        replacement.dispose();
        expect(release).toHaveBeenCalledOnce();
    });

    it('follows a shifted world origin without re-entering the spatial index', async () => {
        const { old } = await prepare();
        const x = old.mesh!.position.x;
        state.originTile.x++;
        repositionAllTiles();
        expect(old.mesh!.position.x).not.toBe(x);
        expect(old.mesh!.position.x).toBe(old.worldX);
        expect(queryTiles(old.worldX, old.worldZ)).not.toContain(old);
    });

    it('bounds retained meshes to one loaded grid through 100 mode reversals', async () => {
        for (let i = 0; i < 100; i++) {
            const { old } = await prepare();
            expect(fadingOutTiles.size).toBe(1);
            state.IS_2D_MODE = true;
            rebuildActiveTiles();
            resetTerrain();
            expect(old.mesh).toBeNull();
            expect(state.scene!.children.length).toBe(0);
            expect(fadingOutTiles.size).toBe(0);
        }
    });

    it('restores depth writes before a pooled material is reused', async () => {
        const { old } = await prepare();
        const material = old.mesh!.material;
        state.IS_2D_MODE = true;
        rebuildActiveTiles();
        const next = new Tile(old.tx, old.ty, old.zoom, old.key);
        activeTiles.set(next.key, next);
        show(next);
        expect(next.mesh!.material).toBe(material);
        expect(next.mesh!.material).toMatchObject({ depthWrite: true });
    });
});
