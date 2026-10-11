import test from 'node:test';
import { installEarlyGate as compactBaseline } from '../loading-phase-summary-android-prepared-2026-10-11/early-gate.mjs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { installEarlyGate } from './early-gate.mjs';
import { installEarlyGate as priorGate } from '../loading-early-mode-continuity-local-2026-10-10/early-gate.mjs';
import {
    sameEntry,
    validCampaign,
    order,
} from '../loading-phase-summary-android-prepared-2026-10-11/pairing.mjs';
import { runNative } from '../loading-phase-summary-android-prepared-2026-10-11/native-run.mjs';
import { summarizeTilePhases } from './phase-summary.mjs';
import { startLoadingObservation } from '../loading-3d-current-attribution-local-2026-10-10/observer.mjs';
import { installCommandMarker } from '../loading-pilot-prepared-local-2026-10-09/page-pilot.mjs';
function fixture() {
    let now = 0,
        frame,
        timerCallback;
    const listeners = new Map();
    const vector = { toArray: () => [0, 0, 0] },
        matrix = { toArray: () => Array(16).fill(0) };
    const s = {
        IS_2D_MODE: true,
        PERFORMANCE_PRESET: 'balanced',
        RESOLUTION: 64,
        RANGE: 5,
        ZOOM: 14,
        MAP_SOURCE: 'swisstopo',
        RELIEF_EXAGGERATION: 2,
        isProcessingTiles: true,
        camera: {
            position: vector,
            projectionMatrix: matrix,
            matrixWorldInverse: matrix,
        },
        controls: { target: vector },
        renderer: { getPixelRatio: () => 1.2, info: { render: { frame: 1 } } },
    };
    const a = {
        key: 'a',
        diagnosticTraceId: 1,
        dataMode2D: true,
        status: 'loaded',
        mesh: { material: { opacity: 1 } },
        usesFallbackColor: false,
    };
    const b = { key: 'b', diagnosticTraceId: 2, status: 'loading' },
        c = { key: 'c', diagnosticTraceId: 3, status: 'idle' };
    const traces = [
        {
            id: 1,
            mode: '2d',
            cacheOnly: false,
            events: [{ phase: 'load-started' }, { phase: 'mesh-added' }],
        },
        {
            id: 2,
            mode: '2d',
            cacheOnly: false,
            events: [{ phase: 'load-started' }],
        },
        { id: 3, mode: '2d', cacheOnly: false, events: [{ phase: 'queued' }] },
    ];
    for (const [i, t] of traces.entries()) t.key = ['a', 'b', 'c'][i];
    const api = {
        phaseSummary: (ids) =>
            summarizeTilePhases(
                new Map(traces.map((t) => [t.id, t])),
                ids,
                true
            ),
        state: s,
        activeTiles: new Map([
            ['a', a],
            ['b', b],
            ['c', c],
        ]),
        loadQueue: new Set([c]),
        fadingOutTiles: new Set(),
        snapshot: () => ({ enabled: true, traces }),
    };
    let clicks = 0;
    const button = {
        disabled: false,
        getClientRects: () => [{}],
        getBoundingClientRect: () => ({ x: 0, y: 0, width: 10, height: 10 }),
        contains: (hit) => hit === button,
        click() {
            clicks++;
            listeners.get('click')?.({ target: { closest: () => button } });
            s.IS_2D_MODE = false;
        },
    };
    class PO {
        static supportedEntryTypes = ['longtask'];
        observe() {}
        disconnect() {}
    }
    const context = vm.createContext({
        window: {
            suntrailTileDiagnostics: {
                phaseSummary: (ids) => api.phaseSummary(ids),
            },
            __zoomDiagnostic: api,
            Capacitor: { isNativePlatform: () => true },
            suntrailReady: true,
        },
        document: {
            hidden: false,
            querySelector: () => button,
            elementFromPoint: () => button,
            addEventListener: (k, fn) => listeners.set(k, fn),
            removeEventListener: (k) => listeners.delete(k),
        },
        performance: { now: () => now, timeOrigin: 1 },
        PerformanceObserver: PO,
        requestAnimationFrame: (fn) => {
            frame = fn;
            return 1;
        },
        cancelAnimationFrame: () => {
            frame = undefined;
        },
        setTimeout: (fn) => {
            timerCallback = fn;
            return 2;
        },
        clearTimeout: () => {
            timerCallback = undefined;
        },
    });
    const options = {
        observerSource: startLoadingObservation.toString(),
        markerSource: installCommandMarker.toString(),
    };
    return {
        context,
        s,
        api,
        a,
        b,
        c,
        traces,
        button,
        options,
        install(extra = {}) {
            return this.installWith(installEarlyGate, extra);
        },
        installWith(gate, extra = {}) {
            context.options = { ...options, ...extra };
            return vm.runInContext(
                '(' + gate.toString() + ')(options)',
                context
            );
        },
        step(ms = 16) {
            now += ms;
            const fn = frame;
            frame = undefined;
            fn?.();
        },
        get clicks() {
            return clicks;
        },
        get scheduled() {
            return !!frame;
        },
        get timerScheduled() {
            return typeof timerCallback === 'function';
        },
        get result() {
            return context.window.__earlyModeTrial.result;
        },
        remove() {
            context.window.__earlyModeTrial.remove();
        },
    };
}
test('bounded A/B campaign and distinct authorization', () => {
    assert.deepEqual(order, ['reference', 'candidate']);
    assert(
        validCampaign(
            'native-v1-phase-summary',
            '--authorized-phase-summary-comparison'
        )
    );
    assert(
        !validCampaign(
            '../native-v1-phase-summary',
            '--authorized-phase-summary-comparison'
        )
    );
    assert(
        !validCampaign(
            'native-v1-phase-summary',
            '--authorized-mode-continuity-comparison'
        )
    );
});
test('unauthorized entry never reaches preparation or ADB', async () =>
    assert.rejects(
        runNative('native-v1-phase-summary', 'go'),
        /authorization/
    ));
