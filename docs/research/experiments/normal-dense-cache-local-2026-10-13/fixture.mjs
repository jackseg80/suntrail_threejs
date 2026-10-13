import { cacheManifest as oldCache } from '../normal-capture-local-2026-10-13/capture.mjs';
import { cacheManifest } from './capture.mjs';
export function input(c, variant) {
    const keys = [...c.map.keys()];
    return {
        cache: () =>
            (variant === 'old' ? oldCache : cacheManifest)(
                c.map.entries(),
                c.pinned
            ),
        active: new Map(
            keys
                .slice(0, 45)
                .map((k, i) => [
                    k,
                    { key: 't' + i, cacheKey: k, status: 'loaded', zoom: 14 },
                ])
        ),
        fading: new Map(),
        queue: () => ({
            loadKeys: [],
            buildKeys: [],
            loading: 0,
            processingLoad: false,
            processingBuild: false,
        }),
        workers: () => ({
            tasks: 0,
            pending: 0,
            inFlight: 0,
            dispatched: 0,
            busyWorkers: 0,
        }),
        prefetch: () => [],
        state: {
            IS_2D_MODE: true,
            isProcessingTiles: false,
            PERFORMANCE_PRESET: 'balanced',
            MAP_SOURCE: 'offline',
            RESOLUTION: 128,
            RANGE: 4,
            RELIEF_EXAGGERATION: 1,
            SHADOWS: true,
            ZOOM: 14,
            originTile: { x: 1, y: 2, z: 14 },
        },
    };
}
// Metadata-only reconstruction: no raster pixels or owner-image sharing claim.
export function metadataModel(raw) {
    const owners = new Map(),
        map = new Map();
    const texture = (t) => {
        if (!t) return null;
        if (owners.has(t.id)) return owners.get(t.id);
        const value = {
            image: {
                width: t.width,
                height: t.height,
                data: t.dataBytes ? { byteLength: t.dataBytes } : undefined,
            },
            format: t.format,
            type: t.type,
            isDataTexture: t.dataTexture,
        };
        owners.set(t.id, value);
        return value;
    };
    for (const row of raw.entries)
        map.set(row.key, {
            pixelData: row.pixelDataBytes
                ? { byteLength: row.pixelDataBytes }
                : undefined,
            elev: texture(row.elev),
            color: texture(row.color),
            overlay: texture(row.overlay),
            normal: texture(row.normal),
        });
    return { map, pinned: new Set(raw.pinnedKeys) };
}
