// Host-only canonicalization. Existing admission gates consume schema 1.
const slots = ['elev', 'color', 'overlay', 'normal'];
const compare = (a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0);
function fail() {
    throw Error('Invalid raw residence transport');
}
function keys(value, allowed) {
    if (
        !value ||
        Object.getPrototypeOf(value) !== Object.prototype ||
        Object.keys(value).length !== allowed.length ||
        Object.keys(value).some((k) => !allowed.includes(k))
    )
        fail();
    return value;
}
function array(value, max) {
    if (!Array.isArray(value) || value.length > max) fail();
    return value;
}
function key(value) {
    if (typeof value !== 'string' || value.length > 1024) fail();
    return value;
}
function count(value) {
    if (!Number.isSafeInteger(value) || value < 0) fail();
    return value;
}
function bool(value) {
    if (typeof value !== 'boolean') fail();
    return value;
}
function scalar(value) {
    if (
        value !== undefined &&
        value !== null &&
        typeof value !== 'string' &&
        typeof value !== 'boolean' &&
        !(typeof value === 'number' && Number.isFinite(value))
    )
        fail();
    return value;
}
function plain(value, allowed) {
    keys(value, allowed);
    return Object.fromEntries(
        Object.entries(value).map(([k, v]) => [k, scalar(v)])
    );
}
function strings(value, max) {
    return array(value, max).map(key);
}
export function decodeCache(raw) {
    keys(raw, ['schema', 'entries', 'pinnedKeys', 'contentFingerprinted']);
    if (raw.schema !== 2 || raw.contentFingerprinted !== false) fail();
    const pinnedKeys = strings(raw.pinnedKeys, 128).sort(),
        pins = new Set(pinnedKeys);
    if (pins.size !== pinnedKeys.length) fail();
    const ids = new Map(),
        aliases = new Map();
    const rows = array(raw.entries, 512).map((row) => {
        keys(row, ['key', 'pinned', 'pixelDataBytes', ...slots]);
        key(row.key);
        bool(row.pinned);
        count(row.pixelDataBytes);
        if (row.pinned !== pins.has(row.key)) fail();
        for (const slot of slots) {
            const t = row[slot];
            if (t === null) continue;
            keys(t, [
                'width',
                'height',
                'format',
                'type',
                'id',
                'dataTexture',
                'dataBytes',
            ]);
            if (!count(t.width) || !count(t.height)) fail();
            count(t.id);
            if (t.id >= 2048) fail();
            count(t.dataBytes);
            bool(t.dataTexture);
            scalar(t.format);
            scalar(t.type);
            const signature = JSON.stringify([
                t.width,
                t.height,
                t.format,
                t.type,
                t.dataTexture,
                t.dataBytes,
            ]);
            if (ids.has(t.id) && ids.get(t.id) !== signature) fail();
            ids.set(t.id, signature);
        }
        return row;
    });
    if ([...ids.keys()].some((id) => id >= ids.size)) fail();
    const lru = rows.map((r) => r.key);
    const entries = rows.toSorted(compare).map((row) => {
        const out = {
            key: row.key,
            pinned: row.pinned,
            pixelDataBytes: row.pixelDataBytes,
        };
        for (const slot of slots) {
            const t = row[slot];
            if (!t) out[slot] = null;
            else {
                if (!aliases.has(t.id)) aliases.set(t.id, row.key + ':' + slot);
                out[slot] = {
                    width: t.width,
                    height: t.height,
                    format: t.format,
                    type: t.type,
                    alias: aliases.get(t.id),
                    dataTexture: t.dataTexture,
                    dataBytes: t.dataBytes,
                };
            }
        }
        return out;
    });
    return { entries, lru, pinnedKeys, contentFingerprinted: false };
}
function tiles(raw) {
    return array(raw, 128)
        .map((t) => {
            keys(t, ['key', 'cacheKey', 'status', 'zoom']);
            key(t.key);
            key(t.cacheKey);
            key(t.status);
            scalar(t.zoom);
            return {
                key: t.key,
                cacheKey: t.cacheKey,
                status: t.status,
                zoom: t.zoom,
            };
        })
        .sort(compare);
}
export function decodeSnapshot(raw) {
    keys(raw, [
        'schema',
        'atMs',
        'cache',
        'active',
        'fading',
        'queue',
        'workers',
        'prefetch',
        'processing',
        'profile',
        'origin',
        'observerMs',
    ]);
    if (
        raw.schema !== 2 ||
        !Number.isFinite(raw.atMs) ||
        raw.atMs < 0 ||
        !Number.isFinite(raw.observerMs) ||
        raw.observerMs < 0 ||
        raw.observerMs > 5
    )
        fail();
    const q = raw.queue,
        w = raw.workers;
    keys(q, [
        'loadKeys',
        'buildKeys',
        'loading',
        'processingLoad',
        'processingBuild',
    ]);
    keys(w, ['tasks', 'pending', 'inFlight', 'dispatched', 'busyWorkers']);
    const cache = decodeCache(raw.cache),
        active = tiles(raw.active),
        fading = tiles(raw.fading);
    const queue = {
        loadKeys: strings(q.loadKeys, 256).sort(),
        buildKeys: strings(q.buildKeys, 256).sort(),
        loading: count(q.loading),
        processingLoad: bool(q.processingLoad),
        processingBuild: bool(q.processingBuild),
    };
    const workers = Object.fromEntries(
        ['tasks', 'pending', 'inFlight', 'dispatched', 'busyWorkers'].map(
            (k) => [k, count(w[k])]
        )
    );
    return {
        schema: 1,
        atMs: raw.atMs,
        cache,
        active,
        fading,
        queue,
        workers,
        prefetch: strings(raw.prefetch, 256).sort(),
        processing: bool(raw.processing),
        profile: plain(raw.profile, [
            'mode2D',
            'preset',
            'source',
            'resolution',
            'range',
            'relief',
            'shadows',
            'zoom',
        ]),
        origin: plain(raw.origin, ['x', 'y', 'z']),
        observerMs: raw.observerMs,
    };
}
export function decodeFingerprint(raw) {
    if (
        raw.schema !== 1 ||
        raw.complete !== true ||
        raw.nativeQualified !== false ||
        raw.performanceWindow !== false
    )
        fail();
    const copy = structuredClone(raw);
    copy.before = decodeSnapshot(raw.before);
    copy.after = decodeSnapshot(raw.after);
    return copy;
}
