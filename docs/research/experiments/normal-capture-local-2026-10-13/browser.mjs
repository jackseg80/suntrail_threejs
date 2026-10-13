import fs from 'node:fs';
import http from 'node:http';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { main, root } from './assembly.mjs';
const allowed = {
    '/old.mjs':
        main +
        '/outputs/progressive-terrain/normal-residency-local-2026-10-12/residency.mjs',
    '/old-snapshot.mjs':
        main +
        '/outputs/progressive-terrain/normal-readiness-local-2026-10-12/runtime.mjs',
    '/new.mjs': root + '/capture.mjs',
    '/decode.mjs': root + '/decode.mjs',
    '/new-snapshot.mjs': root + '/snapshot.mjs',
    '/three.module.js': main + '/node_modules/three/build/three.module.min.js',
    '/three.core.min.js': main + '/node_modules/three/build/three.core.min.js',
};
const server = http.createServer((req, res) => {
    const file = allowed[new URL(req.url, 'http://localhost').pathname];
    res.setHeader('cache-control', 'no-store');
    if (file) {
        res.setHeader('content-type', 'application/javascript');
        res.end(fs.readFileSync(file));
    } else if (req.url === '/') {
        res.setHeader('content-type', 'text/html');
        res.end('<!doctype html><title>Manifest metadata benchmark</title>');
    } else {
        res.writeHead(404);
        res.end();
    }
});
const rows = [],
    errors = [];
