import { decodeCache } from '../normal-capture-local-2026-10-13/decode.mjs';
const slots = ['elev', 'color', 'overlay', 'normal'];
function fail() {
    throw Error('Invalid flat cache transport');
}
export function inflateCache(raw) {
    const fields = [
        'schema',
        'stride',
        'values',
        'pinnedKeys',
        'contentFingerprinted',
    ];
    if (
        !raw ||
        Object.getPrototypeOf(raw) !== Object.prototype ||
        Object.keys(raw).length !== fields.length ||
        Object.keys(raw).some((k) => !fields.includes(k))
    )
        fail();
    if (
        raw.schema !== 3 ||
        raw.stride !== 35 ||
        raw.contentFingerprinted !== false ||
        !Array.isArray(raw.values) ||
        raw.values.length > 512 * 35 ||
        raw.values.length % 35 !== 0
    )
        fail();
    for (let i = 0; i < raw.values.length; i++)
        if (!Object.hasOwn(raw.values, i)) fail();
    const entries = [];
    for (let base = 0; base < raw.values.length; base += 35) {
        const v = raw.values,
            row = {
                key: v[base],
                pinned: v[base + 1],
                pixelDataBytes: v[base + 2],
            };
        for (let index = 0; index < slots.length; index++) {
            const start = base + 3 + index * 8;
            if (v[start] === null) {
                if (!v.slice(start, start + 8).every((value) => value === null))
                    fail();
                row[slots[index]] = null;
            } else {
                // Nonzero mask means JSON would otherwise hide an undefined field.
                if (v[start + 7] !== 0) fail();
                row[slots[index]] = {
                    width: v[start],
                    height: v[start + 1],
                    format: v[start + 2],
                    type: v[start + 3],
                    id: v[start + 4],
                    dataTexture: v[start + 5],
                    dataBytes: v[start + 6],
                };
            }
        }
        entries.push(row);
    }
    return {
        schema: 2,
        entries,
        pinnedKeys: raw.pinnedKeys,
        contentFingerprinted: false,
    };
}
export function decodeFlatCache(raw) {
    return decodeCache(inflateCache(raw));
}