test('exact phase sets and finite pose are required for pairing', () => {
    const a = {
            profile: { dpr: 1.2 },
            phases: { opaque: ['a'], preparing: ['b'] },
            activeKeys: ['a', 'b'],
            camera: [0, 0, 0],
            target: [0, 0, 0],
        },
        b = structuredClone(a);
    assert(sameEntry(a, b));
    b.phases.preparing = ['c'];
    assert(!sameEntry(a, b));
    b.phases.preparing = ['b'];
    b.camera[0] = NaN;
    assert(!sameEntry(a, b));
});
test('one normal button handler begins while preparation remains open', () => {
    const f = fixture();
    f.install();
    f.step();
    assert.equal(f.clicks, 1);
    assert.equal(f.result.status, 'triggered');
    assert.equal(f.result.before.phases.opaque.length, 1);
    assert.equal(f.result.before.phases.preparing.length, 1);
    f.step();
    assert.equal(f.clicks, 1);
    f.remove();
    assert(
        !f.context.window.__loadingCommand &&
            !f.context.window.__loadingCurrentObservation &&
            !f.context.window.__earlyModeTrial
    );
});
test('bridge missing, empty startup grid and UI not ready wait without finishing loads', () => {
    for (const alter of [
        (f) => delete f.context.window.__zoomDiagnostic,
        (f) => f.api.activeTiles.clear(),
        (f) => (f.context.window.suntrailReady = false),
    ]) {
        const f = fixture();
        alter(f);
        f.install();
        f.step();
        assert.equal(f.result.status, 'waiting');
        assert.equal(f.clicks, 0);
        assert(f.scheduled);
        assert.equal(f.result.checks, 1);
        f.remove();
    }
});
test('settled 2D misses the opportunity instead of silently becoming another warm test', () => {
    const f = fixture();
    f.api.activeTiles = new Map([['a', f.a]]);
    f.api.loadQueue.clear();
    f.s.isProcessingTiles = false;
    f.install();
    f.step();
    assert.equal(f.result.status, 'opportunity-missed');
    assert.equal(f.clicks, 0);
    f.remove();
});
test('fading and placeholder images never count as opaque admission', () => {
    const f = fixture();
    f.a.mesh.material.opacity = 0.5;
    f.install();
    f.step();
    assert.equal(f.result.status, 'waiting');
    assert.equal(f.clicks, 0);
    f.remove();
    const g = fixture();
    g.b.usesFallbackColor = true;
    g.install();
    g.step();
    assert.equal(g.result.status, 'guard-failed');
    assert.equal(g.clicks, 0);
    g.remove();
});
test('worker dispatch is not confused with outstanding resource preparation', () => {
    const f = fixture();
    f.traces[1].events.push({ phase: 'worker-dispatched' });
    f.install();
    f.step();
    assert.equal(f.result.status, 'waiting');
    assert.equal(f.clicks, 0);
    f.remove();
});
test('unmatched candidate is never clicked or delayed artificially', () => {
    const f = fixture();
    f.install();
    f.step();
    const expected = structuredClone(f.result.before);
    f.remove();
    const g = fixture();
    expected.phases.preparing = ['x'];
    g.install({ expected });
    g.step();
    assert.equal(g.result.status, 'waiting');
    assert.equal(g.clicks, 0);
    assert.equal(g.b.status, 'loading');
    g.step(20000);
    assert.equal(g.result.status, 'opportunity-missed');
    g.remove();
});
test('hidden, non-native, wrong profile and failed tiles abort before click', () => {
    for (const alter of [
        (f) => (f.context.document.hidden = true),
        (f) => (f.context.window.Capacitor.isNativePlatform = () => false),
        (f) => (f.s.RESOLUTION = 32),
        (f) => f.traces[1].events.push({ phase: 'failed' }),
    ]) {
        const f = fixture();
        alter(f);
        f.install();
        f.step();
        assert.equal(f.result.status, 'guard-failed');
        assert.equal(f.clicks, 0);
        f.remove();
    }
});
test('existing observer is preserved when injection fails after acquiring marker', () => {
    const f = fixture(),
        foreign = { foreign: true };
    f.context.window.__loadingCurrentObservation = foreign;
    f.install();
    f.step();
    assert.equal(f.result.status, 'guard-failed');
    f.remove();
    assert.equal(f.context.window.__loadingCurrentObservation, foreign);
    assert(!f.context.window.__loadingCommand);
});
test('changed observer ownership preserves replacement and still removes owned marker/gate', () => {
    const f = fixture();
    f.install();
    f.step();
    const foreign = { foreign: true };
    f.context.window.__loadingCurrentObservation = foreign;
    assert.throws(() => f.remove(), /ownership changed/);
    assert.equal(f.context.window.__loadingCurrentObservation, foreign);
    assert(
        !f.context.window.__earlyModeTrial && !f.context.window.__loadingCommand
    );
});
test('duplicate gate and altered limits are refused', () => {
    const f = fixture();
    f.install();
    assert.throws(() => f.install(), /already present/);
    f.remove();
    assert.throws(() => f.install({ maxCostMs: 10 }), /bounded/);
});
test('expensive checks stop before click even on a non-ready early return', () => {
    const f = fixture();
    f.button.getClientRects = () => {
        f.context.performance.now = () => 30;
        return [];
    };
    f.install();
    f.step();
    assert.equal(f.result.status, 'guard-failed');
    assert.equal(f.result.error, 'Gate cost exceeded');
    assert.equal(f.clicks, 0);
    assert(!f.scheduled);
    f.remove();
});
test('covered button waits and never clicks through onboarding', () => {
    const f = fixture();
    f.context.document.elementFromPoint = () => ({});
    f.install();
    f.step();
    assert.equal(f.result.status, 'waiting');
    assert.equal(f.clicks, 0);
    f.remove();
});
test('invalid first-reference pose aborts before arming a comparison', () => {
    const f = fixture();
    f.s.camera.position.toArray = () => [NaN, 0, 0];
    f.install();
    f.step();
    assert.equal(f.result.status, 'guard-failed');
    assert.equal(f.clicks, 0);
    f.remove();
});

