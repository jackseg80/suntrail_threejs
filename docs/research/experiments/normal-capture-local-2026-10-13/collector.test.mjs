import test from 'node:test';
import assert from 'node:assert/strict';
import { collectCapturedResidence } from './collector.mjs';
import { cacheManifest } from './capture.mjs';
function fixture(change = () => {}) {
    let time = 0,
        reads = 0,
        failure;
    const tex = { image: { width: 2, height: 2 }, format: 1023, type: 1009 };
    const workers = {
        tasks: 0,
        pending: 0,
        inFlight: 0,
        dispatched: 0,
        busyWorkers: 0,
    };
    const io = {
        mode2D: false,
        now: () => time,
        wait: async (n) => {
            time += n;
        },
        decodeNow: () => time,
        readReady: async () => ({
            schema: 1,
            atMs: time,
            observerMs: 1,
            mode2D: false,
            processing: false,
            activeCount: 1,
            fadingCount: 0,
            prefetchCount: 0,
            queue: {
                loadCount: 0,
                buildCount: 0,
                loading: 0,
                processingLoad: false,
                processingBuild: false,
            },
            workers,
        }),
        readRaw: async () => {
            const raw = {
                schema: 2,
                atMs: time,
                observerMs: 1,
                cache: cacheManifest(
                    [
                        [
                            'k',
                            {
                                elev: tex,
                                color: tex,
                                overlay: null,
                                normal: null,
                            },
                        ],
                    ],
                    new Set(['k'])
                ),
                active: [
                    { key: 'k', cacheKey: 'k', status: 'loaded', zoom: 14 },
                ],
                fading: [],
                prefetch: [],
                processing: false,
                queue: {
                    loadKeys: [],
                    buildKeys: [],
                    loading: 0,
                    processingLoad: false,
                    processingBuild: false,
                },
                workers: { ...workers },
                profile: {
                    mode2D: false,
                    preset: 'balanced',
                    source: 'offline',
                    resolution: 128,
                    range: 4,
                    relief: 1,
                    shadows: true,
                    zoom: 14,
                },
                origin: { x: 1, y: 1, z: 14 },
            };
            change(raw, ++reads, () => {
                time += 60000;
            });
            return raw;
        },
        onFailure: (f) => {
            failure = f;
        },
    };
    return {
        io,
        failure: () => failure,
        reads: () => reads,
        advance: (n) => {
            time += n;
        },
    };
}
test('three quiet reads and three complete captures retain original admission and evidence', async () => {
    const f = fixture(),
        r = await collectCapturedResidence(f.io);
    assert.equal(r.samples.length, 3);
    assert.equal(r.readyObservations, 5);
    assert.equal(r.fullObservations, 3);
    assert.equal(r.elapsedMs, 2200);
    assert.equal(r.captures.length, 3);
    assert(
        r.captures.every(
            (c) =>
                c.raw.schema === 2 &&
                c.decoded &&
                c.canonicalizationHostMs === 0
        )
    );
    assert.equal(r.performanceQualified, false);
    assert.equal(r.nativeControlCostQualified, false);
});
test('5ms raw rejection stops immediately and records failed raw evidence', async () => {
    const f = fixture((s) => {
        s.observerMs = 5.1;
    });
    await assert.rejects(collectCapturedResidence(f.io), /transport/);
    assert.equal(f.reads(), 1);
    assert.equal(f.failure().fullObservations, 0);
    assert.equal(f.failure().captures[0].raw.observerMs, 5.1);
    assert.equal(f.failure().captures[0].decoded, false);
});
test('host canonicalization is inside the shared 60s deadline', async () => {
    const f = fixture();
    let reads = 0;
    f.io.decodeNow = () => {
        if (++reads === 2) f.advance(60000);
        return f.io.now();
    };
    await assert.rejects(collectCapturedResidence(f.io), /60s/);
    assert.equal(f.reads(), 1);
    assert.equal(f.failure().captures[0].canonicalizationHostMs, 60000);
});
test('malformed transport stops without falling back to readiness counts', async () => {
    const f = fixture((s) => {
        delete s.cache.entries[0].normal;
    });
    await assert.rejects(collectCapturedResidence(f.io), /transport/);
    assert.equal(f.reads(), 1);
    assert.equal(f.failure().fullObservations, 0);
});
test('work reappearing after readiness resets complete samples and reacquires quiet span', async () => {
    const f = fixture((s, n) => {
        if (n === 1) s.queue.buildKeys = ['pending'];
    });
    const r = await collectCapturedResidence(f.io);
    assert.equal(r.captures.length, 4);
    assert.equal(r.samples.length, 3);
    assert(r.samples[0].atMs - r.captures[0].raw.atMs >= 1650);
    assert.equal(r.memoryComparisonAdmitted, false);
});
