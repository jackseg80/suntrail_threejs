// Models preserve metadata/aliases. Pixel contents and image sharing are synthetic.
export function model(size, seed = 0) {
    const textures = Array.from({ length: 19 }, (_, id) => ({
        image: {
            width: 16 + id,
            height: 32,
            data: id % 2 ? new Uint8Array(id + 1) : undefined,
        },
        format: 1023,
        type: 1009,
        isDataTexture: id % 2 === 1,
    }));
    const entries = new Map(),
        pinned = new Set();
    for (let i = 0; i < size; i++) {
        const key = ['z', 'ä', '💧', 'a', '\uE000'][i % 5] + '-' + (size - i);
        const row = { pixelData: i % 3 ? new Uint8Array(i % 17) : null };
        for (const [n, slot] of [
            'elev',
            'color',
            'overlay',
            'normal',
        ].entries())
            row[slot] =
                (i + n + seed) % 3
                    ? textures[(i + n + seed) % textures.length]
                    : null;
        entries.set(key, row);
        if (i % 7 === 0 && pinned.size < 128) pinned.add(key);
    }
    return { entries, pinned };
}
export async function fromRaw(
    raw,
    makeTexture,
    makeBytes = (size) => new Uint8Array(size)
) {
    const textures = new Map(),
        entries = new Map(),
        buffers = new Map();
    const bytes = (size) => {
        if (!buffers.has(size)) buffers.set(size, makeBytes(size));
        return buffers.get(size);
    };
    for (const row of raw.entries) {
        const out = {
            pixelData: row.pixelDataBytes ? bytes(row.pixelDataBytes) : null,
        };
        for (const slot of ['elev', 'color', 'overlay', 'normal']) {
            const d = row[slot];
            if (!d) out[slot] = null;
            else {
                if (!textures.has(d.id))
                    textures.set(d.id, await makeTexture(d, bytes));
                out[slot] = textures.get(d.id);
            }
        }
        entries.set(row.key, out);
    }
    return {
        entries,
        pinned: new Set(raw.pinnedKeys),
        uniqueTextures: textures.size,
    };
}
