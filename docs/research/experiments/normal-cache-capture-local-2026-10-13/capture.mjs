// Diagnostic-only, synchronous capture. No sorting or canonical alias strings.
// Texture identifiers last for one call; no owner leaves this function.
export function cacheManifest(entries, pinned) {
    const rows = [],
        ids = new Map();
    function texture(t) {
        if (!t) return null;
        let id = ids.get(t);
        if (id === undefined) {
            id = ids.size;
            ids.set(t, id);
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
            throw Error('Unknown resident texture dimensions');
        // Keep a separate descriptor for every binding. Deduplicating metadata
        // would hide changes to a shared texture during synchronous capture.
        return {
            width,
            height,
            format: t.format,
            type: t.type,
            id,
            dataTexture: !!t.isDataTexture,
            dataBytes: image?.data?.byteLength ?? 0,
        };
    }
    for (const [key, data] of entries) {
        if (rows.length >= 512) throw Error('Residence cache bound exceeded');
        rows.push({
            key,
            pinned: pinned.has(key),
            pixelDataBytes: data.pixelData?.byteLength ?? 0,
            elev: texture(data.elev),
            color: texture(data.color),
            overlay: texture(data.overlay),
            normal: texture(data.normal),
        });
    }
    const pinnedKeys = [...pinned];
    if (pinnedKeys.length > 128) throw Error('Residence pin bound exceeded');
    return {
        schema: 2,
        entries: rows,
        pinnedKeys,
        contentFingerprinted: false,
    };
}
