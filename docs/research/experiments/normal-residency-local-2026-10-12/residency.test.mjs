import { describe, it, expect } from 'vitest';
import * as THREE from 'three';
import {
    cacheManifest,
    admitResidencePair,
    residenceSnapshot,
} from './residency.mjs';
function texture(rg = false) {
    return rg
        ? new THREE.DataTexture(new Uint8Array(8), 2, 2, THREE.RGFormat)
        : new THREE.Texture({ width: 2, height: 2 });
}
function manifest(rg = false) {
    return cacheManifest(
        new Map([
            [
                'visible',
                {
                    elev: texture(),
                    color: texture(),
                    overlay: null,
                    normal: texture(rg),
                    pixelData: new Uint8Array(16),
                },
            ],
            [
                'inactive',
                {
                    elev: texture(),
                    color: texture(),
                    normal: null,
                    pixelData: null,
                },
            ],
        ]).entries(),
        new Set(['visible'])
    );
}
function sample(rg = false) {
    return {
        schema: 1,
        atMs: 1,
        observerMs: 1,
        cache: manifest(rg),
        active: [
            { key: 'tile', cacheKey: 'visible', status: 'loaded', zoom: 14 },
        ],
        fading: [],
        queue: {
            loadKeys: [],
            buildKeys: [],
            loading: 0,
            processingLoad: false,
            processingBuild: false,
        },
        workers: {
            tasks: 0,
            pending: 0,
            inFlight: 0,
            dispatched: 0,
            busyWorkers: 0,
        },
        prefetch: [],
        processing: false,
        profile: { zoom: 14 },
        origin: { x: 1, y: 2, z: 14 },
    };
}
const samples = (s) =>
    [1, 501, 1001].map((atMs) => ({ ...structuredClone(s), atMs }));
describe('residence admission rejects misleading comparisons', () => {
    it('accepts stable structural residence with the experimental normal format difference, without admitting RAM', () => {
        const r = admitResidencePair(samples(sample()), samples(sample(true)));
        expect(r).toEqual({
            residenceMatched: true,
            reasons: [],
            contentMatched: false,
            memoryComparisonAdmitted: false,
            performanceAdmitted: false,
        });
    });
    for (const [label, change] of [
        ['inactive key', (s) => (s.cache.entries[0].key = 'other')],
        ['LRU order', (s) => s.cache.lru.reverse()],
        ['CPU heights', (s) => (s.cache.entries[0].pixelDataBytes = 16)],
        ['image size', (s) => (s.cache.entries[0].color.width = 4)],
        ['source', (s) => (s.profile.source = 'other')],
        ['normal presence', (s) => (s.cache.entries[1].normal = null)],
        [
            'texture alias',
            (s) => (s.cache.entries[1].color.alias = 'different'),
        ],
    ])
        it('rejects ' + label, () => {
            const s = sample(true);
            change(s);
            expect(
                admitResidencePair(samples(sample()), samples(s))
                    .residenceMatched
            ).toBe(false);
        });
    for (const [label, change] of [
        ['load queue', (s) => s.queue.loadKeys.push('x')],
        ['build queue', (s) => s.queue.buildKeys.push('x')],
        ['dispatched load', (s) => (s.queue.loading = 1)],
        ['worker pending', (s) => (s.workers.pending = 1)],
        ['worker task', (s) => (s.workers.tasks = 1)],
        ['worker dedupe', (s) => (s.workers.inFlight = 1)],
        ['worker dispatch', (s) => (s.workers.dispatched = 1)],
        ['worker load', (s) => (s.workers.busyWorkers = 1)],
        ['prefetch callback', (s) => s.prefetch.push('x')],
        ['global processing', (s) => (s.processing = true)],
        ['fading', (s) => s.fading.push(s.active[0])],
        ['not loaded', (s) => (s.active[0].status = 'loading')],
    ])
        it('rejects pending ' + label, () => {
            const s = sample();
            change(s);
            expect(
                admitResidencePair(samples(s), samples(sample())).reasons
            ).toContain('reference:work-pending');
        });
    it('rejects drift during settling', () => {
        const a = samples(sample());
        a[1].cache.lru.reverse();
        expect(admitResidencePair(a, samples(sample())).reasons).toContain(
            'reference:residency-changed'
        );
    });
    it('rejects missing private queue observation', () => {
        const a = samples(sample());
        delete a[0].workers;
        expect(admitResidencePair(a, samples(sample())).residenceMatched).toBe(
            false
        );
    });
    it('rejects clock reversal, too short settling and excessive observer cost', () => {
        for (const mutate of [
            (a) => (a[1].atMs = 0),
            (a) => (a[2].atMs = 999),
            (a) => (a[1].observerMs = 5.01),
        ]) {
            const a = samples(sample());
            mutate(a);
            expect(
                admitResidencePair(a, samples(sample())).residenceMatched
            ).toBe(false);
        }
    });
    it('rejects orphan pins', () => {
        const a = samples(sample());
        a.forEach((s) => s.cache.pinnedKeys.push('lost'));
        expect(admitResidencePair(a, samples(sample())).reasons).toContain(
            'reference:cache-pins'
        );
    });
    it('rejects oversized cache without truncation', () =>
        expect(() =>
            cacheManifest(
                Array.from({ length: 513 }, (_, i) => ['k' + i, {}]),
                new Set()
            )
        ).toThrow('bound'));
    it('returns primitive copies without retaining texture or byte owners', () => {
        const t = texture(),
            data = {
                elev: t,
                color: t,
                normal: null,
                pixelData: new Uint8Array(16),
            };
        const out = cacheManifest([['key', data]], new Set());
        t.image.width = 4;
        data.pixelData.fill(2);
        expect(out.entries[0].elev.width).toBe(2);
        expect(out.entries[0].elev.alias).toBe(out.entries[0].color.alias);
        expect(JSON.stringify(out)).not.toContain('uuid');
    });
    it('enforces the elapsed observer budget', () => {
        const s = sample(),
            input = {
                cache: () => s.cache,
                active: new Map(),
                fading: new Set(),
                queue: () => s.queue,
                workers: () => s.workers,
                prefetch: () => [],
                state: { originTile: {} },
            };
        let n = 0;
        expect(() => residenceSnapshot(input, () => n++ * 6)).toThrow('budget');
    });
});
