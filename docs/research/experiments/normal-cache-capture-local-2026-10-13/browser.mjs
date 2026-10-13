import fs from 'node:fs';
import http from 'node:http';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { build } from 'esbuild';
import { chromium } from 'playwright';
import { main, root } from './assembly.mjs';
const save = (name, value) => {
    const file = root + '/' + name + '.json',
        text = JSON.stringify(value, null, 2) + '\n';
    if (
        ['fixture-inputs', 'bundle-old', 'bundle-candidate'].includes(name) &&
        fs.existsSync(file)
    ) {
        assert.equal(fs.readFileSync(file, 'utf8'), text);
        return;
    }
    fs.writeFileSync(file, text, { flag: 'wx' });
};
const hash = (b) => crypto.createHash('sha256').update(b).digest('hex');
const donor =
    main +
    '/outputs/progressive-terrain/normal-canvas-apks-prepared-2026-10-13/pilot/run-1';
const inputs = [1, 4].map((i) => {
    const file = donor + '/reference-raw-snapshot-' + i + '.json';
    return {
        file,
        sha256: hash(fs.readFileSync(file)),
        cache: JSON.parse(fs.readFileSync(file)).raw.cache,
    };
});
save(
    'fixture-inputs',
    inputs.map(({ file, sha256, cache }) => ({
        file,
        sha256,
        rows: cache.entries.length,
        textureClassesNotKnown: true,
        pixelContentNotReconstructed: true,
    }))
);
for (const variant of ['old', 'candidate']) {
    const entry =
        variant === 'old'
            ? main +
              '/outputs/progressive-terrain/normal-capture-local-2026-10-13/capture.mjs'
            : root + '/capture.mjs';
    const result = await build({
        entryPoints: [entry],
        bundle: true,
        minify: true,
        platform: 'browser',
        format: 'esm',
        target: 'es2022',
        outfile: root + '/capture-' + variant + '-browser.mjs',
        metafile: true,
    });
    save('bundle-' + variant, {
        inputSHA256: hash(fs.readFileSync(entry)),
        outputSHA256: hash(
            fs.readFileSync(root + '/capture-' + variant + '-browser.mjs')
        ),
        metafile: result.metafile,
    });
}
const allowed = {
    '/old.mjs': root + '/capture-old-browser.mjs',
    '/candidate.mjs': root + '/capture-candidate-browser.mjs',
    '/decode.mjs':
        main +
        '/outputs/progressive-terrain/normal-capture-local-2026-10-13/decode.mjs',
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
        res.end('<!doctype html><title>Cache capture local benchmark</title>');
    } else {
        res.writeHead(404);
        res.end();
    }
});
let browser;
const errors = [],
    results = [],
    profiles = [];
