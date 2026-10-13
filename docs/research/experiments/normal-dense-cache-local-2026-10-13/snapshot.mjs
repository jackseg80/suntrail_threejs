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
        return out;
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
            schema: 3,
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
                cacheEntryCount: cache.entries.length / 35,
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
