// Diagnostic-only read helpers. No retained owners, mutation, cache or clock state.
function diagnosticError(code, phase, detail, cause) {
    const plain = { code, phase, ...detail };
    const error = new Error(
        code +
            ' ' +
            JSON.stringify(plain) +
            (cause
                ? ' cause=' + String(cause.message ?? cause).slice(0, 256)
                : '')
    );
    error.details = plain;
    return error;
}
export function readinessWorkers(worker) {
    if (worker.workerLoadCounts.size > 32)
        throw Error('Readiness worker bound exceeded');
    let busyWorkers = 0;
    for (const load of worker.workerLoadCounts.values()) {
        if (!Number.isSafeInteger(load) || load < 0)
            throw Error('Invalid worker load');
        if (load > 0) busyWorkers++;
    }
    return {
        tasks: worker.tasks.size,
        pending: worker.pendingQueue.length,
        inFlight: worker.inFlight.size,
        dispatched: worker.taskWorkerMap.size,
        busyWorkers,
    };
}
export function validateReadiness(s, mode2D) {
    if (
        s?.schema !== 1 ||
        !Number.isFinite(s.atMs) ||
        !Number.isFinite(s.observerMs) ||
        s.observerMs < 0 ||
        s.observerMs > 5 ||
        typeof s.mode2D !== 'boolean' ||
        s.mode2D !== mode2D ||
        typeof s.processing !== 'boolean'
    )
        throw Error('Invalid readiness clock/mode or 5ms budget');
    for (const key of ['activeCount', 'fadingCount', 'prefetchCount']) {
        const max = key === 'prefetchCount' ? 256 : 128;
        if (!Number.isSafeInteger(s[key]) || s[key] < 0 || s[key] > max)
            throw Error('Invalid readiness terrain count: ' + key);
    }
    for (const key of ['loadCount', 'buildCount', 'loading']) {
        if (
            !Number.isSafeInteger(s.queue?.[key]) ||
            s.queue[key] < 0 ||
            s.queue[key] > 256
        )
            throw Error('Invalid readiness queue count: ' + key);
    }
    for (const key of ['processingLoad', 'processingBuild'])
        if (typeof s.queue?.[key] !== 'boolean')
            throw Error('Missing readiness queue flag');
    for (const key of [
        'tasks',
        'pending',
        'inFlight',
        'dispatched',
        'busyWorkers',
    ]) {
        const max = key === 'busyWorkers' ? 32 : 512;
        if (
            !Number.isSafeInteger(s.workers?.[key]) ||
            s.workers[key] < 0 ||
            s.workers[key] > max
        )
            throw Error('Invalid readiness worker count: ' + key);
    }
    return (
        s.processing === false &&
        s.activeCount > 0 &&
        s.fadingCount === 0 &&
        s.prefetchCount === 0 &&
        ['loadCount', 'buildCount', 'loading'].every((k) => s.queue[k] === 0) &&
        s.queue.processingLoad === false &&
        s.queue.processingBuild === false &&
        ['tasks', 'pending', 'inFlight', 'dispatched', 'busyWorkers'].every(
            (k) => s.workers[k] === 0
        )
    );
}
export function readinessSnapshot(input, now = () => performance.now()) {
    const atMs = now();
    let phase = 'counts';
    try {
        const s = input.state;
        const result = {
            schema: 1,
            atMs,
            mode2D: s.IS_2D_MODE,
            processing: s.isProcessingTiles,
            activeCount: input.active.size,
            fadingCount: input.fading.size,
            prefetchCount: input.prefetchCount(),
            queue: input.queue(),
            workers: input.workers(),
            observerMs: 0,
        };
        phase = 'validation';
        result.ready = validateReadiness(result, s.IS_2D_MODE);
        result.residenceAdmitted = false;
        result.observerMs = now() - atMs;
        if (
            !Number.isFinite(result.observerMs) ||
            result.observerMs < 0 ||
            result.observerMs > 5
        ) {
            throw diagnosticError('READINESS_BUDGET', 'total', {
                elapsedMs: Number.isFinite(result.observerMs)
                    ? result.observerMs
                    : null,
                finiteClock:
                    Number.isFinite(atMs) && Number.isFinite(result.observerMs),
                budgetMs: 5,
            });
        }
        return result;
    } catch (e) {
        if (e.details?.code === 'READINESS_BUDGET') throw e;
        throw diagnosticError(
            'READINESS_REJECTED',
            phase,
            {
                elapsedMs: null,
                failedPhaseDurationMeasured: false,
                budgetMs: 5,
            },
            e
        );
    }
}
export function instrumentedSnapshot(input, now = () => performance.now()) {
    const started = now(),
        phases = {};
    let previous = started,
        phase = 'cache';
    function measure(label, fn) {
        phase = label;
        const value = fn(),
            at = now();
        if (!Number.isFinite(at) || at < previous)
            throw Error('Invalid snapshot phase clock');
        phases[label] = at - previous;
        previous = at;
        return value;
    }
    function tiles(values) {
        const out = [];
        for (const t of values) {
            if (out.length >= 128) throw Error('Residence tile bound exceeded');
            out.push({
                key: t.key,
                cacheKey: t.cacheKey,
                status: t.status,
                zoom: t.zoom,
            });
        }
        return out.sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
    }
    try {
        if (!Number.isFinite(started) || started < 0)
            throw Error('Invalid snapshot initial clock');
        const cache = measure('cache', input.cache),
            active = measure('active', () => tiles(input.active.values())),
            fading = measure('fading', () => tiles(input.fading.values())),
            queue = measure('queue', input.queue),
            workers = measure('workers', input.workers),
            prefetch = measure('prefetch', input.prefetch),
            s = input.state;
        const result = measure('metadata', () => ({
            schema: 1,
            atMs: started,
            cache,
            active,
            fading,
            queue,
            workers,
            prefetch,
            processing: s.isProcessingTiles,
            profile: {
                mode2D: s.IS_2D_MODE,
                preset: s.PERFORMANCE_PRESET,
                source: s.MAP_SOURCE,
                resolution: s.RESOLUTION,
                range: s.RANGE,
                relief: s.RELIEF_EXAGGERATION,
                shadows: s.SHADOWS,
                zoom: s.ZOOM,
            },
            origin: { ...s.originTile },
        }));
        result.observerMs = previous - started;
        if (result.observerMs > 5)
            throw diagnosticError('RESIDENCE_BUDGET', 'total', {
                elapsedMs: result.observerMs,
                phases,
                budgetMs: 5,
            });
        return result;
    } catch (e) {
        if (e.details?.code === 'RESIDENCE_BUDGET') throw e;
        throw diagnosticError(
            'RESIDENCE_READER',
            phase,
            {
                elapsedMs: Number.isFinite(previous - started)
                    ? previous - started
                    : null,
                completedPhases: phases,
                failedPhaseDurationMeasured: false,
                budgetMs: 5,
            },
            e
        );
    }
}
