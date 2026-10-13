import fs from 'node:fs';
import http from 'node:http';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { main, root } from './assembly.mjs';
const previous =
    main + '/outputs/progressive-terrain/normal-capture-local-2026-10-13';
const allowed = {
    '/content.mjs': root + '/content.mjs',
    '/reader.mjs': root + '/reader.mjs',
    '/sync-sha.mjs': root + '/sync-browser.mjs',
    '/capture.mjs': previous + '/capture.mjs',
    '/snapshot.mjs': previous + '/snapshot.mjs',
    '/decode.mjs': previous + '/decode.mjs',
    '/normal-residency-local-2026-10-12/residency.mjs':
        main +
        '/outputs/progressive-terrain/normal-residency-local-2026-10-12/residency.mjs',
    '/three.module.js': main + '/node_modules/three/build/three.module.min.js',
    '/three.core.min.js': main + '/node_modules/three/build/three.core.min.js',
};
const server = http.createServer((req, res) => {
    const file = allowed[req.url];
    if (file) {
        res.setHeader('content-type', 'application/javascript');
        res.end(fs.readFileSync(file));
    } else if (req.url === '/') {
        res.setHeader('content-type', 'text/html');
        res.end('<!doctype html><title>Canvas diagnostic checks</title>');
    } else {
        res.writeHead(404);
        res.end();
    }
});
let browser;
try {
    await new Promise((r) => server.listen(0, '127.0.0.1', r));
    const base = 'http://127.0.0.1:' + server.address().port;
    browser = await chromium.launch({ headless: true });
    const results = [];
    for (const variant of ['reference', 'candidate']) {
        const context = await browser.newContext({ serviceWorkers: 'block' }),
            page = await context.newPage(),
            errors = [];
        try {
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
            const result = await page.evaluate(async (variant) => {
                const THREE = await import('/three.module.js'),
                    { bitmapReader, rasterKind } = await import('/reader.mjs'),
                    { fingerprintResidence, admitContentPair } =
                        await import('/content.mjs'),
                    { cacheManifest } = await import('/capture.mjs'),
                    { instrumentedSnapshot } = await import('/snapshot.mjs'),
                    { decodeSnapshot, decodeFingerprint } =
                        await import('/decode.mjs');
                const checks = [],
                    bitmaps = [],
                    canvases = [],
                    textures = [];
                const ok = (value, name) => {
                    if (!value) throw Error(name);
                    checks.push(name);
                };
                const digest = async (bytes) =>
                    [
                        ...new Uint8Array(
                            await crypto.subtle.digest('SHA-256', bytes)
                        ),
                    ]
                        .map((b) => b.toString(16).padStart(2, '0'))
                        .join('');
                const expected = new Uint8Array(
                    Array.from({ length: 4 }, () => [17, 34, 51, 255]).flat()
                );
                function canvas(kind, width = 2, height = 2, empty = false) {
                    const c =
                        kind === 'html-canvas'
                            ? document.createElement('canvas')
                            : new OffscreenCanvas(width, height);
                    c.width = width;
                    c.height = height;
                    canvases.push(c);
                    const ctx = c.getContext('2d');
                    if (!empty) {
                        ctx.fillStyle = 'rgb(17,34,51)';
                        ctx.fillRect(0, 0, width, height);
                    }
                    return c;
                }
                async function owner(kind) {
                    const c = canvas(kind);
                    if (kind === 'image-bitmap') {
                        const b = await createImageBitmap(c);
                        bitmaps.push(b);
                        return b;
                    }
                    return c;
                }
                function fixture(image) {
                    const elev = new THREE.Texture(image),
                        color = new THREE.Texture(image),
                        normal =
                            variant === 'candidate'
                                ? new THREE.DataTexture(
                                      new Uint8Array(8),
                                      2,
                                      2,
                                      THREE.RGFormat
                                  )
                                : new THREE.Texture(image);
                    textures.push(elev, color, normal);
                    const row = {
                        elev,
                        color,
                        overlay: color,
                        normal,
                        pixelData: new Uint8Array([1, 2, 3, 4]),
                    };
                    const rows = new Map([['visible', row]]),
                        pins = new Set(['visible']);
                    const snapshot = () =>
                        instrumentedSnapshot(
                            {
                                cache: () =>
                                    cacheManifest(rows.entries(), pins),
                                active: new Map([
                                    [
                                        't',
                                        {
                                            key: 't',
                                            cacheKey: 'visible',
                                            status: 'loaded',
                                            zoom: 14,
                                        },
                                    ],
                                ]),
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
                                    IS_2D_MODE: false,
                                    isProcessingTiles: false,
                                    PERFORMANCE_PRESET: 'balanced',
                                    MAP_SOURCE: 'offline',
                                    RESOLUTION: 128,
                                    RANGE: 4,
                                    RELIEF_EXAGGERATION: 1,
                                    SHADOWS: true,
                                    ZOOM: 14,
                                    originTile: { x: 1, y: 1, z: 14 },
                                },
                            },
                            () => 1
                        );
                    return { row, rows, snapshot };
                }
                const samples = (f) =>
                    [1, 501, 1001].map((atMs) => ({
                        ...decodeSnapshot(f.snapshot()),
                        atMs,
                    }));
                const run = async (f, options = {}) =>
                    decodeFingerprint(
                        JSON.parse(
                            JSON.stringify(
                                await fingerprintResidence(
                                    () => f.rows.entries(),
                                    f.snapshot,
                                    options
                                )
                            )
                        )
                    );
                async function reject(fn, pattern, name) {
                    let error;
                    try {
                        await fn();
                    } catch (e) {
                        error = e;
                    }
                    ok(error && pattern.test(error.message), name);
                }
                try {
                    for (const kind of [
                        'image-bitmap',
                        'html-canvas',
                        'offscreen-canvas',
                    ]) {
                        const image = await owner(kind),
                            a = fixture(image),
                            b = fixture(await owner(kind)),
                            ra = await run(a),
                            rb = await run(b);
                        ok(
                            rasterKind(image) === kind &&
                                ra.rasterOwners[0].kind === kind &&
                                ra.entries[0].elev.sha256 ===
                                    (await digest(expected)),
                            kind + ': exact pixels and class'
                        );
                        ok(
                            ra.hashedResources === 2 &&
                                ra.entries[0].color.imageAlias ===
                                    'visible:elev' &&
                                ra.mutableCanvasRechecks ===
                                    (kind === 'image-bitmap' ? 0 : 1) &&
                                ra.mutableWitnessBytes ===
                                    (kind === 'image-bitmap' ? 0 : 32),
                            kind + ': deduplication and bounded witness'
                        );
                        ok(
                            admitContentPair(ra, rb, samples(a), samples(b))
                                .contentMatched,
                            kind + ': full canonical pair admitted'
                        );
                        b.row.pixelData[0]++;
                        ok(
                            !admitContentPair(
                                ra,
                                await run(b),
                                samples(a),
                                samples(b)
                            ).contentMatched,
                            kind + ': equal-size CPU difference rejected'
                        );
                        ok(
                            image.width === 2 && image.height === 2,
                            kind + ': resident owner preserved'
                        );
                    }
                    for (const kind of ['html-canvas', 'offscreen-canvas']) {
                        for (const at of [1, 2]) {
                            const image = await owner(kind),
                                f = fixture(image);
                            let hashes = 0;
                            await reject(
                                () =>
                                    run(f, {
                                        digest: async (bytes) => {
                                            const h = await digest(bytes);
                                            if (++hashes === at) {
                                                const ctx =
                                                    image.getContext('2d');
                                                ctx.fillStyle = 'red';
                                                ctx.fillRect(0, 0, 1, 1);
                                            }
                                            return h;
                                        },
                                    }),
                                /canvas pixels changed/,
                                kind +
                                    ': mutation during hash ' +
                                    at +
                                    ' rejected'
                            );
                        }
                        const image = await owner(kind),
                            f = fixture(image);
                        let resized = false;
                        await reject(
                            () =>
                                run(f, {
                                    digest: async (bytes) => {
                                        const h = await digest(bytes);
                                        if (!resized) {
                                            resized = true;
                                            image.width++;
                                        }
                                        return h;
                                    },
                                }),
                            /changed|replaced/,
                            kind + ': resize rejected'
                        );
                        const empty = fixture(canvas(kind, 2, 2, true));
                        const hashed = await run(empty);
                        ok(
                            hashed.entries[0].elev.sha256 ===
                                (await digest(new Uint8Array(16))),
                            kind + ': transparent empty fallback exact'
                        );
                    }
                    const bounded = fixture(canvas('html-canvas'));
                    await reject(
                        () => run(bounded, { byteBudget: 20 }),
                        /cumulative/,
                        'final verification bytes count toward cumulative budget'
                    );
                    let lastHash = false,
                        clockReads = 0;
                    await reject(
                        () =>
                            run(fixture(canvas('html-canvas')), {
                                digest: async (bytes) => {
                                    const h = await digest(bytes);
                                    if (bytes.length === 4) lastHash = true;
                                    return h;
                                },
                                now: () =>
                                    lastHash && ++clockReads > 4 ? 31001 : 0,
                            }),
                        /deadline/,
                        'synchronous final verification retains shared content deadline'
                    );
                    const missingMarkerFixture = fixture(canvas('html-canvas')),
                        withMarker = await run(missingMarkerFixture),
                        withoutMarker = structuredClone(withMarker);
                    delete withoutMarker.mutableWitnessRepresentation;
                    ok(
                        !admitContentPair(
                            withMarker,
                            withoutMarker,
                            samples(missingMarkerFixture),
                            samples(missingMarkerFixture)
                        ).contentMatched,
                        'old witness representation refused'
                    );
                    const samePixelsA = fixture(await owner('image-bitmap')),
                        samePixelsB = fixture(await owner('html-canvas'));
                    const kindsGate = admitContentPair(
                        await run(samePixelsA),
                        await run(samePixelsB),
                        samples(samePixelsA),
                        samples(samePixelsB)
                    );
                    ok(
                        !kindsGate.contentMatched &&
                            kindsGate.reasons.includes(
                                'pair:raster-owner-kind-mismatch'
                            ),
                        'equal pixels with different owner classes rejected'
                    );
                    const good = await run(samePixelsA),
                        bad = structuredClone(good);
                    bad.rasterOwners = [];
                    ok(
                        !admitContentPair(
                            good,
                            bad,
                            samples(samePixelsA),
                            samples(samePixelsA)
                        ).contentMatched,
                        'missing owner-kind list rejected'
                    );
                    const emptyFallback = document.createElement('canvas');
                    canvases.push(emptyFallback);
                    const emptyRow = fixture(emptyFallback),
                        emptyTexture = new THREE.CanvasTexture(emptyFallback);
                    textures.push(emptyTexture);
                    emptyRow.row.elev = emptyTexture;
                    const emptyResult = await run(emptyRow);
                    ok(
                        emptyFallback.width === 300 &&
                            emptyFallback.height === 150 &&
                            emptyResult.entries[0].elev.sha256 ===
                                (await digest(new Uint8Array(300 * 150 * 4))),
                        'product empty elevation fallback canvas exact'
                    );
                    const colorFallback = canvas('html-canvas', 256, 256),
                        fallbackCtx = colorFallback.getContext('2d');
                    fallbackCtx.fillStyle = '#c8dde3';
                    fallbackCtx.fillRect(0, 0, 256, 256);
                    const colorRow = fixture(colorFallback),
                        colorTexture = new THREE.CanvasTexture(colorFallback);
                    textures.push(colorTexture);
                    colorRow.row.color = colorTexture;
                    const colorResult = await run(colorRow),
                        fallbackExpected = new Uint8Array(256 * 256 * 4);
                    for (let i = 0; i < fallbackExpected.length; i += 4)
                        fallbackExpected.set([200, 221, 227, 255], i);
                    ok(
                        colorResult.entries[0].color.sha256 ===
                            (await digest(fallbackExpected)),
                        'product fallback color canvas exact'
                    );
                    const reader = bitmapReader();
                    for (const image of [
                        document.createElement('img'),
                        { width: 2, height: 2, getContext() {} },
                    ])
                        await reject(
                            () => reader.read(image),
                            /Unsupported.*\[object/,
                            'unsupported owner type reported'
                        );
                    await reject(
                        () => reader.read(canvas('html-canvas', 0, 1)),
                        /dimension/,
                        'zero size rejected'
                    );
                    await reject(
                        () =>
                            reader.read(canvas('offscreen-canvas', 1025, 1024)),
                        /dimension/,
                        'resource over 4MiB rejected'
                    );
                    reader.close();
                    for (const count of [16, 17, 120]) {
                        const f = fixture(canvas('html-canvas', 256, 256));
                        for (let i = 1; i < count; i++) {
                            const image = canvas('html-canvas', 256, 256),
                                a = new THREE.CanvasTexture(image),
                                b = new THREE.CanvasTexture(image);
                            textures.push(a, b);
                            f.rows.set('inactive-' + i, {
                                elev: a,
                                color: b,
                                overlay: null,
                                normal: null,
                                pixelData: null,
                            });
                        }
                        const out = await run(f);
                        ok(
                            out.mutableWitnessBytes === count * 32 &&
                                out.mutableCanvasRechecks === count &&
                                out.mutableVerificationBytes ===
                                    count * 256 * 256 * 4,
                            count +
                                ' canvases use compact witnesses and complete final verification'
                        );
                    }
                    const ctxProto =
                            OffscreenCanvasRenderingContext2D.prototype,
                        original = ctxProto.getImageData;
                    try {
                        ctxProto.getImageData = () => {
                            throw new DOMException(
                                'Read denied',
                                'SecurityError'
                            );
                        };
                        await reject(
                            () => run(fixture(canvas('html-canvas'))),
                            /Read denied/,
                            'unreadable canvas propagates error'
                        );
                    } finally {
                        ctxProto.getImageData = original;
                    }
                    const after = await run(fixture(canvas('html-canvas')));
                    ok(
                        after.complete,
                        'scratch cleanup permits fresh independent read'
                    );
                    return {
                        variant,
                        checks,
                        actualImageBitmap: true,
                        actualHTMLCanvas: true,
                        actualOffscreenCanvas: true,
                        actualThreeTextures: true,
                        deterministicCaptureClock: true,
                        nativeQualified: false,
                        performanceQualified: false,
                    };
                } finally {
                    for (const b of bitmaps) b.close();
                    for (const c of canvases) c.width = c.height = 1;
                    for (const t of textures) t.dispose();
                }
            }, variant);
            assert.deepEqual(errors, []);
            results.push({ ...result, errors });
            console.log(
                JSON.stringify({ variant, checks: result.checks.length })
            );
        } finally {
            await context.close();
        }
    }
    fs.writeFileSync(
        root + '/browser.json',
        JSON.stringify(
            {
                results,
                browserVersion: browser.version(),
                externalRequestsBlocked: true,
            },
            null,
            2
        ) + '\n',
        { flag: 'wx' }
    );
} finally {
    await browser?.close();
    server.closeAllConnections();
    await new Promise((r) => server.close(r));
}
