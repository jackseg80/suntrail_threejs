import fs from 'node:fs';
import http from 'node:http';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { chromium } from 'playwright';
const root = 'outputs/progressive-terrain/normal-flat-cache-local-2026-10-17';
const hash = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex');
const save = (name, value) =>
    fs.writeFileSync(
        root + '/' + name + '.json',
        JSON.stringify(value, null, 2) + '\n',
        { flag: 'wx' }
    );
const donor =
    'outputs/progressive-terrain/normal-reference-3d-content-local-2026-10-13/pilot/run-1/';
const specs = [
    ['observed-2d-65', 1],
    ['observed-3d-120', 4],
].map(([label, n]) => {
    const file = donor + 'reference-raw-snapshot-' + n + '.json',
        bytes = fs.readFileSync(file);
    return {
        label,
        cache: JSON.parse(bytes).raw.cache,
        file,
        sha256: hash(bytes),
    };
});
for (const size of [160, 512]) {
    const cache = structuredClone(specs[1].cache),
        rows = cache.entries;
    cache.entries = Array.from({ length: size }, (_, i) => ({
        ...structuredClone(rows[i % rows.length]),
        key: 'stress-' + i,
        pinned: false,
    }));
    cache.pinnedKeys = [];
    specs.push({
        label: 'synthetic-bound-' + size,
        cache,
        file: null,
        sha256: null,
    });
}
const proof = await build({
    entryPoints: [root + '/browser-entry.mjs'],
    bundle: true,
    minify: true,
    platform: 'browser',
    format: 'esm',
    target: 'es2022',
    outfile: root + '/browser-bundle.mjs',
    metafile: true,
});
const bundle = fs.readFileSync(root + '/browser-bundle.mjs');
save('bundle-proof', {
    sha256: hash(bundle),
    sources: Object.keys(proof.metafile.inputs).map((file) => ({
        file,
        sha256: hash(fs.readFileSync(file)),
    })),
    node: process.version,
    noNewDependency: true,
});
const server = http.createServer((req, res) => {
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
    if (req.url === '/bundle.mjs') {
        res.setHeader('Content-Type', 'application/javascript');
        res.end(bundle);
    } else if (req.url === '/') {
        res.setHeader('Content-Type', 'text/html');
        res.end('<!doctype html><title>Local flat cache study</title>');
    } else {
        res.writeHead(404);
        res.end();
    }
});
let browser;
const results = [],
    errors = [];
let contextsClosed = 0;
try {
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const base = 'http://127.0.0.1:' + server.address().port;
    browser = await chromium.launch({ headless: true });
    for (const spec of specs)
        for (const kind of ['bitmap', 'html-canvas', 'offscreen-canvas'])
            for (let pair = 0; pair < 5; pair++)
                for (const variant of pair % 2
                    ? ['flat', 'old']
                    : ['old', 'flat']) {
                    const context = await browser.newContext({
                        serviceWorkers: 'block',
                    });
                    try {
                        await context.route('**/*', (route) =>
                            route
                                .request()
                                .url()
                                .startsWith(base + '/')
                                ? route.continue()
                                : route.abort()
                        );
                        const page = await context.newPage();
                        page.on('pageerror', (e) => errors.push(String(e)));
                        await page.goto(base);
                        const value = await page.evaluate(
                            async ({ cache, kind, variant }) => {
                                if (!crossOriginIsolated)
                                    throw Error('Precision context missing');
                                const { measure } = await import('/bundle.mjs');
                                return measure(cache, kind, variant);
                            },
                            { cache: spec.cache, kind, variant }
                        );
                        const { canonical, ...metrics } = value;
                        results.push({
                            label: spec.label,
                            kind,
                            pair,
                            variant,
                            ...metrics,
                            canonicalSHA256: hash(canonical),
                        });
                    } finally {
                        await context.close();
                        contextsClosed++;
                    }
                }
    assert.equal(results.length, 120);
    assert.equal(contextsClosed, 120);
    assert.deepEqual(errors, []);
    const median = (xs) =>
        [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
    const summary = specs.flatMap((spec) =>
        ['bitmap', 'html-canvas', 'offscreen-canvas'].map((kind) => {
            const side = (variant) => {
                const rows = results.filter(
                    (r) =>
                        r.label === spec.label &&
                        r.kind === kind &&
                        r.variant === variant
                );
                return {
                    coldMedianMs: median(rows.map((r) => r.coldMs)),
                    coldMaxMs: Math.max(...rows.map((r) => r.coldMs)),
                    hotMedianMs: median(rows.flatMap((r) => r.hotMs)),
                    serializeMedianMs: median(rows.map((r) => r.serializeMs)),
                    decodeMedianMs: median(rows.map((r) => r.decodeMs)),
                    jsonBytes: rows[0].jsonBytes,
                };
            };
            const selected = results.filter(
                (r) => r.label === spec.label && r.kind === kind
            );
            assert.equal(
                new Set(selected.map((r) => r.canonicalSHA256)).size,
                1
            );
            const old = side('old'),
                flat = side('flat');
            return {
                label: spec.label,
                kind,
                old,
                flat,
                coldRatio: old.coldMedianMs
                    ? flat.coldMedianMs / old.coldMedianMs
                    : null,
                hotRatio: old.hotMedianMs
                    ? flat.hotMedianMs / old.hotMedianMs
                    : null,
                localCriterionPassed:
                    flat.coldMedianMs <= old.coldMedianMs &&
                    flat.hotMedianMs <= old.hotMedianMs,
            };
        })
    );
    const observed = summary.filter((s) => s.label.startsWith('observed-'));
    const selectedForIntegration = observed.every(
        (s) => s.localCriterionPassed
    );
    save('browser', {
        at: new Date().toISOString(),
        fixtures: specs.map(({ cache, ...s }) => ({
            ...s,
            rows: cache.entries.length,
            imageSharingSynthetic: true,
            rasterPixelsNotReconstructed: true,
        })),
        results,
        summary,
        errors,
        contextsClosed,
        browserVersion: browser.version(),
        selectedForIntegration,
        contractCriterion:
            'No cold or repeated median regression in each of six observed shape/classes',
        phoneAccess: false,
        nativeCostQualified: false,
        fullSnapshotCostQualified: false,
        performanceQualified: false,
        newAPK: false,
    });
    console.log(
        JSON.stringify({
            contexts: results.length,
            selectedForIntegration,
            observed: observed.map((s) => ({
                label: s.label,
                kind: s.kind,
                coldRatio: s.coldRatio,
                hotRatio: s.hotRatio,
                jsonRatio: s.flat.jsonBytes / s.old.jsonBytes,
            })),
        })
    );
} finally {
    if (browser) await browser.close();
    if (server.listening) await new Promise((resolve) => server.close(resolve));
}
