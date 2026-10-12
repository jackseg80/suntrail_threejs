import test from 'node:test';
import assert from 'node:assert/strict';
import { cacheManifest } from './manifest.mjs';
import {
    cacheManifest as previous,
    admitResidencePair,
} from '../normal-residency-local-2026-10-12/residency.mjs';
import { instrumentedSnapshot } from '../normal-readiness-local-2026-10-12/runtime.mjs';
import { corpus } from './corpus.mjs';
test('500 deterministic populations retain every byte of plain metadata, LRU and aliases', () => {
    for (let i = 0; i < 500; i++) {
        const c = corpus(
            [0, 1, 45, 65, 105, 128, 160, 512][i % 8],
            Boolean(i % 2),
            i + 1
        );
        const old = previous(c.map.entries(), c.pinned),
            next = cacheManifest(c.map.entries(), c.pinned);
        assert.deepEqual(next, old);
        assert.equal(JSON.stringify(next), JSON.stringify(old));
    }
});
test('aliases are assigned by sorted key then binding slot, independent of insertion/LRU', () => {
    const texture = {
        image: { width: 2, height: 2 },
        format: 1023,
        type: 1009,
    };
    const map = new Map([
        ['z', { elev: texture, color: texture }],
        ['a', { elev: null, color: texture, normal: texture }],
    ]);
    const next = cacheManifest(map.entries(), new Set(['z']));
    assert.deepEqual(next, previous(map.entries(), new Set(['z'])));
    assert.equal(next.entries[0].color.alias, 'a:color');
    assert.deepEqual(next.lru, ['z', 'a']);
});
test('Unicode/prototype-looking keys keep the original UTF16 comparison and stable equal-key order', () => {
    const tex = { image: { width: 1, height: 1 } },
        data = { elev: tex, color: tex };
    const keys = ['😀', 'é', '__proto__', '10/2', '10/10', '', 'é'];
    assert.deepEqual(
        cacheManifest(
            keys.map((k) => [k, data]),
            new Set()
        ),
        previous(
            keys.map((k) => [k, data]),
            new Set()
        )
    );
});
test('iterator may reuse its pair array; captured keys and owners still equal the old reader', () => {
    const data = { elev: null, color: null };
    function* entries() {
        const pair = ['', data];
        for (const key of ['z', 'a', 'b']) {
            pair[0] = key;
            yield pair;
        }
    }
    assert.deepEqual(
        cacheManifest(entries(), new Set()),
        previous(entries(), new Set())
    );
});
test('metadata getter read sequence is unchanged; descriptors of shared textures stay independent', () => {
    const log = [];
    const image = {
        get width() {
            log.push('width');
            return 2;
        },
        get height() {
            log.push('height');
            return 2;
        },
        get data() {
            log.push('data');
            return undefined;
        },
    };
    const t = {
        get image() {
            log.push('image');
            return image;
        },
        get format() {
            log.push('format');
            return 1023;
        },
        get type() {
            log.push('type');
            return 1009;
        },
        get isDataTexture() {
            log.push('dataTexture');
            return false;
        },
    };
    const entries = [['k', { elev: t, color: t, normal: t }]];
    const old = previous(entries, new Set());
    const before = log.slice();
    log.length = 0;
    const next = cacheManifest(entries, new Set());
    assert.deepEqual(log, before);
    assert.deepEqual(next, old);
    assert.notEqual(next.entries[0].elev, next.entries[0].color);
    next.entries[0].elev.width = 8;
    assert.equal(next.entries[0].color.width, 2);
});
test('cache and pin bounds reject at the same limits', () => {
    const c = corpus(512);
    assert.deepEqual(
        cacheManifest(c.map.entries(), c.pinned),
        previous(c.map.entries(), c.pinned)
    );
    c.map.set('extra', {});
    for (const fn of [cacheManifest, previous])
        assert.throws(() => fn(c.map.entries(), c.pinned), /cache bound/);
    const pins = new Set(Array.from({ length: 129 }, (_, i) => String(i)));
    for (const fn of [cacheManifest, previous])
        assert.throws(() => fn([], pins), /pin bound/);
});
test('invalid images and typed-data offsets retain prior errors and bytes', () => {
    for (const image of [
        {},
        { width: 0, height: 1 },
        { width: 2.1, height: 1 },
        { width: NaN, height: 1 },
    ]) {
        for (const fn of [cacheManifest, previous])
            assert.throws(
                () => fn([['k', { elev: { image } }]], new Set()),
                /dimensions/
            );
    }
    const data = new Uint8Array(new ArrayBuffer(40), 8, 16),
        t = {
            image: { width: 2, height: 2, data },
            isDataTexture: true,
            format: 1030,
            type: 1009,
        };
    const entries = [['k', { elev: t, color: t, pixelData: data }]];
    assert.deepEqual(
        cacheManifest(entries, new Set()),
        previous(entries, new Set())
    );
});
test('metadata and input owners remain unchanged across success and failure, and no owner is returned', () => {
    const c = corpus(105),
        before = structuredClone(c);
    const result = cacheManifest(c.map.entries(), c.pinned);
    assert.deepEqual(c, before);
    assert(!JSON.stringify(result).includes('image'));
    assert(!('owners' in result));
    assert(!('order' in result));
    assert(!('textures' in result));
    c.map.set('broken', { elev: { image: { width: 0, height: 2 } } });
    const broken = structuredClone(c);
    assert.throws(() => cacheManifest(c.map.entries(), c.pinned));
    assert.deepEqual(c, broken);
});
test('complete snapshot budget/phase telemetry remains unchanged when cache reader is replaced', () => {
    const c = corpus(65),
        first = c.map.keys().next().value;
    const input = {
        cache: () => cacheManifest(c.map.entries(), c.pinned),
        active: new Map([
            ['t', { key: 't', cacheKey: first, status: 'loaded', zoom: 14 }],
        ]),
        fading: new Map(),
        state: { IS_2D_MODE: true, isProcessingTiles: false, originTile: {} },
        queue: () => ({
            loadKeys: [],
            buildKeys: [],
            loading: 0,
            processingLoad: false,
            processingBuild: false,
        }),
        workers: () => ({
            tasks: 0,
            pending: 0,
            inFlight: 0,
            dispatched: 0,
            busyWorkers: 0,
        }),
        prefetch: () => [],
    };
    const next = instrumentedSnapshot(input, () => 1);
    input.cache = () => previous(c.map.entries(), c.pinned);
    assert.deepEqual(
        next,
        instrumentedSnapshot(input, () => 1)
    );
    const samples = [0, 550, 1100].map((atMs) => ({ ...next, atMs }));
    assert(admitResidencePair(samples, samples).residenceMatched);
    let clock = 0;
    input.cache = () => cacheManifest(c.map.entries(), c.pinned);
    assert.throws(
        () => instrumentedSnapshot(input, () => clock++),
        (e) =>
            e.details.code === 'RESIDENCE_BUDGET' &&
            e.details.elapsedMs === 7 &&
            e.details.budgetMs === 5
    );
});
