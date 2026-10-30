import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { Box3, Vector3 } from 'three';
import {
    getTerrainAltitudeAt,
    getAnalysisTerrainHits,
    resetAnalysisCache,
    resetAnalysisTerrainCounter,
    runSolarProbe,
} from './analysis';
import { activeTiles } from './terrain';
import { state } from './state';
import {
    insertTile,
    removeTile,
    clearIndex,
    iterateIndexedTiles,
} from './tileSpatialIndex';
import { createTerrainEnvelopeSampler } from './terrain/terrainEnvelopeSampler';
import { isSolarTerrainEnvelopeEnabled } from './terrain/terrainEnvelopeSamplerConfig';
import { lngLatToWorld, worldToLngLat } from './geo';

function tile(x = 0, z = 0, size = 2000, key = 'tile', zoom = 14) {
    return {
        worldX: x,
        worldZ: z,
        tileSizeMeters: size,
        key,
        zoom,
        status: 'loaded',
        bounds: new Box3(
            new Vector3(x - size / 2, -1000, z - size / 2),
            new Vector3(x + size / 2, 9000, z + size / 2)
        ),
        elevScale: 1,
        elevOffset: { x: 0, y: 0 },
        pixelData: new Uint8ClampedArray([
            1, 134, 160, 255, 1, 154, 40, 255, 1, 173, 176, 255, 1, 193, 56,
            255,
        ]),
    };
}
function prepared(extra: ReturnType<typeof tile>[] = []) {
    return createTerrainEnvelopeSampler(
        (function* () {
            yield* activeTiles.values();
            yield* iterateIndexedTiles();
            yield* extra;
        })(),
        getTerrainAltitudeAt
    );
}

