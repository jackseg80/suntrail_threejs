import { createTerrainNormalTexture } from './candidate/src/modules/terrainNormalTexture.ts';
const worker = new Worker(new URL('./real-worker.mjs', import.meta.url), {
    type: 'module',
});
let sequence = 0;
const pending = new Map(),
    received = [];
worker.onmessage = ({ data }) => {
    received.push(data.id);
    const task = pending.get(data.id);
    if (!task) return;
    clearTimeout(task.timer);
    pending.delete(data.id);
    if (data.error) task.reject(new Error(data.error));
    else task.resolve(data);
};
worker.onerror = (e) => {
    for (const task of pending.values()) task.reject(new Error(e.message));
    pending.clear();
};
const request = (options) => {
    const id = ++sequence;
    const start = performance.now();
    const promise = new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
            pending.delete(id);
            reject(new Error('Worker request wall budget 10 seconds'));
        }, 10000);
        pending.set(id, { resolve, reject, timer });
        worker.postMessage({ id, ...options });
    }).then((data) => ({ data, wallMs: performance.now() - start }));
    return { id, promise };
};
async function raster(w, h) {
    const canvas = new OffscreenCanvas(w, h),
        ctx = canvas.getContext('2d');
    const image = ctx.createImageData(w, h);
    for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
            const i = 4 * (y * w + x),
                value =
                    110000 + x * 23 + y * 17 + ((x * 19 + y * 31) % 113) * 5;
            image.data[i] = value >>> 16;
            image.data[i + 1] = (value >>> 8) & 255;
            image.data[i + 2] = value & 255;
            image.data[i + 3] = 255;
        }
    ctx.putImageData(image, 0, 0);
    return canvas.convertToBlob({ type: 'image/png' });
}
const options = (blob, extra = {}) => ({
    tileX: 10,
    tileY: 8192,
    zoom: 14,
    elevSourceZoom: 14,
    elevUrl: null,
    colorUrl: location.origin + '/unused-color',
    overlayUrl: null,
    elevBlob: blob,
    colorBlob: blob,
    isOffline: true,
    is2D: false,
    useCompactNormalmap: true,
    diagnostics: true,
    blobSources: { elevation: 'offline-cache', color: 'offline-cache' },
    ...extra,
});
const pixels = (image) => {
    const c = new OffscreenCanvas(image.width, image.height),
        ctx = c.getContext('2d');
    ctx.drawImage(image, 0, 0);
    return ctx.getImageData(0, 0, image.width, image.height).data;
};
const equal = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
const release = (data) => {
    for (const key of [
        'normalBitmap',
        'elevBitmap',
        'colorBitmap',
        'overlayBitmap',
    ])
        data[key]?.close();
};
window.preparePNG = async () => [
    ...new Uint8Array(await (await raster(8, 8)).arrayBuffer()),
];
window.runWiring = async () => {
    const checks = [],
        rows = [],
        measurements = [];
    const check = (name, passed) => {
        checks.push({ name, passed: Boolean(passed) });
        if (!passed) throw new Error(name);
    };
    async function pair(name, blob, extra = {}, candidateFirst = false) {
        const order = candidateFirst ? [true, false] : [false, true],
            results = {};
        for (const rg of order)
            results[rg ? 'candidate' : 'reference'] = await request(
                options(blob, { ...extra, useRGNormalTexture: rg })
            ).promise;
        const a = results.reference.data,
            b = results.candidate.data;
        check(
            name + ' DEM bytes identical',
            equal(new Uint8Array(a.pixelData), new Uint8Array(b.pixelData))
        );
        check(
            name + ' color bytes identical',
            equal(pixels(a.colorBitmap), pixels(b.colorBitmap))
        );
        check(
            name + ' diagnostic resource sources offline',
            a.resourceTimings.elevation.source === 'offline-cache' &&
                b.resourceTimings.elevation.source === 'offline-cache'
        );
        if (extra.is2D) {
            check(
                name + ' 2D skips all normals',
                !a.normalBitmap &&
                    !b.normalBitmap &&
                    !a.normalPixels &&
                    !b.normalPixels &&
                    !b.normalTimings
            );
        } else if (extra.useCompactNormalmap === false) {
            check(
                name + ' noncompact stays bitmap',
                a.normalBitmap && b.normalBitmap && !b.normalPixels
            );
            check(
                name + ' noncompact RGBA identical',
                equal(pixels(a.normalBitmap), pixels(b.normalBitmap))
            );
        } else {
            check(
                name + ' exclusive compact representations',
                a.normalBitmap &&
                    !a.normalPixels &&
                    b.normalPixels &&
                    !b.normalBitmap
            );
            const rgba = pixels(a.normalBitmap),
                rg = new Uint8Array(b.normalPixels.data);
            check(
                name + ' compact RG byte length',
                rg.length === a.normalBitmap.width * a.normalBitmap.height * 2
            );
            check(
                name + ' compact RG bytes exact',
                rg.every((v, i) => v === rgba[4 * Math.floor(i / 2) + (i % 2)])
            );
            const texture = createTerrainNormalTexture(b);
            check(
                name + ' DataTexture uses received buffer',
                texture.image.data.buffer === b.normalPixels.data
            );
            check(
                name + ' diagnostic timings finite',
                [a, b].every((d) =>
                    Object.values(d.normalTimings).every(
                        (v) => Number.isFinite(v) && v >= 0
                    )
                )
            );
            texture.dispose();
            check(
                name + ' dispose retains shared source',
                b.normalPixels.data.byteLength === rg.length
            );
        }
        const row = {
            name,
            order,
            reference: {
                ...a.normalTimings,
                workerDurationMs: a.workerDurationMs,
                wallMs: results.reference.wallMs,
            },
            candidate: {
                ...b.normalTimings,
                workerDurationMs: b.workerDurationMs,
                wallMs: results.candidate.wallMs,
            },
            rgBytes: b.normalPixels?.data.byteLength ?? null,
        };
        rows.push(row);
        release(a);
        release(b);
        return row;
    }
    for (const [name, w, h, extra] of [
        ['odd-5x3', 5, 3, {}],
        ['rugged-17x11', 17, 11, {}],
        ['noncompact-17x11', 17, 11, { useCompactNormalmap: false }],
        ['2d-17x11', 17, 11, { is2D: true }],
        [
            'parent-z12-z14-edge',
            32,
            32,
            { elevationParentZoom: 12, tileX: 8, tileY: 8192 },
        ],
        [
            'parent-z12-z14-inner',
            32,
            32,
            { elevationParentZoom: 12, tileX: 11, tileY: 8195 },
        ],
    ])
        await pair(name, await raster(w, h), extra);
    for (const size of [256, 512]) {
        const blob = await raster(size, size);
        for (let i = 0; i < 2; i++)
            await pair(`warmup-${size}-${i}`, blob, {}, Boolean(i % 2));
        for (let i = 0; i < 5; i++)
            measurements.push({
                size,
                repetition: i + 1,
                ...(await pair(
                    `measure-${size}-${i + 1}`,
                    blob,
                    {},
                    Boolean(i % 2)
                )),
            });
    }
    // Cancel a real slow local HTTP fetch, then verify the worker still serves a fresh RG response.
    const cancelled = request(
        options(null, {
            elevUrl: location.origin + '/slow-elevation',
            colorUrl: null,
            colorBlob: null,
            isOffline: false,
            useRGNormalTexture: true,
        })
    );
    const task = pending.get(cancelled.id);
    clearTimeout(task.timer);
    pending.delete(cancelled.id);
    void cancelled.promise;
    await new Promise((r) => setTimeout(r, 100));
    worker.postMessage({ type: 'cancel', id: cancelled.id });
    await new Promise((r) => setTimeout(r, 600));
    check(
        'cancelled real HTTP fetch posts no response',
        !received.includes(cancelled.id)
    );
    await pair('after-cancellation', await raster(7, 5));
    worker.terminate();
    return {
        checks,
        rows,
        measurements,
        clock: 'browser performance.now; local diagnostic spans only',
        physicalGPUAndNativePSSMeasured: false,
    };
};