test('layout is avoided during ready startup without opaque images, unlike prior gate', () => {
    const rows = [];
    for (const gate of [priorGate, installEarlyGate]) {
        const f = fixture();
        let layouts = 0,
            snapshots = 0;
        f.a.status = 'loading';
        f.a.mesh = null;
        f.button.getClientRects = () => {
            layouts++;
            return [{}];
        };
        f.api.snapshot = () => {
            snapshots++;
            return { enabled: true, traces: f.traces };
        };
        f.api.phaseSummary = (ids) => {
            snapshots++;
            return summarizeTilePhases(
                new Map(f.traces.map((t) => [t.id, t])),
                ids,
                true
            );
        };
        f.installWith(gate);
        for (let i = 0; i < 20; i++) f.step();
        rows.push({ layouts, snapshots, clicks: f.clicks });
        f.remove();
    }
    assert.deepEqual(rows, [
        { layouts: 20, snapshots: 0, clicks: 0 },
        { layouts: 0, snapshots: 0, clicks: 0 },
    ]);
});
test('waiting for preparation uses one snapshot per 100 ms instead of every frame', () => {
    const rows = [];
    for (const gate of [priorGate, installEarlyGate]) {
        const f = fixture();
        let snapshots = 0;
        f.traces[1].events.push({ phase: 'worker-dispatched' });
        f.api.snapshot = () => {
            snapshots++;
            return { enabled: true, traces: f.traces };
        };
        f.api.phaseSummary = (ids) => {
            snapshots++;
            return summarizeTilePhases(
                new Map(f.traces.map((t) => [t.id, t])),
                ids,
                true
            );
        };
        f.installWith(gate);
        for (let i = 0; i < 20; i++) f.step();
        rows.push(snapshots);
        assert.equal(f.clicks, 0);
        f.remove();
    }
    assert.deepEqual(rows, [20, 3]);
});
test('coarse candidate mismatch avoids both snapshot and layout yet still expires', () => {
    const f = fixture();
    f.install();
    f.step();
    const expected = structuredClone(f.result.before);
    f.remove();
    const g = fixture();
    expected.phases.opaque = ['different'];
    g.install({ expected });
    for (let i = 0; i < 20; i++) g.step();
    assert.equal(g.result.phaseSummaryReads, 0);
    assert.equal(g.result.layoutChecks, 0);
    assert.equal(g.result.coarseRejections, 20);
    g.step(20000);
    assert.equal(g.result.status, 'opportunity-missed');
    g.remove();
});
test('phase changes are re-read after cadence even with unchanged live tile fields', () => {
    const f = fixture();
    f.traces[1].events.push({ phase: 'worker-dispatched' });
    f.install();
    f.step();
    f.traces[1].events.pop();
    f.step(20);
    assert.equal(f.result.phaseSummaryReads, 1);
    assert.equal(f.clicks, 0);
    f.step(80);
    assert.equal(f.result.phaseSummaryReads, 2);
    assert.equal(f.clicks, 1);
    f.remove();
});
test('slow detailed snapshot remains subject to unchanged 5 ms budget with stage evidence', () => {
    const f = fixture();
    f.api.phaseSummary = (ids) => {
        f.context.performance.now = () => 24;
        return summarizeTilePhases(
            new Map(f.traces.map((t) => [t.id, t])),
            ids,
            true
        );
    };
    f.install();
    f.step();
    assert.equal(f.result.status, 'guard-failed');
    assert.equal(f.result.error, 'Gate cost exceeded');
    assert.equal(f.result.stageCosts['phase-summary'].maxMs, 8);
    assert.equal(f.clicks, 0);
    f.remove();
});
test('covered button is checked only after exact eligible phases and never clicked', () => {
    const f = fixture();
    f.context.document.elementFromPoint = () => ({});
    f.install();
    f.step();
    assert.equal(f.result.layoutChecks, 1);
    assert.equal(f.result.phaseSummaryReads, 1);
    assert.equal(f.clicks, 0);
    f.step(20);
    assert.equal(f.result.layoutChecks, 1);
    assert.equal(f.result.phaseSummaryReads, 1);
    f.remove();
});
test('older APK without compact API aborts without falling back to a full snapshot', () => {
    const f = fixture();
    delete f.context.window.suntrailTileDiagnostics;
    let full = 0;
    f.api.snapshot = () => {
        full++;
        throw Error('Full snapshot fallback');
    };
    f.install();
    f.step();
    assert.equal(f.result.status, 'guard-failed');
    assert.match(f.result.error, /Compact diagnostic API required/);
    assert.equal(full, 0);
    assert.equal(f.clicks, 0);
    f.remove();
});
test('incompatible summary schema and non-exact identities are refused', () => {
    for (const alter of [
        (s) => (s.schemaVersion = 2),
        (s) => s.traces.pop(),
        (s) => (s.traces[1].key = 'wrong'),
        (s) => (s.traces[1].id = s.traces[0].id),
        (s) => (s.traces[1].phaseMask = 64),
    ]) {
        const f = fixture(),
            original = f.api.phaseSummary;
        f.api.phaseSummary = (ids) => {
            const s = original(ids);
            alter(s);
            return s;
        };
        f.install();
        f.step();
        assert.equal(f.result.status, 'guard-failed');
        assert.equal(f.clicks, 0);
        f.remove();
    }
});
test('unknown or evicted initial trace aborts without ignoring a live tile', () => {
    const f = fixture();
    f.b.diagnosticTraceId = 999;
    f.install();
    f.step();
    assert.equal(f.result.status, 'guard-failed');
    assert.match(f.result.error, /Exact live trace/);
    assert.equal(f.clicks, 0);
    f.remove();
});