try {
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const base = 'http://127.0.0.1:' + server.address().port;
    browser = await chromium.launch({ headless: true });
    const extension = process.argv.includes('--canvas-owner-extension');
    const specs = extension
        ? ['html-canvas', 'offscreen-canvas'].flatMap((ownerKind) =>
              inputs.map(({ cache }) => ({
                  label:
                      'observed-layout-' +
                      cache.entries.length +
                      '-' +
                      ownerKind,
                  ownerKind,
                  cache,
              }))
          )
        : [
              { label: 'observed-2d-65', cache: inputs[0].cache },
              { label: 'observed-3d-120', cache: inputs[1].cache },
              { label: 'synthetic-160-shared', count: 160, shared: true },
              { label: 'synthetic-160-unique', count: 160, shared: false },
              { label: 'synthetic-512-shared', count: 512, shared: true },
              { label: 'synthetic-512-unique', count: 512, shared: false },
          ];
    for (const spec of specs)
        for (let pair = 1; pair <= 5; pair++)
            for (const variant of pair % 2
                ? ['old', 'candidate']
                : ['candidate', 'old']) {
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
                        async ({ spec, variant, pair }) => {
                            const THREE = await import('/three.module.js'),
                                { cacheManifest } = await import(
                                    '/' + variant + '.mjs'
                                );
                            const maps = new Map(),
                                pins = new Set(),
                                bitmaps = new Map(),
                                owners = new Map(),
                                cpu = new Map();
                            const bitmap = async (w, h) => {
                                const key = w + 'x' + h;
                                if (!bitmaps.has(key)) {
                                    const canvas =
                                        spec.ownerKind === 'html-canvas'
                                            ? document.createElement('canvas')
                                            : new OffscreenCanvas(w, h);
                                    canvas.width = w;
                                    canvas.height = h;
                                    const ctx = canvas.getContext('2d');
                                    if (!ctx)
                                        throw Error(
                                            'Canvas context unavailable'
                                        );
                                    ctx.clearRect(0, 0, w, h);
                                    bitmaps.set(
                                        key,
                                        spec.ownerKind
                                            ? canvas
                                            : await createImageBitmap(canvas)
                                    );
                                }
                                return bitmaps.get(key);
                            };
                            if (spec.cache) {
                                for (const row of spec.cache.entries) {
                                    const data = { pixelData: null };
                                    if (row.pixelDataBytes) {
                                        if (!cpu.has(row.pixelDataBytes))
                                            cpu.set(
                                                row.pixelDataBytes,
                                                new Uint8Array(
                                                    row.pixelDataBytes
                                                )
                                            );
                                        data.pixelData = cpu.get(
                                            row.pixelDataBytes
                                        );
                                    }
                                    for (const slot of [
                                        'elev',
                                        'color',
                                        'overlay',
                                        'normal',
                                    ]) {
                                        const d = row[slot];
                                        if (!d) {
                                            data[slot] = null;
                                            continue;
                                        }
                                        if (!owners.has(d.id)) {
                                            const t = d.dataTexture
                                                ? new THREE.DataTexture(
                                                      new Uint8Array(
                                                          d.dataBytes
                                                      ),
                                                      d.width,
                                                      d.height,
                                                      d.format,
                                                      d.type
                                                  )
                                                : new THREE.Texture(
                                                      await bitmap(
                                                          d.width,
                                                          d.height
                                                      )
                                                  );
                                            t.format = d.format;
                                            t.type = d.type;
                                            owners.set(d.id, t);
                                        }
                                        data[slot] = owners.get(d.id);
                                    }
                                    maps.set(row.key, data);
                                    if (row.pinned) pins.add(row.key);
                                }
                            } else {
                                const image = await bitmap(256, 256),
                                    shared = Array.from(
                                        { length: 4 },
                                        () => new THREE.Texture(image)
                                    );
                                for (let i = 0; i < spec.count; i++) {
                                    const textures = spec.shared
                                        ? shared
                                        : Array.from(
                                              { length: 4 },
                                              () => new THREE.Texture(image)
                                          );
                                    maps.set('k' + i, {
                                        elev: textures[0],
                                        color: textures[1],
                                        overlay: textures[2],
                                        normal: textures[3],
                                        pixelData: null,
                                    });
                                    if (i < 60) pins.add('k' + i);
                                }
                            }
                            let sink = 0;
                            const invoke = () => {
                                const value = cacheManifest(
                                    maps.entries(),
                                    pins
                                );
                                sink +=
                                    value.entries.length +
                                    value.entries[0].color.width;
                                return value;
                            };
                            const start = performance.now(),
                                first = invoke(),
                                coldMs = performance.now() - start;
                            for (let i = 0; i < 20; i++) invoke();
                            const hotBatchMs = [];
                            for (let i = 0; i < 9; i++) {
                                const at = performance.now();
                                for (let j = 0; j < 100; j++) invoke();
                                hotBatchMs.push(performance.now() - at);
                            }
                            const { decodeCache } = await import('/decode.mjs'),
                                old = await import('/old.mjs');
                            const original = old.cacheManifest(
                                    maps.entries(),
                                    pins
                                ),
                                canonical = decodeCache(first);
                            if (
                                JSON.stringify(first) !==
                                JSON.stringify(original)
                            )
                                throw Error('Raw descriptor mismatch');
                            if (
                                spec.cache &&
                                JSON.stringify(first) !==
                                    JSON.stringify(spec.cache)
                            )
                                throw Error(
                                    'Observed cache metadata reconstruction mismatch'
                                );
                            if (
                                canonical.lru.join('|') !==
                                [...maps.keys()].join('|')
                            )
                                throw Error('LRU mismatch');
                            if (
                                first.entries[0].elev === first.entries[0].color
                            )
                                throw Error('Descriptor owners deduplicated');
                            globalThis.profileCapture = invoke;
                            globalThis.disposeFixture = () => {
                                for (const b of bitmaps.values()) b.close?.();
                            };
                            return {
                                label: spec.label,
                                ownerKind: spec.ownerKind ?? 'image-bitmap',
                                variant,
                                pair,
                                rows: maps.size,
                                descriptors: first.entries.reduce(
                                    (n, r) =>
                                        n +
                                        [
                                            'elev',
                                            'color',
                                            'overlay',
                                            'normal',
                                        ].filter((k) => r[k]).length,
                                    0
                                ),
                                uniqueTextures: new Set(
                                    first.entries.flatMap((r) =>
                                        ['elev', 'color', 'overlay', 'normal']
                                            .filter((k) => r[k])
                                            .map((k) => r[k].id)
                                    )
                                ).size,
                                coldMs,
                                hotBatchMs,
                                batchSize: 100,
                                warmupCalls: 20,
                                rawAndCanonicalExact: true,
                                sink,
                            };
                        },
                        { spec, variant, pair }
                    );
                    results.push(row);
                    if (spec.label === 'observed-3d-120' && pair === 1) {
                        const session = await context.newCDPSession(page);
                        await session.send('Profiler.enable');
                        await session.send('Profiler.setSamplingInterval', {
                            interval: 100,
                        });
                        await session.send('Profiler.start');
                        const elapsed = await page.evaluate(() => {
                            const at = performance.now();
                            for (let i = 0; i < 12000; i++)
                                globalThis.profileCapture();
                            return performance.now() - at;
                        });
                        const { profile } = await session.send('Profiler.stop');
                        const nodes = new Map(
                                profile.nodes.map((n) => [n.id, n])
                            ),
                            count = { helper: 0, gc: 0, other: 0 };
                        for (const sample of profile.samples ?? []) {
                            const frame = nodes.get(sample)?.callFrame;
                            count[
                                frame?.url?.endsWith('/' + variant + '.mjs')
                                    ? 'helper'
                                    : frame?.functionName ===
                                        '(garbage collector)'
                                      ? 'gc'
                                      : 'other'
                            ]++;
                        }
                        profiles.push({
                            variant,
                            scope: 'hot-desktop-cpu-sampling',
                            calls: 12000,
                            elapsedMs: elapsed,
                            intervalUs: 100,
                            samples: profile.samples?.length ?? 0,
                            count,
                            attributionMayBeInlined: true,
                        });
                        save('cpu-profile-' + variant, profile);
                        await session.detach();
                    }
                    await page.evaluate(() => globalThis.disposeFixture());
                } finally {
                    await context.close();
                }
            }
    assert.deepEqual(errors, []);
    assert.equal(results.length, extension ? 40 : 60);
    const median = (x) => {
        const values = [...x].sort((a, b) => a - b);
        return values[Math.floor(values.length / 2)];
    };
    const summary = specs.map((spec) => {
        const side = (variant) => {
            const rows = results.filter(
                (r) => r.label === spec.label && r.variant === variant
            );
            return {
                coldMedianMs: median(rows.map((r) => r.coldMs)),
                coldMaxMs: Math.max(...rows.map((r) => r.coldMs)),
                hotPerCallMedianMs: median(
                    rows.flatMap((r) =>
                        r.hotBatchMs.map((ms) => ms / r.batchSize)
                    )
                ),
                hotBatchMaxMs: Math.max(...rows.flatMap((r) => r.hotBatchMs)),
                rows: rows[0].rows,
                descriptors: rows[0].descriptors,
                uniqueTextures: rows[0].uniqueTextures,
            };
        };
        const old = side('old'),
            candidate = side('candidate');
        return {
            label: spec.label,
            old,
            candidate,
            hotRatio: candidate.hotPerCallMedianMs / old.hotPerCallMedianMs,
            coldRatio: candidate.coldMedianMs / old.coldMedianMs,
        };
    });
    save(extension ? 'browser-canvas' : 'browser', {
        at: new Date().toISOString(),
        results,
        summary,
        profiles,
        errors,
        checks: {
            allRawCapturesExact: true,
            firstCallSeparatedFromWarmCalls: true,
            fiveAlternatingPairsPerFixture: true,
            noForcedGCOrOwnerMutationDuringTiming: true,
        },
        phoneAccess: false,
        nativeCostQualified: false,
        performanceQualified: false,
    });
    console.log(
        JSON.stringify({ cases: results.length, summary, profiles, errors: 0 })
    );
} finally {
    await browser?.close();
    await new Promise((resolve) => server.close(resolve));
}
