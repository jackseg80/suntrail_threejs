import fs from 'node:fs';
import http from 'node:http';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { chromium } from 'playwright';
const root = 'outputs/progressive-terrain/normal-dense-cache-local-2026-10-13';
const sha = (x) => crypto.createHash('sha256').update(x).digest('hex');
const donor =
    'outputs/progressive-terrain/normal-reference-3d-content-local-2026-10-13/pilot/run-1/';
const specs = [
    ['observed-2d-65', 1],
    ['observed-3d-120', 4],
].map(([label, n]) => {
    const file = donor + 'reference-raw-snapshot-' + n + '.json',
        bytes = fs.readFileSync(file),
        raw = JSON.parse(bytes).raw;
    return { label, raw, file, sha256: sha(bytes) };
});
for (const size of [160, 512]) {
    const raw = structuredClone(specs[1].raw),
        rows = raw.cache.entries;
    raw.cache.entries = Array.from({ length: size }, (_, i) => ({
        ...structuredClone(rows[i % rows.length]),
        key: 'stress-' + i,
        pinned: false,
    }));
    raw.cache.pinnedKeys = [];
    raw.active = [];
    raw.fading = [];
    specs.push({
        label: 'synthetic-bound-' + size,
        raw,
        file: null,
        sha256: null,
    });
}
const buildProof = await build({
    entryPoints: [root + '/browser-entry.mjs'],
    bundle: true,
    minify: true,
    format: 'esm',
    platform: 'browser',
    target: 'es2022',
    outfile: root + '/browser-bundle.mjs',
    metafile: true,
});
const bundle = fs.readFileSync(root + '/browser-bundle.mjs');
fs.writeFileSync(
    root + '/bundle-proof.json',
    JSON.stringify(
        {
            sha256: sha(bundle),
            sources: Object.keys(buildProof.metafile.inputs).map((file) => ({
                file,
                sha256: sha(fs.readFileSync(file)),
            })),
            nativeExecution: false,
        },
        null,
        2
    ),
    { flag: 'wx' }
);
const server = http.createServer((req, res) => {
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
    if (req.url === '/bundle.mjs') {
        res.setHeader('Content-Type', 'text/javascript');
        res.end(bundle);
    } else {
        res.setHeader('Content-Type', 'text/html');
        res.end('<!doctype html><title>Local snapshot benchmark</title>');
    }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ headless: true }),
    results = [],
    errors = [];