test('closed prior campaign names and authorizations cannot start the new lot', async () => {
    assert(
        !validCampaign(
            'native-v1-early-light',
            '--authorized-early-light-comparison'
        )
    );
    assert(
        !validCampaign(
            'native-v1-early-mode',
            '--authorized-early-mode-comparison'
        )
    );
    assert(
        !validCampaign(
            'native-v1-phase-summary',
            '--authorized-early-light-comparison'
        )
    );
    await assert.rejects(
        runNative(
            'native-v1-early-light',
            '--authorized-early-light-comparison'
        ),
        /authorization/
    );
});
test('old prepared APKs cannot qualify as phase-summary APKs', async () => {
    const { assertCompactEvidence } =
        await import('../loading-phase-summary-android-prepared-2026-10-11/prepare.mjs');
    assert.throws(
        () => assertCompactEvidence({ checks: { all: true }, variants: [] }),
        /two matched/
    );
    assert.throws(
        () =>
            assertCompactEvidence({
                checks: { all: true },
                variants: [
                    { variant: 'reference', compactApi: false },
                    { variant: 'candidate', compactApi: false },
                ],
            }),
        /compact/
    );
});

function expectedEntry() {
    const f = fixture();
    f.installWith(compactBaseline);
    f.step();
    const entry = structuredClone(f.result.before);
    f.remove();
    return entry;
}
const decision = (r) =>
    JSON.parse(
        JSON.stringify({
            status: r.status,
            error: r.error,
            checks: r.checks,
            phaseSummaryReads: r.phaseSummaryReads,
            layoutChecks: r.layoutChecks,
            coarseRejections: r.coarseRejections,
            detailedThrottled: r.detailedThrottled,
            before: r.before,
            command: r.command,
        })
    );
