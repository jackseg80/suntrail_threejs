// Trusted, self-contained page injection. Observes live readiness, never holds or rewrites a load.
export function installEarlyGate({
    expected = null,
    observerSource,
    markerSource,
    maxWaitMs = 20000,
    maxCostMs = 5,
} = {}) {
    if (window.__earlyModeTrial)
        throw Error('Owned early gate already present');
    if (
        typeof observerSource !== 'string' ||
        typeof markerSource !== 'string' ||
        maxWaitMs !== 20000 ||
        maxCostMs !== 5
    )
        throw Error('Qualified bounded gate required');
    let frame,
        bridge,
        configured = false,
        observerOwned,
        markerOwned,
        lastDetailedMs = -Infinity;
    const result = {
        status: 'waiting',
        installedAtMs: performance.now(),
        timeOrigin: performance.timeOrigin,
        configuredAtMs: null,
        checks: 0,
        maxCheckCostMs: 0,
        before: null,
        command: null,
        error: null,
        phaseSummaryReads: 0,
        layoutChecks: 0,
        coarseRejections: 0,
        detailedThrottled: 0,
        detailedCadenceMs: 100,
        stageCosts: {},
        lastStageOfSlowestCheck: null,
        diagnosticSchema: 1,
        waitReasons: {},
        slowestCheck: null,
    };
    const owned = {
        result,
        remove() {
            if (window.__earlyModeTrial !== owned)
                throw Error('Early gate ownership changed');
            cancelAnimationFrame(frame);
            const errors = [];
            if (observerOwned) {
                if (window.__loadingCurrentObservation !== observerOwned)
                    errors.push('Observer ownership changed');
                else observerOwned.remove();
                observerOwned = null;
            }
            if (markerOwned) {
                if (window.__loadingCommand !== markerOwned)
                    errors.push('Marker ownership changed');
                else markerOwned.remove();
                markerOwned = null;
            }
            delete window.__earlyModeTrial;
            if (errors.length) throw Error(errors.join('; '));
        },
    };
    window.__earlyModeTrial = owned;
    function same(a, b) {
        return (
            JSON.stringify(a.profile) === JSON.stringify(b.profile) &&
            JSON.stringify(a.phases) === JSON.stringify(b.phases) &&
            JSON.stringify(a.activeKeys) === JSON.stringify(b.activeKeys) &&
            ['camera', 'target'].every(
                (k) =>
                    a[k].length === 3 &&
                    b[k].length === 3 &&
                    a[k].every(
                        (n, i) =>
                            Number.isFinite(n) &&
                            Number.isFinite(b[k][i]) &&
                            Math.abs(n - b[k][i]) <= 0.001
                    )
            )
        );
    }
    function tick() {
        if (result.status !== 'waiting') return;
        const begin = performance.now();
        let entry,
            stage = 'readiness',
            stageBegin = begin;
        const stageDurations = {};
        let tileCount = null,
            opaqueCount = null,
            loadingCount = null,
            reason = null;
        function waiting(why) {
            reason = why;
            result.waitReasons[why] = (result.waitReasons[why] ?? 0) + 1;
            frame = requestAnimationFrame(tick);
        }
        function endStage(at) {
            const costs = (result.stageCosts[stage] ??= {
                count: 0,
                totalMs: 0,
                maxMs: 0,
            });
            const duration = at - stageBegin;
            stageDurations[stage] = (stageDurations[stage] ?? 0) + duration;
            costs.count++;
            costs.totalMs += duration;
            costs.maxMs = Math.max(costs.maxMs, duration);
        }
        function nextStage(name) {
            const at = performance.now();
            endStage(at);
            stage = name;
            stageBegin = at;
        }
        try {
            if (document.hidden || performance.timeOrigin !== result.timeOrigin)
                throw Error('Visible unchanged document required');
            if (begin - result.installedAtMs >= maxWaitMs) {
                reason = 'deadline';
                result.status = 'opportunity-missed';
                return;
            }
            const api = window.__zoomDiagnostic,
                s = api?.state;
            if (!api || !s) {
                waiting('bridge');
                return;
            }
            if (bridge && bridge !== api)
                throw Error('Diagnostic bridge changed');
            bridge = api;
            if (!configured) {
                s.RELIEF_EXAGGERATION = 1;
                configured = true;
                result.configuredAtMs = begin;
            }
            if (
                !window.suntrailReady ||
                s.isFlyingTo ||
                s.isTiltTransitioning
            ) {
                waiting('ui-or-camera-busy');
                return;
            }
            if (!window.Capacitor?.isNativePlatform())
                throw Error('Native Diagnostic required');
            if (
                !s.IS_2D_MODE ||
                s.isFollowingUser ||
                s.isRoutePlanningMode ||
                s.isSunAnimating
            )
                throw Error('Idle 2D owner required');
            if (
                api.activeTiles.size > 128 ||
                api.loadQueue.size > 128 ||
                api.fadingOutTiles.size
            )
                throw Error(
                    'Initial population or retained generation invalid'
                );
            nextStage('tile-population');
            const tiles = [...api.activeTiles.values()];
            tileCount = tiles.length;
            if (!tiles.length) {
                waiting('empty-grid');
                return;
            }
            nextStage('tile-classification');
            const opaque = tiles.filter(
                (t) =>
                    t.dataMode2D === true &&
                    t.status === 'loaded' &&
                    t.mesh &&
                    !t.usesFallbackColor &&
                    t.mesh.material.opacity >= 0.999
            );
            const loading = tiles.filter((t) => t.status === 'loading');
            opaqueCount = opaque.length;
            loadingCount = loading.length;
            if (
                !s.isProcessingTiles &&
                !api.loadQueue.size &&
                !loading.length
            ) {
                reason = 'settled';
                result.status = 'opportunity-missed';
                return;
            }
            if (
                !opaque.length ||
                opaque.length === tiles.length ||
                !loading.length
            ) {
                waiting('partial-images-not-ready');
                return;
            }
            nextStage('tile-image-validity');
            const opaqueSet = new Set(opaque);
            if (tiles.some((t) => t.mesh && !opaqueSet.has(t))) {
                waiting('non-opaque-mesh');
                return;
            }
            nextStage('tile-keys');
            const activeKeys = tiles.map((t) => t.key).sort(),
                opaqueKeys = opaque.map((t) => t.key).sort();
            nextStage('profile');
            const profile = {
                preset: s.PERFORMANCE_PRESET,
                resolution: s.RESOLUTION,
                range: s.RANGE,
                zoom: s.ZOOM,
                mapSource: s.MAP_SOURCE,
                relief: s.RELIEF_EXAGGERATION,
                dpr: s.renderer.getPixelRatio(),
            };
            if (
                profile.preset !== 'balanced' ||
                profile.resolution !== 64 ||
                profile.range !== 5 ||
                profile.zoom !== 14 ||
                profile.mapSource !== 'swisstopo' ||
                profile.relief !== 1
            )
                throw Error('Declared profile required');
            nextStage('pose');
            const camera = s.camera.position.toArray(),
                target = s.controls.target.toArray();
            if (
                [camera, target].some(
                    (v) => v.length !== 3 || !v.every(Number.isFinite)
                )
            )
                throw Error('Finite initial pose required');
            nextStage('coarse-pairing');
            let mismatch = null;
            if (expected) {
                if (
                    JSON.stringify(profile) !== JSON.stringify(expected.profile)
                )
                    mismatch = 'profile-mismatch';
                else if (
                    JSON.stringify(activeKeys) !==
                    JSON.stringify(expected.activeKeys)
                )
                    mismatch = 'grid-mismatch';
                else if (
                    JSON.stringify(opaqueKeys) !==
                    JSON.stringify(expected.phases.opaque)
                )
                    mismatch = 'opaque-mismatch';
                else if (
                    !['camera', 'target'].every((k) => {
                        const v = k === 'camera' ? camera : target;
                        return (
                            expected[k]?.length === 3 &&
                            v.every(
                                (n, i) =>
                                    Number.isFinite(expected[k][i]) &&
                                    Math.abs(n - expected[k][i]) <= 0.001
                            )
                        );
                    })
                )
                    mismatch = 'pose-mismatch';
            }
            if (mismatch) {
                result.coarseRejections++;
                waiting(mismatch);
                return;
            }
            // Admission sampling only; no app loads are held. Short eligible windows may be missed.
            if (begin - lastDetailedMs < 100) {
                result.detailedThrottled++;
                waiting('detailed-cadence');
                return;
            }
            if (
                typeof window.suntrailTileDiagnostics?.phaseSummary !==
                'function'
            )
                throw Error(
                    'Compact diagnostic API required; existing APKs are not compatible'
                );
            lastDetailedMs = begin;
            nextStage('phase-summary');
            result.phaseSummaryReads++;
            const snapshot = window.suntrailTileDiagnostics.phaseSummary(
                tiles.map((t) => t.diagnosticTraceId)
            );
            if (
                !snapshot.enabled ||
                snapshot.schemaVersion !== 1 ||
                snapshot.traces.length !== tiles.length
            )
                throw Error('Exact bounded phase summary required');
            nextStage('phase-validation');
            const byId = new Map(snapshot.traces.map((t) => [t.id, t])),
                phases = {
                    opaque: [],
                    fading: [],
                    preparing: [],
                    workers: [],
                    buildWaiting: [],
                    queued: [],
                };
            if (byId.size !== tiles.length)
                throw Error('Unique phase summary identities required');
            for (const t of tiles) {
                const trace = byId.get(t.diagnosticTraceId);
                if (
                    !trace ||
                    trace.key !== t.key ||
                    trace.mode !== '2d' ||
                    trace.cacheOnly !== false
                )
                    throw Error('Exact initial 2D trace required');
                const mask = trace.phaseMask;
                if (!Number.isInteger(mask) || mask < 0 || mask > 63)
                    throw Error('Known phase schema required');
                if (mask & 48 || t.usesFallbackColor)
                    throw Error('Failed or fallback initial tile');
                let kind;
                if (opaqueSet.has(t)) kind = 'opaque';
                else if (t.mesh) kind = 'fading';
                else if (mask & 10) kind = 'buildWaiting';
                else if (mask & 4) kind = 'workers';
                else if (t.status === 'loading' && mask & 1) kind = 'preparing';
                else kind = 'queued';
                phases[kind].push(t.key);
            }
            for (const keys of Object.values(phases)) keys.sort();
            if (!phases.preparing.length || phases.fading.length) {
                waiting('preparation-not-ready');
                return;
            }
            const candidate = { profile, phases, activeKeys, camera, target };
            if (expected && !same(expected, candidate)) {
                waiting('detailed-pairing');
                return;
            }
            nextStage('button-layout');
            result.layoutChecks++;
            const button = document.querySelector('#nav-2d-toggle');
            if (!button || button.disabled || !button.getClientRects().length) {
                waiting('button-unavailable');
                return;
            }
            const rect = button.getBoundingClientRect(),
                hit = document.elementFromPoint(
                    rect.x + rect.width / 2,
                    rect.y + rect.height / 2
                );
            if (!hit || !button.contains(hit)) {
                waiting('button-covered');
                return;
            }
            reason = 'eligible';
            nextStage('entry');
            entry = {
                nowMs: performance.now(),
                timeOrigin: result.timeOrigin,
                ...candidate,
                tiles: snapshot,
            };
        } catch (e) {
            reason = 'guard-failed';
            result.error = String(e.message ?? e);
            result.status = 'guard-failed';
        } finally {
            endStage(performance.now());
            let cost = performance.now() - begin;
            result.checks++;
            if (cost >= result.maxCheckCostMs) {
                // Only one worst-check scalar record is retained. Its preparation stays inside the cost budget.
                const evidence = {
                    check: result.checks,
                    costMs: cost,
                    lastStage: stage,
                    stages: stageDurations,
                    counts: {
                        tiles: tileCount,
                        opaque: opaqueCount,
                        loading: loadingCount,
                    },
                    reason,
                    unattributedMs: 0,
                };
                const measured = Object.values(stageDurations).reduce(
                    (n, v) => n + v,
                    0
                );
                cost = performance.now() - begin;
                evidence.costMs = cost;
                evidence.unattributedMs = Math.max(0, cost - measured);
                result.slowestCheck = evidence;
                result.maxCheckCostMs = cost;
                result.lastStageOfSlowestCheck = stage;
            }
            if (cost > maxCostMs) {
                result.status = 'guard-failed';
                result.error = 'Gate cost exceeded';
                cancelAnimationFrame(frame);
            }
        }
        if (result.status !== 'waiting') return;
        if (!entry) {
            frame = requestAnimationFrame(tick);
            return;
        }
        result.before = entry;
        try {
            // Both functions are frozen local dependencies, supplied by the coordinator.
            const mark = Function('return (' + markerSource + ')')(),
                observe = Function('return (' + observerSource + ')')();
            mark();
            markerOwned = window.__loadingCommand;
            const start = observe();
            observerOwned = window.__loadingCurrentObservation;
            if (!start.active) throw Error('Observer did not start');
            document.querySelector('#nav-2d-toggle').click();
            result.command = {
                ...window.__loadingCommand.result,
                handledAfterMs: performance.now(),
            };
            if (
                !Number.isFinite(result.command.startMs) ||
                window.__zoomDiagnostic.state.IS_2D_MODE
            )
                throw Error('One 2D to 3D button handler required');
            result.status = 'triggered';
        } catch (e) {
            result.error = String(e.message ?? e);
            result.status = 'guard-failed';
        }
    }
    frame = requestAnimationFrame(tick);
    return { installed: true, timeOrigin: result.timeOrigin };
}
