const compareTile = (a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0);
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
    if (out.length > 1) out.sort(compareTile);
    return out;
}
function mark(phases, label, previous, at) {
    if (!Number.isFinite(at) || at < previous)
        throw Error('Invalid snapshot phase clock');
    phases[label] = at - previous;
    return at;
}
function error(code, phase, detail, cause) {
    const plain = { code, phase, ...detail };
    const result = new Error(
        code +
            ' ' +
            JSON.stringify(plain) +
            (cause
                ? ' cause=' + String(cause.message ?? cause).slice(0, 256)
                : ''),
        { cause }
    );
    result.details = plain;
    return result;
}
export function instrumentedSnapshot(input, now = () => performance.now()) {
    const started = now(),
        phases = {};
    let previous = started,
        phase = 'cache';
    try {
        if (!Number.isFinite(started) || started < 0)
            throw Error('Invalid snapshot initial clock');
        const cache = input.cache();
        previous = mark(phases, phase, previous, now());
        phase = 'active';
        const active = tiles(input.active.values());
        previous = mark(phases, phase, previous, now());
        phase = 'fading';
        const fading = tiles(input.fading.values());
        previous = mark(phases, phase, previous, now());
        phase = 'queue';
        const queue = input.queue();
        previous = mark(phases, phase, previous, now());
        phase = 'workers';
        const workers = input.workers();
        previous = mark(phases, phase, previous, now());
        phase = 'prefetch';
        const prefetch = input.prefetch();
        previous = mark(phases, phase, previous, now());
        phase = 'metadata';
        const s = input.state;
        const result = {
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
        };
        previous = mark(phases, phase, previous, now());
        result.observerMs = previous - started;
        if (result.observerMs > 5)
            throw error('RESIDENCE_BUDGET', 'total', {
                elapsedMs: result.observerMs,
                phases,
                budgetMs: 5,
            });
        return result;
    } catch (e) {
        if (e.details?.code === 'RESIDENCE_BUDGET') throw e;
        throw error(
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