describe('solar envelope reference parity', () => {
    beforeEach(() => {
        activeTiles.clear();
        clearIndex();
        resetAnalysisCache();
        resetAnalysisTerrainCounter();
        state.RELIEF_EXAGGERATION = 1;
        state.originTile = { x: 4270, y: 2891, z: 13 };
        state.simDate = new Date('2026-10-01T10:00:00Z');
    });
    afterEach(() => {
        activeTiles.clear();
        clearIndex();
        resetAnalysisCache();
        vi.unstubAllEnvs();
    });
    it('matches full reference selection over overlaps, boundaries, misses and NaN', () => {
        const a = tile(),
            b = tile(700, 500, 1000, 'fine', 15),
            c = tile(40000, 0, 30000, 'large', 8);
        for (const t of [a, b, c]) {
            activeTiles.set(t.key, t as never);
            insertTile(t);
        }
        let seed = 12345;
        const points = Array.from({ length: 20000 }, () => {
            seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
            const x = (seed / 2 ** 32 - 0.4) * 100000;
            seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
            return [x, (seed / 2 ** 32 - 0.5) * 100000];
        });
        points.push(
            [0, 0],
            [1000, 1000],
            [-1000, -1000],
            [700, 500],
            [NaN, 0],
            [Infinity, 0]
        );
        resetAnalysisCache();
        const expected = points.map((p) => getTerrainAltitudeAt(p[0], p[1]));
        resetAnalysisCache();
        const sample = prepared();
        const actual = points.map((p) => sample(p[0], p[1]));
        for (let i = 0; i < points.length; i++)
            expect(Object.is(actual[i], expected[i])).toBe(true);
    });
    it('includes indexed-only/large references and ignores no incomplete active fallback', () => {
        const ghost = tile(40000, 0, 30000, 'ghost', 8);
        insertTile(ghost);
        expect([...iterateIndexedTiles()]).toContain(ghost);
        expect(prepared()(40000, 0)).toBe(getTerrainAltitudeAt(40000, 0));
        removeTile(ghost);
        resetAnalysisCache();
        const t = tile();
        activeTiles.set(t.key, t as never);
        expect(prepared()(0, 0)).toBe(getTerrainAltitudeAt(0, 0));
        clearIndex();
        expect([...iterateIndexedTiles()]).toHaveLength(0);
    });
    it('retains a cached inactive tile in the real solar probe', () => {
        const cached = tile(0, 0, 2000, 'cached');
        insertTile(cached);
        activeTiles.set('distant', tile(100000, 0, 2000, 'distant') as never);
        const run = (flag: string) => {
            vi.stubEnv('VITE_SOLAR_TERRAIN_ENVELOPE', flag);
            resetAnalysisCache();
            insertTile(cached);
            getTerrainAltitudeAt(0, 0);
            removeTile(cached);
            const value = runSolarProbe(0, 0, 100);
            return { value, hits: getAnalysisTerrainHits() };
        };
        const a = run('0'),
            m = run('1');
        expect(m).toEqual(a);
        expect(m.hits).toBeGreaterThan(0);
    });
    it('rebuilds after tile replacement, loaded state and origin/bounds changes', () => {
        const a = tile();
        activeTiles.set(a.key, a as never);
        insertTile(a);
        const compare = () => {
            vi.stubEnv('VITE_SOLAR_TERRAIN_ENVELOPE', '0');
            resetAnalysisCache();
            const value = runSolarProbe(0, 0, 100);
            const hits = getAnalysisTerrainHits();
            vi.stubEnv('VITE_SOLAR_TERRAIN_ENVELOPE', '1');
            resetAnalysisCache();
            expect(runSolarProbe(0, 0, 100)).toEqual(value);
            expect(getAnalysisTerrainHits()).toBe(hits);
        };
        compare();
        removeTile(a);
        activeTiles.clear();
        const b = tile(500, 100, 1000, 'replacement', 15);
        activeTiles.set(b.key, b as never);
        insertTile(b);
        compare();
        b.status = 'loading';
        compare();
        b.status = 'loaded';
        b.bounds.translate(new Vector3(7000, 0, 0));
        b.worldX += 7000;
        compare();
        state.RELIEF_EXAGGERATION = 2;
        compare();
    });
    it('preserves shadow re-entry across an unknown gap and a distant indexed tile', () => {
        const a = tile(),
            ghost = tile(12000, 0, 3000, 'ghost');
        ghost.pixelData.fill(255);
        activeTiles.set(a.key, a as never);
        insertTile(a);
        insertTile(ghost);
        vi.stubEnv('VITE_SOLAR_TERRAIN_ENVELOPE', '0');
        resetAnalysisCache();
        const expected = runSolarProbe(0, 0, 2500),
            hits = getAnalysisTerrainHits();
        vi.stubEnv('VITE_SOLAR_TERRAIN_ENVELOPE', '1');
        resetAnalysisCache();
        expect(runSolarProbe(0, 0, 2500)).toEqual(expected);
        expect(getAnalysisTerrainHits()).toBe(hits);
    });
    it('rebuilds the envelope for the same location after an origin change', () => {
        const gps = worldToLngLat(0, 0, state.originTile);
        const compare = (x: number, z: number) => {
            vi.stubEnv('VITE_SOLAR_TERRAIN_ENVELOPE', '0');
            resetAnalysisCache();
            const expected = runSolarProbe(x, z, 100);
            const hits = getAnalysisTerrainHits();
            vi.stubEnv('VITE_SOLAR_TERRAIN_ENVELOPE', '1');
            resetAnalysisCache();
            const actual = runSolarProbe(x, z, 100);
            expect(actual).toEqual(expected);
            expect(getAnalysisTerrainHits()).toBe(hits);
            expect(actual?.gps.lat).toBeCloseTo(gps.lat, 10);
            expect(actual?.gps.lon).toBeCloseTo(gps.lon, 10);
        };
        const original = tile();
        activeTiles.set(original.key, original as never);
        insertTile(original);
        compare(0, 0);

        activeTiles.clear();
        clearIndex();
        state.originTile = { x: 4271, y: 2892, z: 13 };
        const moved = lngLatToWorld(gps.lon, gps.lat, state.originTile);
        const replacement = tile(moved.x, moved.z, 2000, 'replacement');
        replacement.pixelData.fill(255);
        activeTiles.set(replacement.key, replacement as never);
        insertTile(replacement);
        compare(moved.x, moved.z);
    });
    it('preserves unknown terrain when elevation disappears and returns', () => {
        const current = tile();
        const pixels = current.pixelData;
        activeTiles.set(current.key, current as never);
        insertTile(current);
        const compare = () => {
            vi.stubEnv('VITE_SOLAR_TERRAIN_ENVELOPE', '0');
            resetAnalysisCache();
            const expected = runSolarProbe(0, 0, 100);
            vi.stubEnv('VITE_SOLAR_TERRAIN_ENVELOPE', '1');
            resetAnalysisCache();
            const actual = runSolarProbe(0, 0, 100);
            expect(actual).toEqual(expected);
            return actual;
        };
        expect(compare()?.terrainAvailable).toBe(true);
        (current as { pixelData: Uint8ClampedArray | null }).pixelData = null;
        expect(compare()?.terrainAvailable).toBe(false);
        current.pixelData = pixels;
        expect(compare()?.terrainAvailable).toBe(true);
    });
    it('defaults to A and ignores non-opt-in values', () => {
        for (const value of ['', '0', 'true', 'false']) {
            vi.stubEnv('VITE_SOLAR_TERRAIN_ENVELOPE', value);
            expect(isSolarTerrainEnvelopeEnabled()).toBe(false);
        }
        vi.stubEnv('VITE_SOLAR_TERRAIN_ENVELOPE', '1');
        expect(isSolarTerrainEnvelopeEnabled()).toBe(true);
    });
});
