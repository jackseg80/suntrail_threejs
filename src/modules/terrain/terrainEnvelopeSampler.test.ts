import { describe, it, expect, vi } from 'vitest';
import { Box3, Vector3 } from 'three';
import { createTerrainEnvelopeSampler } from './terrainEnvelopeSampler';

const box = (x = 0, z = 0, half = 50) =>
    new Box3(
        new Vector3(x - half, -1000, z - half),
        new Vector3(x + half, 9000, z + half)
    );
const tile = (bounds: unknown = box(), status = 'loaded') => ({
    bounds,
    status,
});

describe('synchronous terrain envelope', () => {
    it('rejects only exterior points and includes all borders', () => {
        const fallback = vi.fn(() => 0);
        const sample = createTerrainEnvelopeSampler([tile()], fallback);
        for (const p of [
            [-50, -50],
            [50, 50],
            [0, 0],
            [-50, 50],
        ]) {
            expect(sample(p[0], p[1])).toBe(0);
        }
        expect(sample(50.000001, 0)).toBeNull();
        expect(sample(0, -50.000001)).toBeNull();
        expect(fallback).toHaveBeenCalledTimes(4);
    });
    it('leaves holes and missing rasters to the selector, not sea level', () => {
        const fallback = vi.fn(() => null);
        const sample = createTerrainEnvelopeSampler(
            [tile(box(-100)), tile(box(100))],
            fallback
        );
        expect(sample(0, 0)).toBeNull();
        expect(fallback).toHaveBeenCalledWith(0, 0);
    });
    it('ignores unloaded/absent bounds and handles an empty population', () => {
        const fallback = vi.fn(() => null);
        const sample = createTerrainEnvelopeSampler(
            [null, { status: 'loaded' }, tile(box(), 'loading')],
            fallback
        );
        expect(sample(0, 0)).toBeNull();
        expect(fallback).not.toHaveBeenCalled();
    });
    it('delegates all nonfinite inputs', () => {
        const fallback = vi.fn(() => NaN);
        const sample = createTerrainEnvelopeSampler([tile()], fallback);
        for (const v of [NaN, Infinity, -Infinity]) {
            expect(sample(v, 0)).toBeNaN();
            expect(sample(0, v)).toBeNaN();
        }
        expect(fallback).toHaveBeenCalledTimes(6);
    });
    it.each(['opaque', 'override', 'subclass', 'unbounded', 'empty'])(
        'falls back for %s bounds',
        (kind) => {
            let bounds: unknown = box();
            if (kind === 'opaque') bounds = { containsPoint: () => true };
            if (kind === 'override')
                (bounds as Box3).containsPoint = () => true;
            if (kind === 'subclass') bounds = new (class extends Box3 {})();
            if (kind === 'unbounded') (bounds as Box3).max.x = Infinity;
            if (kind === 'empty') bounds = new Box3();
            const fallback = vi.fn(() => 17);
            const sample = createTerrainEnvelopeSampler(
                [tile(bounds)],
                fallback
            );
            expect(sample(1e6, 1e6)).toBe(17);
            expect(fallback).toHaveBeenCalledTimes(1);
        }
    );
    it('rebuilds numeric bounds for the next synchronous invocation', () => {
        const t = tile();
        const fallback = vi.fn(() => 10);
        expect(createTerrainEnvelopeSampler([t], fallback)(1000, 0)).toBeNull();
        (t.bounds as Box3).translate(new Vector3(1000, 0, 0));
        expect(createTerrainEnvelopeSampler([t], fallback)(1000, 0)).toBe(10);
        t.status = 'disposed';
        expect(createTerrainEnvelopeSampler([t], fallback)(1000, 0)).toBeNull();
    });
});
