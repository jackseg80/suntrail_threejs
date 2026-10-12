// Same plain schema and canonical aliases. All temporary owners stay in this call.
function texture(t, key, suffix, aliases) {
    if (!t) return null;
    let alias = aliases.get(t);
    if (alias === undefined) {
        alias = key + suffix;
        aliases.set(t, alias);
    }
    const image = t.image,
        width = Number(image?.width),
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
        alias,
        dataTexture: !!t.isDataTexture,
        dataBytes: image?.data?.byteLength ?? 0,
    };
}
export function cacheManifest(entries, pinned) {
    const lru = [],
        owners = [],
        order = [],
        aliases = new Map();
    for (const [key, data] of entries) {
        if (lru.length >= 512)
            throw new Error('Residence cache bound exceeded');
        order.push(lru.length);
        lru.push(key);
        owners.push(data);
    }
    order.sort((a, b) => (lru[a] < lru[b] ? -1 : lru[a] > lru[b] ? 1 : 0));
    const list = new Array(order.length);
    for (let i = 0; i < order.length; i++) {
        const index = order[i],
            key = lru[index],
            data = owners[index];
        list[i] = {
            key,
            pinned: pinned.has(key),
            pixelDataBytes: data.pixelData?.byteLength ?? 0,
            elev: texture(data.elev, key, ':elev', aliases),
            color: texture(data.color, key, ':color', aliases),
            overlay: texture(data.overlay, key, ':overlay', aliases),
            normal: texture(data.normal, key, ':normal', aliases),
        };
    }
    const pinnedKeys = [...pinned].sort();
    if (pinnedKeys.length > 128)
        throw new Error('Residence pin bound exceeded');
    return { entries: list, lru, pinnedKeys, contentFingerprinted: false };
}
