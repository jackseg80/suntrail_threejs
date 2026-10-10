import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { state } from './state';
import {
    activeTiles,
    animateTiles,
    fadingOutTiles,
    resetTerrain,
    updateVisibleTiles,
} from './terrain';
import type { Tile } from './terrain/Tile';

vi.mock('./terrain/tileQueue', async (original) => ({
    ...(await original<typeof import('./terrain/tileQueue')>()),
    processLoadQueue: vi.fn(),
}));

function show(tile: Tile) {
    tile.mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(),
        new THREE.MeshBasicMaterial()
    );
    tile.status = 'loaded';
    tile.opacity = 1;
    tile.isFadingIn = false;
    state.scene!.add(tile.mesh);
}

describe('2D zoom-in image continuity', () => {
    beforeEach(() => {
        resetTerrain();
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
            PERFORMANCE_PRESET: 'balanced',
        });
        state.camera!.position.set(0, 1000, 0);
    });
    afterEach(() => {
        resetTerrain();
        vi.restoreAllMocks();
    });

    async function zoomIn() {
        await updateVisibleTiles();
        const old = activeTiles.get('opentopomap_4270_2895_13')!;
        show(old);
        state.ZOOM = 14;
        await updateVisibleTiles();
        const children = [...activeTiles.values()].filter(
            (t) =>
                t.zoom === 14 &&
                Math.floor(t.tx / 2) === old.tx &&
                Math.floor(t.ty / 2) === old.ty
        );
        expect(children.length).toBeGreaterThan(0);
        return { old, children };
    }

    it('retains the already-loaded image while requested details take twenty seconds', async () => {
        const { old } = await zoomIn();
        for (let i = 0; i < 200; i++) animateTiles(0.1);
        expect(old.mesh?.parent).toBe(state.scene);
        expect((old.mesh!.material as THREE.Material).opacity).toBe(1);
    });

    it('does not render solely for an unresolved replacement', async () => {
        await zoomIn();
        expect(animateTiles(0.1)).toBe(false);
    });

    it('waits for every requested child, then releases the old image', async () => {
        const { old, children } = await zoomIn();
        children.slice(1).forEach(show);
        for (let i = 0; i < 50; i++) animateTiles(0.1);
        expect(old.mesh?.parent).toBe(state.scene);
        show(children[0]);
        children[0].isFadingIn = true;
        children[0].opacity = 0;
        animateTiles(0.01);
        expect((old.mesh!.material as THREE.Material).opacity).toBe(1);
        children[0].isFadingIn = false;
        for (let i = 0; i < 30; i++) animateTiles(0.1);
        expect(old.mesh).toBeNull();
        expect(fadingOutTiles.has(old)).toBe(false);
        expect(
            children.every((child) => child.mesh?.parent === state.scene)
        ).toBe(true);
    });

    it('does not replace a real map image with a solid-color placeholder', async () => {
        const { old, children } = await zoomIn();
        children.forEach(show);
        children[0].usesFallbackColor = true;
        for (let i = 0; i < 50; i++) animateTiles(0.1);
        expect(old.mesh?.parent).toBe(state.scene);
        children[0].usesFallbackColor = false;
        for (let i = 0; i < 30; i++) animateTiles(0.1);
        expect(old.mesh).toBeNull();
    });

    it('releases an image after its last requested child leaves the view', async () => {
        const { old, children } = await zoomIn();
        children.forEach((child) => activeTiles.delete(child.key));
        animateTiles(0.1);
        expect(old.mesh).toBeNull();
    });

    it('does not wait for children no longer requested', async () => {
        const { old, children } = await zoomIn();
        activeTiles.delete(children[0].key);
        children.slice(1).forEach(show);
        for (let i = 0; i < 30; i++) animateTiles(0.1);
        expect(old.mesh).toBeNull();
    });

    it('tracks newly requested children inside a retained image on a view update', async () => {
        const { old, children } = await zoomIn();
        // Simulate removal and re-admission of one child during a pan update.
        const missing = children[0];
        activeTiles.delete(missing.key);
        missing.dispose();
        children.slice(1).forEach(show);
        await updateVisibleTiles();
        expect(activeTiles.has(missing.key)).toBe(true);
        for (let i = 0; i < 50; i++) animateTiles(0.1);
        expect(old.mesh?.parent).toBe(state.scene);
        show(activeTiles.get(missing.key)!);
        for (let i = 0; i < 30; i++) animateTiles(0.1);
        expect(old.mesh).toBeNull();
    });

    it('disposes the preceding waiting generation on another zoom', async () => {
        const { old, children } = await zoomIn();
        show(children[0]);
        state.ZOOM = 15;
        await updateVisibleTiles();
        expect(old.mesh).toBeNull();
        expect(fadingOutTiles.has(old)).toBe(false);
        expect(fadingOutTiles.has(children[0])).toBe(true);
    });

    it('disposes all retained resources on reset', async () => {
        const { old } = await zoomIn();
        resetTerrain();
        expect(old.mesh).toBeNull();
        expect(fadingOutTiles.size).toBe(0);
        expect(activeTiles.size).toBe(0);
        expect(animateTiles(0.1)).toBe(false);
    });

    it('does not retain images belonging to another map source', async () => {
        const { old } = await zoomIn();
        state.MAP_SOURCE = 'satellite';
        await updateVisibleTiles();
        expect(old.mesh).toBeNull();
        expect(fadingOutTiles.has(old)).toBe(false);
    });

    it('returns to the original fade when switching to 3D', async () => {
        const { old } = await zoomIn();
        state.IS_2D_MODE = false;
        for (let i = 0; i < 30; i++) animateTiles(0.1);
        expect(old.mesh).toBeNull();
    });

    it('leaves 3D zoom-in retention unchanged', async () => {
        state.IS_2D_MODE = false;
        const { old } = await zoomIn();
        for (let i = 0; i < 30; i++) animateTiles(0.1);
        expect(old.mesh).toBeNull();
    });

    it('keeps the same requested tiles without preview loads', async () => {
        const { old, children } = await zoomIn();
        const requestedKeys = [...activeTiles.keys()];
        for (let i = 0; i < 200; i++) animateTiles(0.1);
        expect([...activeTiles.keys()]).toEqual(requestedKeys);
        expect(
            [...activeTiles.values()].every((tile) => tile.zoom === 14)
        ).toBe(true);
        expect(activeTiles.has(old.key)).toBe(false);
        expect(children.every((child) => child.mesh === null)).toBe(true);
    });
});
