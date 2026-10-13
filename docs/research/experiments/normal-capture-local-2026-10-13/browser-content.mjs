import fs from 'node:fs';
import http from 'node:http';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { main, root } from './assembly.mjs';
const allowed = {
    '/capture.mjs': root + '/capture.mjs',
    '/snapshot.mjs': root + '/snapshot.mjs',
    '/decode.mjs': root + '/decode.mjs',
    '/content.mjs': root + '/content.mjs',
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
        res.end('<!doctype html><title>Local raw content checks</title>');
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
    const context = await browser.newContext({ serviceWorkers: 'block' }),
        page = await context.newPage(),
        errors = [];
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
    const result = await page.evaluate(async () => {
        const THREE = await import('/three.module.js'),
            { cacheManifest } = await import('/capture.mjs'),
            { instrumentedSnapshot } = await import('/snapshot.mjs'),
            { decodeSnapshot, decodeFingerprint } = await import('/decode.mjs'),
            { fingerprintResidence, admitContentPair } =
                await import('/content.mjs');
        const canvas = new OffscreenCanvas(2, 2),
            ctx = canvas.getContext('2d');
        ctx.fillStyle = 'rgb(17,34,51)';
        ctx.fillRect(0, 0, 2, 2);
        const bitmap = await createImageBitmap(canvas),
            textures = [];
        const checks = [];
        function ok(condition, label) {
            if (!condition) throw Error(label);
            checks.push(label);
        }
        const digest = async (bytes) =>
            [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))]
                .map((b) => b.toString(16).padStart(2, '0'))
                .join('');
        function fixture() {
            const elev = new THREE.Texture(bitmap),
                color = new THREE.Texture(bitmap),
                normal = new THREE.DataTexture(
                    new Uint8Array(8),
                    2,
                    2,
                    THREE.RGFormat
                ),
                row = {
                    elev,
                    color,
                    overlay: color,
                    normal,
                    pixelData: new Uint8Array([1, 2, 3, 4]),
                };
            textures.push(elev, color, normal);
            const rows = new Map([['visible', row]]),
                pins = new Set(['visible']);
            const snapshot = () =>
                instrumentedSnapshot(
                    {
                        cache: () => cacheManifest(rows.entries(), pins),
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
            return { rows, row, snapshot };
        }
        const run = async (f) =>
            decodeFingerprint(
                JSON.parse(
                    JSON.stringify(
                        await fingerprintResidence(
                            () => f.rows.entries(),
                            f.snapshot
                        )
                    )
                )
            );
        const samples = (f) =>
            [1, 501, 1001].map((atMs) => ({
                ...decodeSnapshot(f.snapshot()),
                atMs,
            }));
        try {
            const a = fixture(),
                b = fixture(),
                ra = await run(a),
                rb = await run(b);
            const expected = new Uint8Array(
                Array.from({ length: 4 }, () => [17, 34, 51, 255]).flat()
            );
            ok(
                ra.entries[0].elev.sha256 === (await digest(expected)) &&
                    ra.hashedResources === 2 &&
                    ra.entries[0].color.imageAlias === 'visible:elev' &&
                    admitContentPair(ra, rb, samples(a), samples(b))
                        .contentMatched,
                'exact bitmap pixels and complete host admission'
            );
            b.row.pixelData[0]++;
            ok(
                !admitContentPair(ra, await run(b), samples(a), samples(b))
                    .contentMatched,
                'equal-size CPU mutation rejected across pair'
            );
            const f = fixture();
            let rejected = false;
            try {
                await fingerprintResidence(() => f.rows.entries(), f.snapshot, {
                    digest: async (bytes) => {
                        const h = await digest(bytes);
                        f.row.elev.image = { width: 2, height: 2 };
                        return h;
                    },
                });
            } catch (e) {
                rejected = /changed|replaced/.test(e.message);
            }
            ok(
                rejected && bitmap.width === 2,
                'resident image replacement rejected; original bitmap remains open'
            );
            return {
                checks,
                actualImageBitmap: true,
                actualThreeTexture: true,
                deterministicCaptureClock: true,
                nativeQualified: false,
                productPerformanceQualified: false,
            };
        } finally {
            bitmap.close();
            canvas.width = canvas.height = 1;
            for (const t of textures) t.dispose();
        }
    });
    assert.deepEqual(errors, []);
    assert.equal(result.checks.length, 3);
    fs.writeFileSync(
        root + '/browser-content.json',
        JSON.stringify(
            {
                ...result,
                errors,
                browserVersion: browser.version(),
                externalRequestsBlocked: true,
            },
            null,
            2
        ) + '\n',
        { flag: 'wx' }
    );
    console.log(JSON.stringify(result));
    await context.close();
} finally {
    await browser?.close();
    server.closeAllConnections();
    await new Promise((r) => server.close(r));
}
