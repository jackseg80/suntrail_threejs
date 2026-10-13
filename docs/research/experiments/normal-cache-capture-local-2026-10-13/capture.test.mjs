import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {
    cacheManifest as oldCache,
    residenceSnapshot as oldSnapshot,
    admitResidencePair,
} from '../normal-residency-local-2026-10-12/residency.mjs';
import { cacheManifest } from './capture.mjs';
import { instrumentedSnapshot } from '../normal-capture-local-2026-10-13/snapshot.mjs';
import {
    decodeCache,
    decodeSnapshot,
    decodeFingerprint,
} from '../normal-capture-local-2026-10-13/decode.mjs';
import {
    fingerprintResidence,
    admitContentPair,
} from '../normal-capture-local-2026-10-13/content.mjs';
import { corpus } from '../normal-manifest-local-2026-10-12/corpus.mjs';
function input(c, raw = true) {
    const keys = [...c.map.keys()];
    return {
        cache: () =>
            (raw ? cacheManifest : oldCache)(c.map.entries(), c.pinned),
        active: new Map(
            keys
                .slice(0, Math.min(45, keys.length))
                .map((k, i) => [
                    k,
                    { key: 't' + i, cacheKey: k, status: 'loaded', zoom: 14 },
                ])
        ),
        fading: new Map(),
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
        state: {
            IS_2D_MODE: true,
            isProcessingTiles: false,
            PERFORMANCE_PRESET: 'balanced',
            MAP_SOURCE: 'offline',
            RESOLUTION: 128,
            RANGE: 4,
            RELIEF_EXAGGERATION: 1,
            SHADOWS: true,
            ZOOM: 14,
            originTile: { x: 1, y: 2, z: 14 },
        },
    };
}
const snap = (c) => instrumentedSnapshot(input(c), () => 1);
const wire = (value) => JSON.parse(JSON.stringify(value));
test('500 populations: canonical cache equals reference including exact UTF16 order, aliases, LRU and pins', () => {
    for (let seed = 0; seed < 500; seed++) {
        const c = corpus(
            [0, 1, 45, 65, 105, 128, 160, 512][seed % 8],
            seed % 2 === 0,
            seed
        );
        assert.deepEqual(
            decodeCache(wire(cacheManifest(c.map.entries(), c.pinned))),
            oldCache(c.map.entries(), c.pinned)
        );
    }
    const c = corpus(1),
        data = c.map.values().next().value;
    const rows = ['\ud800', '\uffff', 'a', 'A', '😀', 'é'].map((k) => [
        k,
        data,
    ]);
    assert.deepEqual(
        decodeCache(wire(cacheManifest(rows, new Set()))),
        oldCache(rows, new Set())
    );
});
test('full snapshot round trip equals original; no host timing hidden in phone observer', () => {
    for (const size of [0, 1, 45, 65, 105, 160]) {
        const c = corpus(size);
        assert.deepEqual(
            decodeSnapshot(wire(snap(c))),
            oldSnapshot(input(c, false), () => 1)
        );
    }
});
test('slot precedence, duplicate entry keys and reused iterator pairs preserve canonical aliases', () => {
    const c = corpus(1),
        d = c.map.values().next().value;
    d.elev = d.color = d.overlay = d.normal = c.textures[0];
    const rows = [
        ['z', d],
        ['a', d],
        ['a', d],
    ];
    const pair = [];
    function* iterator() {
        for (const r of rows) {
            pair[0] = r[0];
            pair[1] = r[1];
            yield pair;
        }
    }
    assert.deepEqual(
        decodeCache(cacheManifest(iterator(), new Set())),
        oldCache(rows, new Set())
    );
    assert.equal(
        decodeCache(cacheManifest(rows, new Set())).entries[0].normal.alias,
        'a:elev'
    );
});
test('raw traversal is unsorted; decoding creates independent descriptors and leaves raw/cache/owners unchanged', () => {
    const c = corpus(65),
        before = [...c.map],
        raw = cacheManifest(c.map.entries(), c.pinned),
        saved = wire(raw);
    assert.deepEqual(
        raw.entries.map((r) => r.key),
        before.map((r) => r[0])
    );
    const canonical = decodeCache(raw);
    canonical.entries[0].elev.width = 999;
    assert.deepEqual(raw, saved);
    assert.deepEqual([...c.map], before);
    assert.deepEqual(decodeCache(raw), oldCache(c.map.entries(), c.pinned));
    assert.equal(JSON.stringify(raw).includes('image'), false);
});
test('cache, pins, tile bounds and missing texture dimensions fail closed', () => {
    const c = corpus(512),
        rows = [...c.map];
    assert.throws(
        () => cacheManifest([...rows, rows[0]], c.pinned),
        /cache bound/
    );
    assert.throws(
        () =>
            cacheManifest(
                [],
                new Set(Array.from({ length: 129 }, (_, i) => 'k' + i))
            ),
        /pin bound/
    );
    c.textures[0].image.width = 0;
    assert.throws(() => cacheManifest(c.map.entries(), c.pinned), /dimensions/);
    const i = input(corpus(1));
    i.active = new Map(
        Array.from({ length: 129 }, (_, n) => [
            n,
            { key: 't', cacheKey: 'k', status: 'loaded', zoom: 14 },
        ])
    );
    assert.throws(() => instrumentedSnapshot(i, () => 1), /tile bound/);
});
test('seven phase clock telemetry and 5ms budget remain enforced', () => {
    let tick = 0;
    assert.throws(
        () => instrumentedSnapshot(input(corpus(1)), () => tick++),
        (e) =>
            e.details.code === 'RESIDENCE_BUDGET' &&
            e.details.elapsedMs === 7 &&
            Object.keys(e.details.phases).length === 7
    );
    assert.throws(
        () => instrumentedSnapshot(input(corpus(1)), () => NaN),
        /initial clock/
    );
    tick = 10;
    assert.throws(
        () => instrumentedSnapshot(input(corpus(1)), () => tick--),
        /phase clock/
    );
});
test('transport rejects version, owners, invalid aliases, pin contradictions, omitted fields, bounds and clocks', () => {
    const original = snap(corpus(2));
    const changes = [
        (s) => (s.schema = 1),
        (s) => (s.observerMs = 5.01),
        (s) => (s.atMs = -1),
        (s) => (s.cache.extra = {}),
        (s) => delete s.cache.entries[0].pixelDataBytes,
        (s) => (s.cache.entries[0].pinned = false),
        (s) => (s.cache.entries[0].elev.id = 2048),
        (s) => (s.cache.entries[0].elev.image = {}),
        (s) => (s.cache.entries[0].elev.width = 0),
        (s) => (s.workers.tasks = -1),
        (s) => (s.queue.loadKeys = Array(257).fill('k')),
        (s) => (s.profile.relief = Infinity),
        (s) => (s.active[0].cacheKey = {}),
        (s) => (s.origin.owner = {}),
    ];
    for (const change of changes) {
        const s = structuredClone(original);
        change(s);
        assert.throws(() => decodeSnapshot(s), /transport/);
    }
});
test('changed metadata of a shared texture during capture is rejected on host', () => {
    const c = corpus(1),
        row = c.map.values().next().value,
        t = c.textures[0];
    row.elev = row.color = t;
    let reads = 0;
    Object.defineProperty(t, 'format', { get: () => ++reads });
    assert.throws(
        () => decodeCache(cacheManifest(c.map.entries(), c.pinned)),
        /transport/
    );
});
test('existing admission still rejects LRU, alias, queue, profile and worker mismatches', () => {
    const a = decodeSnapshot(snap(corpus(65)));
    const samples = (s) => [1, 501, 1001].map((atMs) => ({ ...s, atMs }));
    assert.equal(
        admitResidencePair(samples(a), samples(a)).residenceMatched,
        true
    );
    for (const change of [
        (s) => s.cache.lru.reverse(),
        (s) => (s.cache.entries[0].elev.alias = 'other'),
        (s) => (s.queue.buildKeys = ['q']),
        (s) => s.profile.zoom++,
        (s) => s.workers.pending++,
    ]) {
        const b = structuredClone(a);
        change(b);
        assert.equal(
            admitResidencePair(samples(a), samples(b)).residenceMatched,
            false
        );
    }
});
function contentFixture() {
    const c = corpus(1),
        data = c.map.values().next().value,
        t = c.textures[0];
    data.elev = data.color = t;
    data.overlay = data.normal = null;
    data.pixelData = new Uint8Array([1, 2, 3, 4]);
    return { c, data, t, s: () => snap(c) };
}
const digest = async (bytes) =>
    crypto.createHash('sha256').update(bytes).digest('hex');
