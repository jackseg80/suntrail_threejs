import fs from 'node:fs';
import http from 'node:http';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { main, root } from './assembly.mjs';
const raw =
        main + '/outputs/progressive-terrain/normal-capture-local-2026-10-13',
    old =
        main +
        '/outputs/progressive-terrain/normal-canvas-content-local-2026-10-13';
const allowed = {
    '/content.mjs': root + '/content.mjs',
    '/reader.mjs': root + '/reader.mjs',
    '/sync-sha.mjs': root + '/sync-browser.mjs',
    '/old/content.mjs': old + '/content.mjs',
    '/old/reader.mjs': old + '/reader.mjs',
    '/capture.mjs': raw + '/capture.mjs',
    '/snapshot.mjs': raw + '/snapshot.mjs',
    '/normal-residency-local-2026-10-12/residency.mjs':
        main +
        '/outputs/progressive-terrain/normal-residency-local-2026-10-12/residency.mjs',
    '/three.module.js': main + '/node_modules/three/build/three.module.min.js',
    '/three.core.min.js': main + '/node_modules/three/build/three.core.min.js',
};
const server = http.createServer((req, res) => {
    if (allowed[req.url]) {
        res.setHeader('content-type', 'application/javascript');
        res.end(fs.readFileSync(allowed[req.url]));
    } else if (req.url === '/') {
        res.setHeader('content-type', 'text/html');
        res.end('<!doctype html><title>Compact witness local cost</title>');
    } else {
        res.writeHead(404);
        res.end();
    }
});
let browser;
const rows = [],
    errors = [];
try {
    await new Promise((r) => server.listen(0, '127.0.0.1', r));
    const base = 'http://127.0.0.1:' + server.address().port;
    browser = await chromium.launch({ headless: true });
    for (const count of [16, 65, 120, 160])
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
                        async ({ count, variant, pair }) => {
                            const THREE = await import('/three.module.js'),
                                { cacheManifest } =
                                    await import('/capture.mjs'),
                                { instrumentedSnapshot } =
                                    await import('/snapshot.mjs'),
                                { fingerprintResidence } = await import(
                                    variant === 'old'
                                        ? '/old/content.mjs'
                                        : '/content.mjs'
                                );
                            const map = new Map(),
                                pins = new Set(['k0']),
                                canvases = [],
                                textures = [];
                            for (let i = 0; i < count; i++) {
                                const c = document.createElement('canvas');
                                c.width = c.height = 256;
                                const ctx = c.getContext('2d');
                                ctx.fillStyle = i % 2 ? '#c8dde3' : '#537b91';
                                ctx.fillRect(0, 0, 256, 256);
                                canvases.push(c);
                                const elev = new THREE.CanvasTexture(c),
                                    color = new THREE.CanvasTexture(c);
                                textures.push(elev, color);
                                map.set('k' + i, {
                                    elev,
                                    color,
                                    overlay: null,
                                    normal: null,
                                    pixelData:
                                        i === 0
                                            ? new Uint8Array([1, 2, 3, 4])
                                            : null,
                                });
                            }
                            const snapshot = () =>
                                instrumentedSnapshot(
                                    {
                                        cache: () =>
                                            cacheManifest(map.entries(), pins),
                                        active: new Map([
                                            [
                                                't',
                                                {
                                                    key: 't',
                                                    cacheKey: 'k0',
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
                            const started = performance.now();
                            try {
                                const output = await fingerprintResidence(
                                        () => map.entries(),
                                        snapshot
                                    ),
                                    elapsedMs = performance.now() - started;
                                const sha256 = [
                                    ...new Uint8Array(
                                        await crypto.subtle.digest(
                                            'SHA-256',
                                            new TextEncoder().encode(
                                                JSON.stringify(output.entries)
                                            )
                                        )
                                    ),
                                ]
                                    .map((b) => b.toString(16).padStart(2, '0'))
                                    .join('');
                                return {
                                    variant,
                                    count,
                                    pair,
                                    complete: true,
                                    elapsedMs,
                                    entrySHA256: sha256,
                                    mutableWitnessBytes:
                                        output.mutableWitnessBytes,
                                    mutableFinalPassMs:
                                        output.mutableVerificationMs ?? null,
                                    mutableSyncHashMs:
                                        output.mutableSyncHashMs ?? null,
                                    initialAndVerificationBytes:
                                        output.hashedBytes,
                                    verificationBytes:
                                        output.mutableVerificationBytes ?? 0,
                                    logicalPeakScratchBytes:
                                        output.peakLiveScratchBytes,
                                    mutableChecks: output.mutableCanvasRechecks,
                                };
                            } catch (e) {
                                return {
                                    variant,
                                    count,
                                    pair,
                                    complete: false,
                                    elapsedMs: performance.now() - started,
                                    failure: e.message,
                                };
                            } finally {
                                map.clear();
                                pins.clear();
                                for (const c of canvases)
                                    c.width = c.height = 1;
                                for (const t of textures) t.dispose();
                            }
                        },
                        { count, variant, pair }
                    );
                    rows.push(row);
                    group.push(row);
                } finally {
                    await context.close();
                }
            }
            if (count === 16) {
                assert(group.every((r) => r.complete));
                assert.equal(group[0].entrySHA256, group[1].entrySHA256);
            } else {
                assert(group.find((r) => r.variant === 'compact').complete);
                assert.equal(
                    group.find((r) => r.variant === 'old').failure,
                    'Mutable canvas witness 4MiB bound exceeded'
                );
            }
        }
    assert.deepEqual(errors, []);
    const median = (v) => v.toSorted((a, b) => a - b)[Math.floor(v.length / 2)];
    const summaries = [16, 65, 120, 160].map((count) => {
        const compact = rows.filter(
                (r) => r.count === count && r.variant === 'compact'
            ),
            old = rows.filter((r) => r.count === count && r.variant === 'old');
        return {
            count,
            pairs: 5,
            compactComplete: compact.length,
            oldComplete: old.filter((r) => r.complete).length,
            compactWholeMedianMs: median(compact.map((r) => r.elapsedMs)),
            compactFinalPassMedianMs: median(
                compact.map((r) => r.mutableFinalPassMs)
            ),
            compactSyncHashMedianMs: median(
                compact.map((r) => r.mutableSyncHashMs)
            ),
            compactWitnessBytes: compact[0].mutableWitnessBytes,
            compactLogicalScratchBytes: compact[0].logicalPeakScratchBytes,
            oldWholeMedianMs:
                count === 16 ? median(old.map((r) => r.elapsedMs)) : null,
            oldLogicalScratchBytes:
                count === 16 ? old[0].logicalPeakScratchBytes : null,
            wholeComparisonValid: count === 16,
        };
    });
    fs.writeFileSync(
        root + '/benchmark.json',
        JSON.stringify(
            {
                rows,
                summaries,
                errors,
                browserVersion: browser.version(),
                freshContextPerVariant: true,
                sharedBrowserProcess: true,
                firstCallOnly: true,
                syntheticResidentCanvases: true,
                deterministicCaptureClock: true,
                externalRequestsBlocked: true,
                nativeQualified: false,
                physicalMemoryMeasured: false,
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
