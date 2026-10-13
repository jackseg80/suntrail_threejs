// Diagnostic-only v3. Full synchronous capture; no metadata/owner memo survives.
const scalar = (v) =>
    v === undefined ||
    v === null ||
    typeof v === 'boolean' ||
    typeof v === 'string' ||
    (typeof v === 'number' && Number.isFinite(v));
export function cacheManifest(entries, pinned) {
    const flat = [],
        ids = new Map();
    function texture(t) {
        if (!t) {
            flat.push(0, null, null, null, null, null, null, null);
            return;
        }
        if (!ids.has(t)) ids.set(t, ids.size);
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
        const format = t.format,
            type = t.type,
            id = ids.get(t),
            dataTexture = !!t.isDataTexture,
            dataBytes = image?.data?.byteLength ?? 0;
        const formatOK =
                typeof format === 'number'
                    ? Number.isFinite(format)
                    : scalar(format),
            typeOK =
                typeof type === 'number' ? Number.isFinite(type) : scalar(type);
        const tag =
            1 |
            (format === undefined ? 2 : 0) |
            (type === undefined ? 4 : 0) |
            (!formatOK || !typeOK ? 8 : 0);
        flat.push(
            tag,
            width,
            height,
            format === undefined || !formatOK ? null : format,
            type === undefined || !typeOK ? null : type,
            id,
            dataTexture,
            Number.isSafeInteger(dataBytes) && dataBytes >= 0 ? dataBytes : -1
        );
    }
    for (const [key, data] of entries) {
        if (flat.length >= 512 * 35)
            throw Error('Residence cache bound exceeded');
        const pin = pinned.has(key),
            pixelBytes = data.pixelData?.byteLength ?? 0;
        flat.push(
            typeof key === 'string' ? key : null,
            typeof pin === 'boolean' ? pin : null,
            Number.isSafeInteger(pixelBytes) && pixelBytes >= 0
                ? pixelBytes
                : -1
        );
        texture(data.elev);
        texture(data.color);
        texture(data.overlay);
        texture(data.normal);
    }
    const pinnedKeys = Array.from(pinned, (key) =>
        typeof key === 'string' ? key : null
    );
    if (pinnedKeys.length > 128) throw Error('Residence pin bound exceeded');
    return {
        schema: 3,
        layout: 'cache-row-35-v1',
        entries: flat,
        pinnedKeys,
        contentFingerprinted: false,
    };
}
