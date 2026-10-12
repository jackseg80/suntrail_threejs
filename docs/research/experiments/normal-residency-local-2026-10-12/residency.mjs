// Runs only in the diagnostic assembly. Returns plain values, never GPU owners.
export function cacheManifest(entries, pinned) {
    const records = [],
        lru = [],
        aliases = new Map();
    for (const [key, data] of entries) {
        if (records.length >= 512)
            throw new Error('Residence cache bound exceeded');
        lru.push(key);
        records.push({ key, data });
    }
    records.sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
    function texture(t, binding) {
        if (!t) return null;
        if (!aliases.has(t)) aliases.set(t, binding);
        const image = t.image;
        const width = Number(image?.width),
            height = Number(image?.height);
        if (
            !Number.isInteger(width) ||
            width <= 0 ||
            !Number.isInteger(height) ||
            height <= 0
        )
            throw new Error('Unknown resident texture dimensions');
        return {
            width,
            height,
            format: t.format,
            type: t.type,
            alias: aliases.get(t),
            dataTexture: !!t.isDataTexture,
            dataBytes: image?.data?.byteLength ?? 0,
        };
    }
    const list = records.map(({ key, data }) => ({
        key,
        pinned: pinned.has(key),
        pixelDataBytes: data.pixelData?.byteLength ?? 0,
        elev: texture(data.elev, key + ':elev'),
        color: texture(data.color, key + ':color'),
        overlay: texture(data.overlay, key + ':overlay'),
        normal: texture(data.normal, key + ':normal'),
    }));
    const pinnedKeys = [...pinned].sort();
    if (pinnedKeys.length > 128)
        throw new Error('Residence pin bound exceeded');
    return { entries: list, lru, pinnedKeys, contentFingerprinted: false };
}

export function residenceSnapshot(input, now = () => performance.now()) {
    const started = now(),
        cache = input.cache();
    function tiles(values) {
        const out = [];
        for (const t of values) {
            if (out.length >= 128)
                throw new Error('Residence tile bound exceeded');
            out.push({
                key: t.key,
                cacheKey: t.cacheKey,
                status: t.status,
                zoom: t.zoom,
            });
        }
        return out.sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
    }
    const s = input.state,
        result = {
            schema: 1,
            atMs: started,
            cache,
            active: tiles(input.active.values()),
            fading: tiles(input.fading.values()),
            queue: input.queue(),
            workers: input.workers(),
            prefetch: input.prefetch(),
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
    result.observerMs = now() - started;
    if (
        !Number.isFinite(result.observerMs) ||
        result.observerMs < 0 ||
        result.observerMs > 5
    )
        throw new Error('Residence observer budget exceeded');
    return result;
}

// This structural gate is a prerequisite, never a RAM/performance admission.
export function admitResidencePair(reference, candidate) {
    const reasons = [];
    function signature(s) {
        return JSON.stringify({
            cache: {
                ...s.cache,
                entries: s.cache.entries.map((e) => ({
                    ...e,
                    normal: e.normal
                        ? {
                              width: e.normal.width,
                              height: e.normal.height,
                              alias: e.normal.alias,
                          }
                        : null,
                })),
            },
            active: s.active,
            fading: s.fading,
            queue: s.queue,
            workers: s.workers,
            prefetch: s.prefetch,
            processing: s.processing,
            profile: s.profile,
            origin: s.origin,
        });
    }
    function stable(samples, label) {
        if (
            !Array.isArray(samples) ||
            samples.length < 3 ||
            samples.length > 16
        ) {
            reasons.push(label + ':sample-count');
            return null;
        }
        let previous = -Infinity,
            first = null;
        for (const s of samples) {
            if (
                s.schema !== 1 ||
                !Number.isFinite(s.atMs) ||
                s.atMs <= previous ||
                !Number.isFinite(s.observerMs) ||
                s.observerMs < 0 ||
                s.observerMs > 5
            ) {
                reasons.push(label + ':clock-or-budget');
                return null;
            }
            previous = s.atMs;
            const q = s.queue,
                w = s.workers;
            if (
                s.processing !== false ||
                s.fading.length ||
                !s.active.length ||
                s.active.some((t) => t.status !== 'loaded') ||
                s.prefetch.length ||
                q.loadKeys.length ||
                q.buildKeys.length ||
                q.loading !== 0 ||
                q.processingLoad !== false ||
                q.processingBuild !== false ||
                w.tasks !== 0 ||
                w.pending !== 0 ||
                w.inFlight !== 0 ||
                w.dispatched !== 0 ||
                w.busyWorkers !== 0
            ) {
                reasons.push(label + ':work-pending');
                return null;
            }
            if (
                s.cache.pinnedKeys.some(
                    (k) => !s.cache.entries.some((e) => e.key === k)
                ) ||
                s.active.some((t) => !s.cache.pinnedKeys.includes(t.cacheKey))
            ) {
                reasons.push(label + ':cache-pins');
                return null;
            }
            const next = signature(s);
            if (first !== null && next !== first) {
                reasons.push(label + ':residency-changed');
                return null;
            }
            first = next;
        }
        if (samples.at(-1).atMs - samples[0].atMs < 1000) {
            reasons.push(label + ':settle-window');
            return null;
        }
        return first;
    }
    let a, b;
    try {
        a = stable(reference, 'reference');
        b = stable(candidate, 'candidate');
        if (a !== null && b !== null && a !== b)
            reasons.push('pair:residency-mismatch');
    } catch {
        reasons.push('schema:missing-or-invalid');
    }
    return {
        residenceMatched: reasons.length === 0,
        reasons,
        contentMatched: false,
        memoryComparisonAdmitted: false,
        performanceAdmitted: false,
    };
}
