import test from 'node:test';
import assert from 'node:assert/strict';
import { collectQuiescentResidence } from './collector.mjs';
function ready(t) {
    return {
        schema: 1,
        atMs: t,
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
        profile: { mode2D: false },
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
function fixture(options = {}) {
    let t = 0,
        readies = 0,
        fulls = 0,
        failure;
    const actions = [];
    return {
        actions,
        getFailure: () => failure,
        io: {
            now: () => t,
            wait: async (ms) => {
                t += ms;
            },
            mode2D: false,
            readReady: async () => {
                actions.push(['ready', t]);
                return (options.ready ?? ready)(t, ++readies);
            },
            readFull: async () => {
                actions.push(['full', t]);
                t += options.fullDelay ?? 0;
                return (options.full ?? full)(t, ++fulls);
            },
            onFailure: (x) => {
                failure = x;
            },
        },
    };
}
test('pending loading reads only lightweight counts, then requires three complete snapshots', async () => {
    const f = fixture({
        ready: (t) => ({ ...ready(t), processing: t < 1100 }),
    });
    const result = await collectQuiescentResidence(f.io);
    assert.deepEqual(
        f.actions.filter((x) => x[0] === 'full').map((x) => x[1]),
        [2200, 2750, 3300]
    );
    assert.equal(result.samples.length, 3);
    assert.equal(result.fullResidenceRequired, true);
    assert.equal(result.memoryComparisonAdmitted, false);
    assert.equal(result.performanceQualified, false);
});
test('lightweight ready flag cannot bypass private work or complete snapshot admission', async () => {
    const f = fixture({
        ready: (t) => ({
            ...ready(t),
            ready: true,
            queue: { ...ready(t).queue, buildCount: 1 },
        }),
    });
    await assert.rejects(collectQuiescentResidence(f.io), /60s/);
    assert.equal(f.actions.filter((x) => x[0] === 'full').length, 0);
});
test('race: work resumes after quiet counts; previous full samples are invalidated', async () => {
    const f = fixture({
        full: (t, n) => ({ ...full(t), processing: n === 1 }),
    });
    const result = await collectQuiescentResidence(f.io);
    assert.equal(result.fullObservations, 4);
    assert.equal(result.samples.length, 3);
    assert(result.samples.every((s) => s.processing === false));
});
test('costly complete snapshot throws immediately and is not retried into success', async () => {
    const f = fixture({ full: (t) => ({ ...full(t), observerMs: 5.001 }) });
    await assert.rejects(collectQuiescentResidence(f.io), /5 ms/);
    assert.equal(f.actions.filter((x) => x[0] === 'full').length, 1);
    assert(f.getFailure().reason.includes('5 ms'));
});
test('readiness over budget or absent counter stops before any complete snapshot', async () => {
    for (const change of [
        (s) => ({ ...s, observerMs: 6 }),
        (s) => ({ ...s, workers: { ...s.workers, pending: undefined } }),
    ]) {
        const f = fixture({ ready: (t) => change(ready(t)) });
        await assert.rejects(collectQuiescentResidence(f.io));
        assert.equal(f.actions.filter((x) => x[0] === 'full').length, 0);
    }
});
test('readiness and full admission share one deadline, including reader time', async () => {
    const f = fixture({
        ready: (t) => ({ ...ready(t), processing: t < 58000 }),
        fullDelay: 2000,
    });
    await assert.rejects(collectQuiescentResidence(f.io), /One 60s/);
    assert(f.getFailure().elapsedMs >= 60000);
    assert.equal(f.actions.filter((x) => x[0] === 'full').length, 1);
});
test('never quiet cache keeps only bounded last samples and records deadline failure', async () => {
    const f = fixture({ ready: (t) => ({ ...ready(t), processing: true }) });
    await assert.rejects(collectQuiescentResidence(f.io), /60s/);
    assert(f.getFailure().readySamples.length <= 3);
    assert(f.getFailure().samples.length <= 3);
    assert(f.actions.length <= 110);
});
test('regressing readiness clock is rejected before full snapshot admission', async () => {
    const f = fixture({ ready: (t, n) => ready(n === 3 ? 1 : t) });
    await assert.rejects(
        collectQuiescentResidence(f.io),
        /clock did not advance/
    );
});
test('failure of evidence recorder keeps both original error and recorder failure', async () => {
    const f = fixture({
        full: () => {
            throw Error('snapshot detail 7ms');
        },
    });
    f.io.onFailure = () => {
        throw Error('disk evidence failure');
    };
    await assert.rejects(
        collectQuiescentResidence(f.io),
        (e) => e instanceof AggregateError && e.errors.length === 2
    );
});