async function content(f, options = {}) {
    return fingerprintResidence(() => f.c.map.entries(), f.s, {
        digest,
        reader: {
            read() {
                throw Error('Unexpected bitmap read');
            },
            close() {},
        },
        ...options,
    });
}
test('raw fingerprint round trip preserves content/layout/hash/alias gates', async () => {
    const a = contentFixture(),
        b = contentFixture(),
        ra = decodeFingerprint(wire(await content(a))),
        rb = decodeFingerprint(wire(await content(b)));
    const samples = (f) =>
        [1, 501, 1001].map((atMs) => ({ ...decodeSnapshot(f.s()), atMs }));
    assert.equal(ra.entries[0].elev.sha256, await digest(a.t.image.data));
    assert.deepEqual(ra.entries[0].elev, ra.entries[0].color);
    assert.equal(ra.hashedResources, 2);
    assert.equal(
        admitContentPair(ra, rb, samples(a), samples(b)).contentMatched,
        true
    );
    b.data.pixelData[0]++;
    const changed = decodeFingerprint(await content(b));
    assert.equal(
        admitContentPair(ra, changed, samples(a), samples(b)).contentMatched,
        false
    );
});
test('raw fingerprint rejects owner, CPU byte and normal metadata mutations; always closes its reader', async () => {
    for (const mutation of [
        (f) => (f.data.elev = { ...f.t }),
        (f) => f.data.pixelData[0]++,
        (f) => f.t.image.width++,
        (f) => f.data.normal.format++,
    ]) {
        const f = contentFixture();
        f.data.normal = { ...f.t };
        let closed = false;
        await assert.rejects(
            content(f, {
                digest: async (b) => {
                    const h = await digest(b);
                    mutation(f);
                    return h;
                },
                reader: {
                    read() {
                        throw Error('Unexpected read');
                    },
                    close() {
                        closed = true;
                    },
                },
            })
        );
        assert.equal(closed, true);
    }
});
