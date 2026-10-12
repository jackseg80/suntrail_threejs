import test from 'node:test';
import assert from 'node:assert/strict';
import { createNativeIO } from './native.mjs';
function ready(t) {
    return {
        schema: 1,
        atMs: t,
        observerMs: 1,
        mode2D: true,
        processing: t < 1100,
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
        workers: {
            tasks: 0,
            pending: 0,
            inFlight: 0,
            dispatched: 0,
            busyWorkers: 0,
        },
    };
}
function full(t) {
    return {
        schema: 1,
        atMs: t,
        observerMs: 1,
        profile: { mode2D: true },
        processing: false,
        origin: {},
        cache: { entries: [{ key: 'k' }], pinnedKeys: ['k'], lru: ['k'] },
        active: [{ key: 'k', cacheKey: 'k', status: 'loaded' }],
        fading: [],
        prefetch: [],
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
    };
}
async function setup({ costly = false } = {}) {
    let t = 0;
    const actions = [];
    globalThis.localStorage = { saved: 'value' };
    globalThis.window = {
        __residencyDiagnostic: {
            ready() {
                actions.push(['ready', t]);
                return ready(t);
            },
            snapshot() {
                actions.push(['full', t]);
                assert(
                    t >= 2200,
                    'No complete manifest during loading or before quiet sample span'
                );
                return { ...full(t), observerMs: costly ? 7 : 1 };
            },
            clock: { cancel: () => ({ cancelled: false }) },
        },
    };
    const page = {
        waitForFunction: async () => {},
        evaluate: async (fn, arg) => fn(arg),
    };
    const io = await createNativeIO({
        guard() {},
        connect: async () => ({ page }),
        close: async () => {},
        wait: async (ms) => {
            t += ms;
        },
        record: (name, value) => actions.push({ name, value }),
    });
    await io.captureSettings();
    return { io, actions };
}
test('actual native adapter uses lightweight bridge during loading and three full manifests afterwards', async () => {
    const { io, actions } = await setup();
    const result = await io.admit2D();
    assert.deepEqual(
        actions
            .filter((a) => Array.isArray(a) && a[0] === 'full')
            .map((a) => a[1]),
        [2200, 2750, 3300]
    );
    assert.equal(result.fullObservations, 3);
    assert.equal(result.fullResidenceRequired, true);
    assert.equal(result.memoryComparisonAdmitted, false);
    await io.close();
});
test('actual adapter stops at expensive complete manifest and records failure once', async () => {
    const { io, actions } = await setup({ costly: true });
    await assert.rejects(io.admit2D(), /5 ms/);
    assert.equal(
        actions.filter((a) => Array.isArray(a) && a[0] === 'full').length,
        1
    );
    const failures = actions.filter((a) =>
        a?.name?.endsWith('-settle-failure-2d')
    );
    assert.equal(failures.length, 1);
    assert(failures[0].value.reason.includes('5 ms'));
    await io.close();
});
