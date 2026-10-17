// Diagnostic-only experiment. One scalar vector, no owner or persistent cache.
export function flatCache(entries, pinned) {
    const values = [],
        ids = new Map();
    const scalar = (value) =>
        value === null ||
        value === undefined ||
        typeof value === 'string' ||
        typeof value === 'boolean' ||
        (typeof value === 'number' && Number.isFinite(value));
    let count = 0;
    function texture(t) {
        if (!t) {
            values.push(null, null, null, null, null, null, null, null);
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
        // Same external getter order and one descriptor per binding as schema 2.
        const format = t.format,
            type = t.type,
            id = ids.get(t),
            dataTexture = !!t.isDataTexture,
            dataBytes = image?.data?.byteLength ?? 0;
        if (!scalar(format) || !scalar(type))
            throw Error('Invalid scalar metadata');
        if (!Number.isSafeInteger(dataBytes) || dataBytes < 0)
            throw Error('Invalid data byte count');
        const undefinedMask =
            (format === undefined ? 1 : 0) | (type === undefined ? 2 : 0);
        values.push(
            width,
            height,
            format ?? null,
            type ?? null,
            id,
            dataTexture,
            dataBytes,
            undefinedMask
        );
    }
    for (const [key, data] of entries) {
        if (count++ >= 512) throw Error('Residence cache bound exceeded');
        const pin = pinned.has(key),
            pixelDataBytes = data.pixelData?.byteLength ?? 0;
        if (
            typeof key !== 'string' ||
            key.length > 1024 ||
            typeof pin !== 'boolean' ||
            !Number.isSafeInteger(pixelDataBytes) ||
            pixelDataBytes < 0
        )
            throw Error('Invalid cache row');
        values.push(key, pin, pixelDataBytes);
        texture(data.elev);
        texture(data.color);
        texture(data.overlay);
        texture(data.normal);
    }
    const pinnedKeys = [...pinned];
    if (pinnedKeys.length > 128) throw Error('Residence pin bound exceeded');
    if (pinnedKeys.some((key) => typeof key !== 'string' || key.length > 1024))
        throw Error('Invalid pin key');
    return {
        schema: 3,
        stride: 35,
        values,
        pinnedKeys,
        contentFingerprinted: false,
    };
}
