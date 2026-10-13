import { Texture, DataTexture } from 'three';
import { cacheManifest } from './capture.mjs';
import { cacheManifest as previousCache } from '../normal-capture-local-2026-10-13/capture.mjs';
import { instrumentedSnapshot as old } from '../normal-cache-capture-local-2026-10-13/snapshot.mjs';
import { instrumentedSnapshot as candidate } from './snapshot.mjs';
export async function fixture(raw, kind) {
    const textures = new Map(),
        images = new Map(),
        buffers = new Map();
    const cpu = (bytes) => {
        if (!buffers.has(bytes)) buffers.set(bytes, new Uint8Array(bytes));
        return buffers.get(bytes);
    };
    const image = async (d) => {
        const key = d.width + 'x' + d.height;
        if (!images.has(key)) {
            const c =
                kind === 'html-canvas'
                    ? document.createElement('canvas')
                    : new OffscreenCanvas(d.width, d.height);
            c.width = d.width;
            c.height = d.height;
            c.getContext('2d').fillRect(0, 0, 1, 1);
            images.set(key, kind === 'bitmap' ? await createImageBitmap(c) : c);
        }
        return images.get(key);
    };
    const texture = async (d) => {
        if (!d) return null;
        if (textures.has(d.id)) return textures.get(d.id);
        const t = d.dataTexture
            ? new DataTexture(
                  cpu(d.dataBytes),
                  d.width,
                  d.height,
                  d.format,
                  d.type
              )
            : new Texture(await image(d));
        t.format = d.format;
        t.type = d.type;
        textures.set(d.id, t);
        return t;
    };
    const map = new Map();
    for (const row of raw.cache.entries) {
        const data = {
            pixelData: row.pixelDataBytes ? cpu(row.pixelDataBytes) : null,
        };
        for (const s of ['elev', 'color', 'overlay', 'normal'])
            data[s] = await texture(row[s]);
        map.set(row.key, data);
    }
    const p = raw.profile;
    const input = {
        cache: () =>
            cacheManifest(map.entries(), new Set(raw.cache.pinnedKeys)),
        active: new Map(raw.active.map((t) => [t.key, { ...t }])),
        fading: new Map(raw.fading.map((t) => [t.key, { ...t }])),
        queue: () => ({
            ...raw.queue,
            loadKeys: [...raw.queue.loadKeys],
            buildKeys: [...raw.queue.buildKeys],
        }),
        workers: () => ({ ...raw.workers }),
        prefetch: () => [...raw.prefetch],
        state: {
            isProcessingTiles: raw.processing,
            IS_2D_MODE: p.mode2D,
            PERFORMANCE_PRESET: p.preset,
            MAP_SOURCE: p.source,
            RESOLUTION: p.resolution,
            RANGE: p.range,
            RELIEF_EXAGGERATION: p.relief,
            SHADOWS: p.shadows,
            ZOOM: p.zoom,
            originTile: { ...raw.origin },
        },
    };
    const pins = new Set(raw.cache.pinnedKeys);
    const cache = {
        __residencyForEach(callback) {
            Map.prototype.forEach.call(map, (value, key) =>
                callback(value, key)
            );
        },
    };
    input.cache = () => cacheManifest(cache, pins);
    return {
        input,
        previousInput: {
            ...input,
            cache: () => previousCache(map.entries(), pins),
        },
        rows: map.size,
        uniqueTextures: textures.size,
        dispose() {
            for (const x of images.values()) x.close?.();
            map.clear();
            textures.clear();
            images.clear();
            buffers.clear();
        },
    };
}
export function capture(variant, input, now) {
    return (variant === 'old' ? old : candidate)(input, now);
}