test('granular profiling preserves all existing admission decisions across 15 scenarios', () => {
    const expected = expectedEntry();
    const scenarios = [
        {},
        {
            alter: (f) => {
                f.context.window.suntrailReady = false;
            },
        },
        { alter: (f) => f.api.activeTiles.clear() },
        {
            alter: (f) => {
                f.a.status = 'loading';
                f.a.mesh = null;
            },
        },
        {
            alter: (f) => {
                f.b.mesh = { material: { opacity: 0.5 } };
            },
        },
        {
            alter: (f) =>
                f.traces[1].events.push({ phase: 'worker-dispatched' }),
        },
        {
            alter: (f) => {
                f.button.disabled = true;
            },
        },
        {
            alter: (f) => {
                f.context.document.elementFromPoint = () => ({});
            },
        },
        {
            alter: (f) => {
                f.context.document.hidden = true;
            },
        },
        {
            alter: (f) => {
                f.traces[1].events.push({ phase: 'failed' });
            },
        },
        ...['profile', 'grid', 'opaque', 'pose', 'phases'].map((kind) => ({
            expected: structuredClone(expected),
            kind,
        })),
    ];
    for (const scenario of scenarios) {
        const rows = [];
        for (const gate of [compactBaseline, installEarlyGate]) {
            const f = fixture();
            scenario.alter?.(f);
            const expected = scenario.expected
                ? structuredClone(scenario.expected)
                : null;
            if (expected) {
                if (scenario.kind === 'profile') expected.profile.dpr = 2;
                if (scenario.kind === 'grid') expected.activeKeys = ['other'];
                if (scenario.kind === 'opaque')
                    expected.phases.opaque = ['other'];
                if (scenario.kind === 'pose') expected.camera = [1, 0, 0];
                if (scenario.kind === 'phases')
                    expected.phases.queued = ['other'];
            }
            f.installWith(gate, { expected });
            for (let i = 0; i < 8; i++) f.step();
            rows.push({ clicks: f.clicks, result: decision(f.result) });
            f.remove();
        }
        assert.deepEqual(rows[0], rows[1], scenario.kind ?? 'fixture');
    }
});
test('each coarse mismatch has a reason without extra compact or layout reads', () => {
    for (const [kind, reason] of [
        ['profile', 'profile-mismatch'],
        ['grid', 'grid-mismatch'],
        ['opaque', 'opaque-mismatch'],
        ['pose', 'pose-mismatch'],
    ]) {
        const f = fixture(),
            expected = expectedEntry();
        if (kind === 'profile') expected.profile.dpr = 2;
        if (kind === 'grid') expected.activeKeys = ['other'];
        if (kind === 'opaque') expected.phases.opaque = ['other'];
        if (kind === 'pose') expected.target = [1, 0, 0];
        f.install({ expected });
        f.step();
        assert.equal(f.result.waitReasons[reason], 1);
        assert.equal(f.result.coarseRejections, 1);
        assert.equal(f.result.phaseSummaryReads, 0);
        assert.equal(f.result.layoutChecks, 0);
        assert.equal(f.result.slowestCheck.reason, reason);
        assert.equal(f.clicks, 0);
        f.remove();
    }
});
test('slow prerequisite attribution isolates six stages and still stops before click', () => {
    for (const stage of [
        'tile-population',
        'tile-classification',
        'tile-keys',
        'profile',
        'pose',
        'coarse-pairing',
    ]) {
        const f = fixture(),
            expected = expectedEntry();
        expected.phases.opaque = ['different'];
        const slow = () => {
            f.context.performance.now = () => 35;
        };
        if (stage === 'tile-population') {
            const values = f.api.activeTiles.values.bind(f.api.activeTiles);
            f.api.activeTiles.values = () => {
                slow();
                return values();
            };
        }
        if (stage === 'tile-classification')
            Object.defineProperty(f.a, 'dataMode2D', {
                get() {
                    slow();
                    return true;
                },
            });
        if (stage === 'tile-keys')
            Object.defineProperty(f.a, 'key', {
                get() {
                    slow();
                    return 'a';
                },
            });
        if (stage === 'profile')
            f.s.renderer.getPixelRatio = () => {
                slow();
                return 1.2;
            };
        if (stage === 'pose')
            f.s.camera.position.toArray = () => {
                slow();
                return [0, 0, 0];
            };
        if (stage === 'coarse-pairing')
            Object.defineProperty(expected.profile, 'preset', {
                get() {
                    slow();
                    return 'balanced';
                },
            });
        f.install({ expected });
        f.step();
        const r = f.result;
        assert.equal(r.status, 'guard-failed');
        assert.equal(r.error, 'Gate cost exceeded');
        assert.equal(r.maxCheckCostMs, 19);
        assert.equal(r.slowestCheck.stages[stage], 19, stage);
        assert.equal(r.slowestCheck.counts.tiles, 3);
        assert.equal(r.phaseSummaryReads, 0);
        assert.equal(r.layoutChecks, 0);
        assert.equal(f.clicks, 0);
        f.remove();
    }
});
test('coarse short circuit does not touch later expected fields on profile mismatch', () => {
    const f = fixture(),
        expected = expectedEntry();
    expected.profile.dpr = 2;
    Object.defineProperty(expected, 'activeKeys', {
        get() {
            throw Error('Unexpected extra read');
        },
    });
    f.install({ expected });
    f.step();
    assert.equal(f.result.status, 'waiting');
    assert.equal(f.result.waitReasons['profile-mismatch'], 1);
    f.remove();
});
test('worst-check evidence is detached, bounded and records one check, not aggregated history', () => {
    const f = fixture();
    f.a.mesh = null;
    f.a.status = 'loading';
    f.install();
    for (let i = 0; i < 500; i++) f.step();
    const r = f.result;
    assert.equal(r.waitReasons['partial-images-not-ready'], 500);
    assert(!('history' in r));
    assert.equal(r.slowestCheck.check, 500);
    assert(Object.keys(r.slowestCheck.stages).length <= 13);
    assert(!('tiles' in r.slowestCheck));
    const saved = r.slowestCheck.stages.readiness;
    r.stageCosts.readiness.totalMs = 999;
    assert.equal(r.slowestCheck.stages.readiness, saved);
    f.remove();
});
test('record preparation itself remains inside the unchanged admission budget', () => {
    const f = fixture();
    let calls = 0;
    f.context.performance.now = () => calls++;
    f.install();
    f.step();
    assert.equal(f.result.status, 'guard-failed');
    assert.equal(f.result.error, 'Gate cost exceeded');
    assert(f.result.maxCheckCostMs > 5);
    assert.equal(f.result.slowestCheck.costMs, f.result.maxCheckCostMs);
    assert.equal(f.clicks, 0);
    f.remove();
});
