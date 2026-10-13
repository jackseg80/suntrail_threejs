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
export function instrumentedSnapshot(input, now = () => performance.now()) {
    const started = now(),
        phases = {};
    let previous = started,
        phase = 'cache';
    function stamp() {
        const at = now();
        if (!Number.isFinite(at) || at < previous)
            throw Error('Invalid snapshot phase clock');
        phases[phase] = at - previous;
        previous = at;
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
        return out;
    }
    try {
        if (!Number.isFinite(started) || started < 0)
            throw Error('Invalid snapshot initial clock');
        const cacheReader = input.cache;
        const cache = cacheReader();
        stamp();
        phase = 'active';
        const active = tiles(input.active.values());
        stamp();
        phase = 'fading';
        const fading = tiles(input.fading.values());
        stamp();
        const queueReader = input.queue;
        phase = 'queue';
        const queue = queueReader();
        stamp();
        const workerReader = input.workers;
        phase = 'workers';
        const workers = workerReader();
        stamp();
        const prefetchReader = input.prefetch;
        phase = 'prefetch';
        const prefetch = prefetchReader();
        stamp();
        const state = input.state;
        phase = 'metadata';
        const result = {
            schema: 2,
            atMs: started,
            cache,
            active,
            fading,
            queue,
            workers,
            prefetch,
            processing: state.isProcessingTiles,
            profile: {
                mode2D: state.IS_2D_MODE,
                preset: state.PERFORMANCE_PRESET,
                source: state.MAP_SOURCE,
                resolution: state.RESOLUTION,
                range: state.RANGE,
                relief: state.RELIEF_EXAGGERATION,
                shadows: state.SHADOWS,
                zoom: state.ZOOM,
            },
            origin: { ...state.originTile },
        };
        stamp();
        result.observerMs = previous - started;
        if (result.observerMs > 5)
            throw diagnosticError('RESIDENCE_BUDGET', 'total', {
                elapsedMs: result.observerMs,
                phases,
                budgetMs: 5,
                cacheEntryCount: cache.entries.length,
                activeCount: active.length,
                fadingCount: fading.length,
                completeSnapshotAdmitted: false,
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