try {
    for (const spec of specs)
        for (const kind of ['bitmap', 'html-canvas', 'offscreen-canvas'])
            for (let pair = 0; pair < 5; pair++)
                for (const variant of pair % 2
                    ? ['candidate', 'old']
                    : ['old', 'candidate']) {
                    const context = await browser.newContext(),
                        page = await context.newPage();
                    page.on('pageerror', (e) => errors.push(String(e)));
                    try {
                        await page.goto(
                            'http://127.0.0.1:' + server.address().port
                        );
                        const value = await page.evaluate(
                            async ({ raw, kind, variant }) => {
                                if (!crossOriginIsolated)
                                    throw Error(
                                        'High precision isolated context required'
                                    );
                                const { fixture, capture, inflateSnapshot } =
                                        await import('/bundle.mjs'),
                                    f = await fixture(raw, kind),
                                    selectedInput =
                                        variant === 'old'
                                            ? f.previousInput
                                            : f.input,
                                    otherInput =
                                        variant === 'old'
                                            ? f.input
                                            : f.previousInput,
                                    run = () => {
                                        try {
                                            const value = capture(
                                                variant,
                                                selectedInput
                                            );
                                            return {
                                                ms: value.observerMs,
                                                value,
                                            };
                                        } catch (e) {
                                            if (
                                                e.details?.code !==
                                                'RESIDENCE_BUDGET'
                                            )
                                                throw e;
                                            return {
                                                ms: e.details.elapsedMs,
                                                refused: true,
                                            };
                                        }
                                    };
                                try {
                                    const cold = run();
                                    // First measured call occurs before any full-snapshot correctness probe.
                                    const normalize = (v) => {
                                        const copy =
                                            v.schema === 3
                                                ? inflateSnapshot(v)
                                                : structuredClone(v);
                                        delete copy.atMs;
                                        delete copy.observerMs;
                                        return JSON.stringify(copy);
                                    };
                                    const exact = capture(
                                            variant,
                                            selectedInput,
                                            () => 0
                                        ),
                                        other = capture(
                                            variant === 'old'
                                                ? 'candidate'
                                                : 'old',
                                            otherInput,
                                            () => 0
                                        );
                                    if (normalize(exact) !== normalize(other))
                                        throw Error('Complete output mismatch');
                                    for (let i = 0; i < 20; i++) run();
                                    const hot = [],
                                        refusals = [];
                                    let sink = 0;
                                    for (let batch = 0; batch < 5; batch++) {
                                        let refused = 0;
                                        const at = performance.now();
                                        for (let i = 0; i < 100; i++) {
                                            const x = run();
                                            sink += x.ms;
                                            if (x.refused) refused++;
                                        }
                                        hot.push(
                                            (performance.now() - at) / 100
                                        );
                                        refusals.push(refused);
                                    }
                                    return {
                                        coldMs: cold.ms,
                                        coldRefused: !!cold.refused,
                                        hotMs: hot,
                                        hotRefusals: refusals,
                                        rows: f.rows,
                                        uniqueTextures: f.uniqueTextures,
                                        sink,
                                        fullOutputCompared: true,
                                    };
                                } finally {
                                    f.dispose();
                                }
                            },
                            { raw: spec.raw, kind, variant }
                        );
                        results.push({
                            label: spec.label,
                            kind,
                            pair,
                            variant,
                            ...value,
                        });
                    } finally {
                        await context.close();
                    }
                }
    assert.deepEqual(errors, []);
    assert.equal(results.length, 120);
    const median = (values) => {
        const v = [...values].sort((a, b) => a - b);
        return v[Math.floor(v.length / 2)];
    };
    const summary = specs.flatMap((s) =>
        ['bitmap', 'html-canvas', 'offscreen-canvas'].map((kind) => {
            const side = (variant) => {
                const rows = results.filter(
                    (r) =>
                        r.label === s.label &&
                        r.kind === kind &&
                        r.variant === variant
                );
                return {
                    coldMedianMs: median(rows.map((v) => v.coldMs)),
                    coldMaxMs: Math.max(...rows.map((v) => v.coldMs)),
                    coldRefusals: rows.filter((v) => v.coldRefused).length,
                    hotMedianMs: median(rows.flatMap((v) => v.hotMs)),
                    hotRefusals: rows
                        .flatMap((v) => v.hotRefusals)
                        .reduce((n, x) => n + x, 0),
                };
            };
            const old = side('old'),
                candidate = side('candidate');
            return {
                label: s.label,
                kind,
                old,
                candidate,
                coldRatio: candidate.coldMedianMs / old.coldMedianMs,
                hotRatio: candidate.hotMedianMs / old.hotMedianMs,
            };
        })
    );
    const report = {
        at: new Date().toISOString(),
        fixtures: specs.map(({ raw, ...s }) => ({
            ...s,
            rows: raw.cache.entries.length,
            active: raw.active.length,
            rasterPixelsNotReconstructed: true,
            imageSharingSynthetic: true,
        })),
        results,
        summary,
        errors,
        checks: {
            freshContextEachFirstCall: true,
            noSnapshotWarmupBeforeCold: true,
            fiveAlternatingPairsPerCase: true,
            realBitmapAndCanvasObjects: true,
            minifiedHelpers: true,
            fullOutputPreserved: true,
            unchanged5msBudget: true,
        },
        phoneAccess: false,
        nativeCostQualified: false,
        newAPK: false,
    };
    fs.writeFileSync(root + '/browser.json', JSON.stringify(report, null, 2), {
        flag: 'wx',
    });
    console.log(JSON.stringify({ cases: results.length, summary }));
} finally {
    await browser.close();
    await new Promise((r) => server.close(r));
}
