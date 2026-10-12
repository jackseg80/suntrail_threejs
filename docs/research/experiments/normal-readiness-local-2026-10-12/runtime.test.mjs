import test from 'node:test';
import assert from 'node:assert/strict';
import {
    readinessSnapshot,
    readinessWorkers,
    validateReadiness,
    instrumentedSnapshot,
} from './runtime.mjs';
import {
    residenceSnapshot,
    cacheManifest,
} from '../normal-residency-local-2026-10-12/residency.mjs';
function queue() {
    return {
        loadCount: 0,
        buildCount: 0,
        loading: 0,
        processingLoad: false,
        processingBuild: false,
    };
}
function workers() {
    return { tasks: 0, pending: 0, inFlight: 0, dispatched: 0, busyWorkers: 0 };
}
function input() {
    return {
        state: { IS_2D_MODE: false, isProcessingTiles: false },
        active: new Map([
            ['t', { key: 't', cacheKey: 't', status: 'loaded', zoom: 14 }],
        ]),
        fading: new Map(),
        queue,
        workers,
        prefetchCount: () => 0,
    };
}
test('readiness does not iterate active/cache owners, reports only bounded scalar work', () => {
    const i = input();
    i.active = {
        size: 45,
        values: () => {
            throw Error('Must not scan terrain');
        },
    };
    i.cache = () => {
        throw Error('Must not read cache');
    };
    const result = readinessSnapshot(i, () => 0);
    assert(result.ready);
    assert.equal(result.residenceAdmitted, false);
    assert.equal(result.activeCount, 45);
    assert(!('cache' in result));
    assert(!('active' in result));
    assert(!JSON.stringify(result).includes('cacheKey'));
});
for (const [name, patch] of [
    [
        'processing',
        (i) => {
            i.state.isProcessingTiles = true;
        },
    ],
    [
        'mesh build',
        (i) => {
            i.queue = () => ({ ...queue(), buildCount: 1 });
        },
    ],
    [
        'worker dispatch',
        (i) => {
            i.workers = () => ({ ...workers(), dispatched: 1 });
        },
    ],
    [
        'loading flag',
        (i) => {
            i.queue = () => ({ ...queue(), processingLoad: true });
        },
    ],
    [
        'inactive prefetch',
        (i) => {
            i.prefetchCount = () => 1;
        },
    ],
    [
        'fading',
        (i) => {
            i.fading = { size: 1 };
        },
    ],
    [
        'empty active',
        (i) => {
            i.active = new Map();
        },
    ],
])
    test(name + ' prevents readiness', () => {
        const i = input();
        patch(i);
        assert.equal(readinessSnapshot(i, () => 0).ready, false);
    });
test('absent work counter or out-of-bound collection rejects, rather than declaring quiet', () => {
    for (const patch of [
        (i) => {
            i.workers = () => ({ ...workers(), tasks: undefined });
        },
        (i) => {
            i.active = { size: 129 };
        },
        (i) => {
            i.prefetchCount = () => 257;
        },
    ]) {
        const i = input();
        patch(i);
        assert.throws(
            () => readinessSnapshot(i, () => 0),
            /READINESS_REJECTED/
        );
    }
});
test('readiness overhead above 5ms is preserved exactly and rejected', () => {
    let calls = 0;
    assert.throws(
        () => readinessSnapshot(input(), () => (calls++ ? 5.125 : 0)),
        (error) => {
            assert.equal(error.details.elapsedMs, 5.125);
            assert.equal(error.details.budgetMs, 5);
            assert.equal(error.details.code, 'READINESS_BUDGET');
            return true;
        }
    );
});
test('readiness clock/mode validation rejects NaN, negative cost, missing flags', () => {
    const good = readinessSnapshot(input(), () => 0);
    for (const bad of [
        { ...good, atMs: NaN },
        { ...good, observerMs: -1 },
        { ...good, processing: undefined },
        { ...good, mode2D: true },
    ])
        assert.throws(() => validateReadiness(bad, false));
});
test('worker counts are observed without dispatch, URL enumeration or state changes', () => {
    const w = {
        tasks: new Map([[1, {}]]),
        pendingQueue: [{}],
        inFlight: new Map([[1, {}]]),
        taskWorkerMap: new Map([[1, {}]]),
        workerLoadCounts: new Map([
            [{}, 1],
            [{}, 0],
        ]),
    };
    const before = structuredClone(w);
    assert.deepEqual(readinessWorkers(w), {
        tasks: 1,
        pending: 1,
        inFlight: 1,
        dispatched: 1,
        busyWorkers: 1,
    });
    assert.deepEqual(w, before);
    w.workerLoadCounts = new Map(Array.from({ length: 33 }, () => [{}, 0]));
    assert.throws(() => readinessWorkers(w), /bound exceeded/);
});
function fullInput() {
    const i = input(),
        tex = { image: { width: 2, height: 2 }, format: 1023, type: 1009 };
    const cache = new Map([
            [
                't',
                {
                    elev: tex,
                    color: tex,
                    overlay: null,
                    normal: tex,
                    pixelData: new Uint8Array(16),
                },
            ],
        ]),
        pinned = new Set(['t']);
    i.cache = () => cacheManifest(cache.entries(), pinned);
    i.queue = () => ({
        loadKeys: [],
        buildKeys: [],
        loading: 0,
        processingLoad: false,
        processingBuild: false,
    });
    i.prefetch = () => [];
    return i;
}
test('complete snapshot is identical to previous helper; no timing fields affect fingerprints', () => {
    const i = fullInput();
    assert.deepEqual(
        instrumentedSnapshot(i, () => 1),
        residenceSnapshot(i, () => 1)
    );
});
test('full snapshot budget error retains total and bounded scalar per-phase costs', () => {
    let value = 0;
    assert.throws(
        () => instrumentedSnapshot(fullInput(), () => value++),
        (error) => {
            assert.equal(error.details.code, 'RESIDENCE_BUDGET');
            assert.equal(error.details.elapsedMs, 7);
            assert.deepEqual(error.details.phases, {
                cache: 1,
                active: 1,
                fading: 1,
                queue: 1,
                workers: 1,
                prefetch: 1,
                metadata: 1,
            });
            assert.equal(Object.keys(error.details.phases).length, 7);
            return true;
        }
    );
});
test('reader failure identifies stage without inventing its unmeasured duration or retaining owners', () => {
    const i = fullInput();
    i.queue = () => {
        throw Error('queue private failure');
    };
    assert.throws(
        () => instrumentedSnapshot(i, () => 1),
        (error) => {
            assert.equal(error.details.phase, 'queue');
            assert.equal(error.details.failedPhaseDurationMeasured, false);
            assert(!JSON.stringify(error.details).includes('pixelData'));
            return true;
        }
    );
});
test('full observer still rejects nonmonotonic and nonfinite clocks', () => {
    for (const sequence of [[0, -1], [0, NaN], [NaN]]) {
        let idx = 0;
        assert.throws(
            () =>
                instrumentedSnapshot(
                    fullInput(),
                    () => sequence[Math.min(idx++, sequence.length - 1)]
                ),
            /RESIDENCE_READER/
        );
    }
});
