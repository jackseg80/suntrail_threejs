import {
    decodeCache as previousCache,
    decodeSnapshot as previousSnapshot,
} from '../normal-capture-local-2026-10-13/decode.mjs';
const fail = () => {
    throw Error('Invalid dense cache transport');
};
const shape = (v, keys) => {
    if (
        !v ||
        Object.getPrototypeOf(v) !== Object.prototype ||
        Reflect.ownKeys(v).length !== keys.length ||
        Reflect.ownKeys(v).some((k) => !keys.includes(k))
    )
        fail();
};
const scalar = (v) =>
    v === undefined ||
    v === null ||
    typeof v === 'boolean' ||
    typeof v === 'string' ||
    (typeof v === 'number' && Number.isFinite(v));
function denseArray(value, max) {
    if (
        !Array.isArray(value) ||
        value.length > max ||
        Reflect.ownKeys(value).length !== value.length + 1
    )
        fail();
    for (let i = 0; i < value.length; i++) if (!Object.hasOwn(value, i)) fail();
}
function expandCache(raw) {
    shape(raw, [
        'schema',
        'layout',
        'entries',
        'pinnedKeys',
        'contentFingerprinted',
    ]);
    if (
        raw.schema !== 3 ||
        raw.layout !== 'cache-row-35-v1' ||
        raw.contentFingerprinted !== false
    )
        fail();
    denseArray(raw.entries, 512 * 35);
    denseArray(raw.pinnedKeys, 128);
    if (raw.entries.length % 35) fail();
    const rows = [],
        aliases = new Map();
    for (let at = 0; at < raw.entries.length; at += 35) {
        const row = {
            key: raw.entries[at],
            pinned: raw.entries[at + 1],
            pixelDataBytes: raw.entries[at + 2],
        };
        let offset = at + 3;
        for (const slot of ['elev', 'color', 'overlay', 'normal']) {
            const tag = raw.entries[offset];
            if (![0, 1, 3, 5, 7].includes(tag)) fail();
            if (tag === 0) {
                for (let i = 1; i < 8; i++)
                    if (raw.entries[offset + i] !== null) fail();
                row[slot] = null;
            } else {
                const format = raw.entries[offset + 3],
                    type = raw.entries[offset + 4];
                if (
                    (tag & 2 && format !== null) ||
                    (tag & 4 && type !== null) ||
                    (!(tag & 2) && format === undefined) ||
                    (!(tag & 4) && type === undefined) ||
                    !scalar(format) ||
                    !scalar(type)
                )
                    fail();
                const texture = {
                    width: raw.entries[offset + 1],
                    height: raw.entries[offset + 2],
                    format: tag & 2 ? undefined : format,
                    type: tag & 4 ? undefined : type,
                    id: raw.entries[offset + 5],
                    dataTexture: raw.entries[offset + 6],
                    dataBytes: raw.entries[offset + 7],
                };
                const signature = JSON.stringify([
                    tag,
                    texture.width,
                    texture.height,
                    format,
                    type,
                    texture.dataTexture,
                    texture.dataBytes,
                ]);
                if (
                    aliases.has(texture.id) &&
                    aliases.get(texture.id) !== signature
                )
                    fail();
                aliases.set(texture.id, signature);
                row[slot] = texture;
            }
            offset += 8;
        }
        rows.push(row);
    }
    const expanded = {
        schema: 2,
        entries: rows,
        pinnedKeys: [...raw.pinnedKeys],
        contentFingerprinted: false,
    };
    return expanded;
}
export function inflateCache(raw) {
    const expanded = expandCache(raw);
    previousCache(expanded);
    return expanded;
}
export function decodeCache(raw) {
    return previousCache(expandCache(raw));
}
function expandSnapshot(raw) {
    shape(raw, [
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
    if (raw.schema !== 3) fail();
    return { ...raw, schema: 2, cache: expandCache(raw.cache) };
}
export function inflateSnapshot(raw) {
    const expanded = expandSnapshot(raw);
    previousSnapshot(expanded);
    return expanded;
}
export function decodeSnapshot(raw) {
    return previousSnapshot(expandSnapshot(raw));
}