let browser;
try {
    await new Promise((r) => server.listen(0, '127.0.0.1', r));
    const base = 'http://127.0.0.1:' + server.address().port;
    browser = await chromium.launch({ headless: true });
    for (const scope of ['cache', 'snapshot'])
        for (const count of [65, 105, 160])
            for (let pair = 1; pair <= 5; pair++) {
                const group = [];
                for (const variant of pair % 2
                    ? ['old', 'compact']
                    : ['compact', 'old']) {
                    const context = await browser.newContext({
                        serviceWorkers: 'block',
                    });
                    try {
                        const page = await context.newPage();
                        page.on('pageerror', (e) => errors.push(e.message));
                        await page.route('**/*', (r) =>
                            r
                                .request()
                                .url()
                                .startsWith(base + '/')
                                ? r.continue()
                                : r.abort()
                        );
                        await page.goto(base + '/');
                        const row = await page.evaluate(
                            async ({ variant, count, scope, pair }) => {
                                const THREE = await import('/three.module.js');
                                const { decodeCache, decodeSnapshot } =
                                    await import('/decode.mjs');
                                const old = await import('/old.mjs'),
                                    next = await import('/new.mjs'),
                                    oldS = await import('/old-snapshot.mjs'),
                                    nextS = await import('/new-snapshot.mjs');
                                const canvas = new OffscreenCanvas(128, 128),
                                    context2D = canvas.getContext('2d');
                                if (!context2D)
                                    throw Error(
                                        'Local bitmap fixture requires 2D canvas'
                                    );
                                context2D.fillStyle = '#537b91';
                                context2D.fillRect(0, 0, 128, 128);
                                const bitmap = await createImageBitmap(canvas);
                                const parents = Array.from(
                                    { length: 8 },
                                    () => new THREE.Texture(bitmap)
                                );
                                const map = new Map(),
                                    pins = new Set(),
                                    colors = [];
                                for (let i = 0; i < count; i++) {
                                    const key =
                                            '14/' +
                                            ((i * 73 + pair) % count) +
                                            '/' +
                                            i,
                                        color = new THREE.Texture(bitmap);
                                    colors.push(color);
                                    map.set(key, {
                                        elev: parents[i % 8],
                                        color,
                                        overlay: null,
                                        normal: null,
                                        pixelData:
                                            i < 60
                                                ? new Uint8ClampedArray(16384)
                                                : null,
                                    });
                                    if (i < 60) pins.add(key);
                                }
                                const keys = [...map.keys()],
                                    activeCount = count === 65 ? 45 : 60;
                                const reader =
                                    variant === 'old'
                                        ? old.cacheManifest
                                        : next.cacheManifest;
                                const input = {
                                    cache: () => reader(map.entries(), pins),
                                    active: new Map(
                                        Array.from(
                                            { length: activeCount },
                                            (_, i) => [
                                                't' + i,
                                                {
                                                    key: 't' + i,
                                                    cacheKey: keys[i],
                                                    status: 'loaded',
                                                    zoom: 14,
                                                },
                                            ]
                                        )
                                    ),
                                    fading: new Map(),
                                    state: {
                                        IS_2D_MODE: true,
                                        PERFORMANCE_PRESET: 'balanced',
                                        MAP_SOURCE: 'offline',
                                        RESOLUTION: 128,
                                        RANGE: 4,
                                        RELIEF_EXAGGERATION: 1,
                                        SHADOWS: true,
                                        ZOOM: 14,
                                        isProcessingTiles: false,
                                        originTile: { x: 1, y: 2, z: 14 },
                                    },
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
                                };
                                const fn =
                                    scope === 'cache'
                                        ? () => reader(map.entries(), pins)
                                        : () =>
                                              (variant === 'old'
                                                  ? oldS.instrumentedSnapshot
                                                  : nextS.instrumentedSnapshot)(
                                                  input
                                              );
                                try {
                                    const at = performance.now(),
                                        first = fn(),
                                        firstMs = performance.now() - at;
                                    const timings = [];
                                    let checksum = 0;
                                    for (let i = 0; i < 100; i++) {
                                        const start = performance.now(),
                                            value = fn();
                                        timings.push(performance.now() - start);
                                        checksum += (
                                            scope === 'cache'
                                                ? value.entries
                                                : value.cache.entries
                                        ).length;
                                    }
                                    timings.sort((a, b) => a - b);
                                    const hostStart = performance.now();
                                    const canonical =
                                        variant === 'old'
                                            ? first
                                            : scope === 'cache'
                                              ? decodeCache(first)
                                              : decodeSnapshot(first);
                                    const hostDecodeMs =
                                        performance.now() - hostStart;
                                    let hashable = canonical;
                                    if (scope === 'snapshot') {
                                        const { atMs, observerMs, ...shape } =
                                            canonical;
                                        void atMs;
                                        void observerMs;
                                        hashable = shape;
                                    }
                                    const digest = await crypto.subtle.digest(
                                        'SHA-256',
                                        new TextEncoder().encode(
                                            JSON.stringify(hashable)
                                        )
                                    );
                                    return {
                                        variant,
                                        scope,
                                        count,
                                        pair,
                                        firstMs,
                                        hostDecodeMs,
                                        transportBytes:
                                            new TextEncoder().encode(
                                                JSON.stringify(first)
                                            ).length,
                                        warmP50Ms: timings[50],
                                        warmP95Ms: timings[95],
                                        checksum,
                                        outputSHA256: [
                                            ...new Uint8Array(digest),
                                        ]
                                            .map((x) =>
                                                x.toString(16).padStart(2, '0')
                                            )
                                            .join(''),
                                        iterations: 100,
                                        actualImageBitmap: true,
                                        actualThreeTexture: true,
                                    };
                                } finally {
                                    bitmap.close();
                                    canvas.width = 1;
                                    canvas.height = 1;
                                    for (const t of [...parents, ...colors])
                                        t.dispose();
                                }
                            },
                            { variant, count, scope, pair }
                        );
                        rows.push(row);
                        group.push(row);
                    } finally {
                        await context.close();
                    }
                }
                assert.equal(group[0].outputSHA256, group[1].outputSHA256);
                assert.equal(group[0].checksum, group[1].checksum);
            }
    const median = (values) =>
        values.toSorted((a, b) => a - b)[Math.floor(values.length / 2)];
    const summaries = ['cache', 'snapshot'].flatMap((scope) =>
        [65, 105, 160].map((count) => {
            const summary = { scope, count, pairs: 5 };
            for (const metric of ['firstMs', 'warmP50Ms', 'warmP95Ms'])
                summary[metric] = {
                    old: median(
                        rows
                            .filter(
                                (r) =>
                                    r.variant === 'old' &&
                                    r.count === count &&
                                    r.scope === scope
                            )
                            .map((r) => r[metric])
                    ),
                    compact: median(
                        rows
                            .filter(
                                (r) =>
                                    r.variant === 'compact' &&
                                    r.count === count &&
                                    r.scope === scope
                            )
                            .map((r) => r[metric])
                    ),
                };
            return summary;
        })
    );
    assert.deepEqual(errors, []);
    fs.writeFileSync(
        root + '/browser.json',
        JSON.stringify(
            {
                browserVersion: browser.version(),
                rows,
                summaries,
                errors,
                freshContextPerVariant: true,
                freshBrowserProcessPerVariant: false,
                externalRequestsBlocked: true,
                actualImageBitmap: true,
                actualThreeTexture: true,
                syntheticMetadataOnly: true,
                trueColdAndroidReproduced: false,
                nativeObserverCostQualified: false,
                productPerformanceQualified: false,
            },
            null,
            2
        ) + '\n',
        { flag: 'wx' }
    );
    console.log(JSON.stringify(summaries));
} finally {
    await browser?.close();
    server.closeAllConnections();
    await new Promise((r) => server.close(r));
}
