import { Texture, DataTexture } from 'three';
import { fromRaw } from './fixture.mjs';
import { flatCache } from './flat.mjs';
import { decodeFlatCache } from './decode.mjs';
import { cacheManifest } from '../normal-cache-capture-local-2026-10-13/capture.mjs';
import { decodeCache } from '../normal-capture-local-2026-10-13/decode.mjs';
export async function measure(raw, kind, variant) {
    const images = new Map();
    const f = await fromRaw(raw, async (d, bytes) => {
        let t;
        if (d.dataTexture)
            t = new DataTexture(
                bytes(d.dataBytes),
                d.width,
                d.height,
                d.format,
                d.type
            );
        else {
            const key = d.width + 'x' + d.height;
            if (!images.has(key)) {
                const canvas =
                    kind === 'html-canvas'
                        ? document.createElement('canvas')
                        : new OffscreenCanvas(d.width, d.height);
                canvas.width = d.width;
                canvas.height = d.height;
                canvas.getContext('2d').fillRect(0, 0, 1, 1);
                images.set(
                    key,
                    kind === 'bitmap' ? await createImageBitmap(canvas) : canvas
                );
            }
            t = new Texture(images.get(key));
            t.format = d.format;
            t.type = d.type;
        }
        return t;
    });
    const selected = variant === 'old' ? cacheManifest : flatCache,
        decode = variant === 'old' ? decodeCache : decodeFlatCache;
    const run = () => selected(f.entries.entries(), f.pinned);
    try {
        const at = performance.now(),
            first = run(),
            coldMs = performance.now() - at;
        // No correctness call or warmup precedes this first measured capture.
        const expected = JSON.stringify(
            decodeCache(cacheManifest(f.entries.entries(), f.pinned))
        );
        const actual = JSON.stringify(
            decode(JSON.parse(JSON.stringify(first)))
        );
        if (expected !== actual) throw Error('Canonical cache mismatch');
        const serializedAt = performance.now(),
            text = JSON.stringify(first),
            serializeMs = performance.now() - serializedAt;
        const parsed = JSON.parse(text),
            decodeAt = performance.now();
        decode(parsed);
        const decodeMs = performance.now() - decodeAt;
        for (let i = 0; i < 20; i++) run();
        const hotMs = [];
        let sink = 0;
        for (let batch = 0; batch < 5; batch++) {
            const started = performance.now();
            for (let i = 0; i < 100; i++) {
                const value = run();
                sink +=
                    variant === 'old'
                        ? value.entries.length
                        : value.values.length;
            }
            hotMs.push((performance.now() - started) / 100);
        }
        return {
            coldMs,
            hotMs,
            serializeMs,
            decodeMs,
            jsonBytes: new TextEncoder().encode(text).byteLength,
            canonical: actual,
            rows: f.entries.size,
            uniqueTextures: f.uniqueTextures,
            sink,
            exact: true,
        };
    } finally {
        for (const image of images.values()) image.close?.();
        f.entries.clear();
        images.clear();
    }
}
