import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { assertInputs, hash } from './prepare.mjs';
const root = path.dirname(fileURLToPath(import.meta.url));
const name = process.argv[2];
assert(
    /^visual-v[1-9]\d*$/.test(name ?? ''),
    'A new explicit attempt name is required'
);
const dir = root + '/' + name;
assert(!fs.existsSync(dir), 'Preserve every consumed visual attempt');
const inputs = assertInputs();
fs.mkdirSync(dir);
const write = (file, value) =>
    fs.writeFileSync(dir + '/' + file, JSON.stringify(value, null, 2) + '\n', {
        flag: 'wx',
    });
const dependencies = [
    'fixture.html',
    'fixture.mjs',
    'run.mjs',
    'prepare.mjs',
].map((file) => ({ file, sha256: hash(root + '/' + file) }));
write('preflight.json', { at: new Date().toISOString(), inputs, dependencies });
const server = await createServer({
    root,
    configFile: false,
    publicDir: false,
    cacheDir: root + '/browser-cache',
    optimizeDeps: {
        noDiscovery: true,
        include: [
            'three',
            'suncalc',
            'pmtiles',
            'gpxparser',
            '@capacitor/core',
            '@capacitor/preferences',
            '@capacitor/filesystem',
            '@capacitor/network',
            '@capacitor/geolocation',
            '@capacitor/app',
            '@capacitor/haptics',
            '@capacitor/browser',
            '@supabase/supabase-js',
            '@mapbox/vector-tile',
            'pbf',
        ],
    },
    define: { __APP_VERSION__: JSON.stringify('5.92.2') },
    server: {
        host: '127.0.0.1',
        port: 0,
        fs: { allow: ['D:/Python/suntrail_threejs'] },
    },
});
let browser, base;
const errors = [],
    external = [],
    checks = [],
    results = {};
const check = (label, fn) => {
    fn();
    checks.push({ label, passed: true });
};
const continuityGuards = [];
// Keep the failed zero-hole criterion while completing this diagnostic.
function continuityGuard(label, actualWhitePixels) {
    const passed = actualWhitePixels === 0;
    continuityGuards.push({
        label,
        actualWhitePixels,
        requiredWhitePixels: 0,
        passed,
    });
    if (!passed) process.exitCode = 1;
}
const classify = (sum) =>
    sum.counts.white + sum.counts.red + sum.counts.blue + sum.counts.other;
async function pageFor(variant) {
    const page = await browser.newPage({
        viewport: { width: 300, height: 300 },
    });
    page.on('pageerror', (error) =>
        errors.push({ variant, message: error.message })
    );
    page.on('console', (message) => {
        if (message.type() === 'error')
            errors.push({ variant, message: message.text() });
    });
    await page.route('**/*', (route) => {
        const url = route.request().url();
        if (!url.startsWith(base + '/') && !url.startsWith('data:')) {
            external.push(url);
            return route.abort();
        }
        return route.continue();
    });
    await page.goto(base + '/fixture.html?variant=' + variant);
    await page.waitForFunction(() => window.fixtureReady, null, {
        timeout: 30000,
    });
    return page;
}
async function call(page, method, args = [], prefix) {
    const result = await page.evaluate(
        ({ method, args }) => window.fixture[method](...args),
        { method, args }
    );
    if (result.png) {
        const file = prefix + '-' + result.name + '.png';
        fs.writeFileSync(
            dir + '/' + file,
            Buffer.from(result.png.split(',')[1], 'base64'),
            { flag: 'wx' }
        );
        result.pngFile = file;
        result.pngSHA256 = hash(dir + '/' + file);
        delete result.png;
    }
    return result;
}
try {
    await server.listen();
    base = 'http://127.0.0.1:' + server.httpServer.address().port;
    browser = await chromium.launch({
        headless: true,
        args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
    });
    for (const scenario of [
        'sparse',
        'covered',
        'covered-flat',
        'covered-positive',
    ]) {
        const height =
            scenario === 'covered-flat'
                ? 0
                : scenario === 'covered-positive'
                  ? 200
                  : -200;
        results[scenario] = {};
        for (const variant of ['reference', 'candidate']) {
            const page = await pageFor(variant),
                prefix = scenario + '-' + variant;
            try {
                const initial = await call(page, 'start', [scenario], prefix);
                const pending = await call(page, 'enter', [], prefix);
                const partial = await call(
                    page,
                    'partial',
                    [scenario, height],
                    prefix
                );
                const final = await call(page, 'settle', [height], prefix);
                const reset = await call(page, 'reset', [], prefix);
                const result = { initial, pending, partial, final, reset };
                results[scenario][variant] = result;
                write(prefix + '.json', result);
                check(
                    prefix + ': exact controlled 45-tile initial population',
                    () =>
                        assert.deepEqual(initial.initialPopulation, {
                            total: 45,
                            loaded: scenario === 'sparse' ? 1 : 9,
                            loading: 6,
                            otherPending: scenario === 'sparse' ? 38 : 30,
                        })
                );
                check(
                    prefix + ': no loaded 2D height reused as physical 3D',
                    () => {
                        assert(
                            pending.heights.every((item) => item.value === null)
                        );
                        assert.equal(pending.oldIndexed, 0);
                        assert.equal(pending.physicalData.length, 0);
                    }
                );
                check(
                    prefix +
                        ': replacement exposes only true negative-height data',
                    () => {
                        assert(partial.physicalData.length > 0);
                        assert(
                            partial.heights
                                .filter((item) => item.value !== null)
                                .every((item) => item.value === height)
                        );
                    }
                );
                check(
                    prefix +
                        ': no backdrop at convergence and exact physical contract',
                    () => {
                        assert.equal(final.retained, 0);
                        assert.equal(final.oldAlive, 0);
                        assert.equal(final.physicalData.length, 45);
                        assert(
                            final.physicalData.every(
                                (item) => item.dataMode2D === false
                            )
                        );
                        assert(
                            final.heights.every((item) => item.value === height)
                        );
                    }
                );
                check(
                    prefix +
                        ': all created texture owners released exactly once on reset',
                    () => {
                        assert.equal(
                            reset.active + reset.retained + reset.oldAlive,
                            0
                        );
                        assert(
                            reset.owners.every((owner) => owner.releases === 1)
                        );
                    }
                );
                check(
                    prefix + ': stable pose/grid, no I/O, no GL error',
                    () => {
                        for (const stage of [
                            initial,
                            pending,
                            partial,
                            final,
                        ]) {
                            assert.deepEqual(stage.pose, initial.pose);
                            assert.deepEqual(
                                stage.activeKeys,
                                initial.activeKeys
                            );
                            assert.equal(stage.virtualLoadCalls, 0);
                            assert.equal(stage.glError, 0);
                            assert.equal(classify(stage), 90000);
                        }
                    }
                );
            } finally {
                await page.close();
            }
        }
        const a = results[scenario].reference,
            b = results[scenario].candidate;
        check(
            scenario + ': exact matching initial state and initial PNG',
            () => {
                assert.deepEqual(a.initial.pose, b.initial.pose);
                assert.deepEqual(a.initial.activeKeys, b.initial.activeKeys);
                assert.deepEqual(
                    a.initial.initialPopulation,
                    b.initial.initialPopulation
                );
                assert.equal(a.initial.pngSHA256, b.initial.pngSHA256);
            }
        );
        check(
            scenario +
                ': reference pending is blank, candidate preserves only available image',
            () => {
                assert.equal(a.pending.counts.white, 90000);
                assert.equal(b.pending.counts.white, b.initial.counts.white);
                assert.equal(b.pending.counts.red, b.initial.counts.red);
                assert.equal(b.pending.outsideInitialNonWhite, 0);
                assert.equal(
                    b.pending.retained,
                    b.initial.initialPopulation.loaded
                );
                assert.equal(b.pending.requestedFades, 0);
            }
        );
        check(
            scenario + ': new relief remains visible over retained images',
            () => {
                assert(a.partial.counts.blue > 0);
                assert.equal(a.partial.counts.blue, b.partial.counts.blue);
                assert(b.partial.counts.red > 0);
                assert(b.partial.counts.white < a.partial.counts.white);
                assert(
                    b.partial.retained < b.pending.retained ||
                        scenario === 'sparse'
                );
            }
        );
        check(
            scenario + ': final PNG and final physical outputs exactly equal',
            () => {
                assert.equal(a.final.pngSHA256, b.final.pngSHA256);
                assert.deepEqual(a.final.physicalData, b.final.physicalData);
                assert.deepEqual(a.final.heights, b.final.heights);
            }
        );
    }
    check(
        'Sparse available imagery cannot fill the missing-image region',
        () => {
            const s = results.sparse.candidate.pending;
            assert(s.counts.white > 70000);
            assert(s.counts.red > 5000 && s.counts.red < 15000);
        }
    );
    check(
        'Covered available imagery preserves the whole tested view while grid is still incomplete',
        () => {
            assert.equal(results.covered.candidate.pending.counts.white, 0);
            assert.equal(results.covered.candidate.pending.counts.red, 90000);
        }
    );
    for (const scenario of ['covered', 'covered-flat', 'covered-positive']) {
        continuityGuard(
            scenario + ': zero holes during partial replacement',
            results[scenario].candidate.partial.counts.white
        );
    }
    results.cleanup = {};
    for (const reason of [
        'failure',
        'reverse',
        'departure',
        'source',
        'lod',
        'reset',
    ]) {
        const page = await pageFor('candidate'),
            prefix = 'cleanup-' + reason;
        try {
            await call(page, 'start', ['covered'], prefix);
            const pending = await call(page, 'enter', [], prefix);
            const cleanup = await call(page, 'clean', [reason], prefix);
            const reset =
                reason === 'reset'
                    ? cleanup
                    : await call(page, 'reset', [], prefix);
            results.cleanup[reason] = { pending, cleanup, reset };
            check('Partial-grid backdrop cleanup: ' + reason, () => {
                assert.equal(pending.retained, 9);
                assert.equal(cleanup.retained, 0);
                assert.equal(cleanup.oldAlive, 0);
                assert.equal(reset.active + reset.retained, 0);
                assert(reset.owners.every((owner) => owner.releases === 1));
            });
        } finally {
            await page.close();
        }
    }
    // Real negative-elevation blending while the replacement is still fading in.
    const blendPage = await pageFor('candidate');
    try {
        await call(blendPage, 'start', ['sparse'], 'blend');
        await call(blendPage, 'enter', [], 'blend');
        const blended = await call(
            blendPage,
            'supply',
            ['swisstopo_8540_5790_14', -200, true],
            'blend'
        );
        results.blend = blended;
        check(
            'Below-sea-level replacement blends over one retained image and remains physically exact',
            () => {
                assert.equal(blended.retained, 1);
                assert.equal(
                    blended.heights.find(
                        (item) => item.key === 'swisstopo_8540_5790_14'
                    ).value,
                    -200
                );
                assert(blended.counts.other > 5000);
            }
        );
        results.cycles = [];
        await call(blendPage, 'reset', [], 'blend');
        for (let i = 0; i < 8; i++) {
            const prefix = 'cycle-' + i;
            await call(blendPage, 'start', ['covered'], prefix);
            await call(blendPage, 'enter', [], prefix);
            await call(blendPage, 'partial', ['covered'], prefix);
            await call(blendPage, 'settle', [], prefix);
            const reset = await call(blendPage, 'reset', [], prefix);
            results.cycles.push({
                textureCount: reset.textureCount,
                owners: reset.owners,
            });
        }
        check(
            'Eight partial-grid cycles return to the same real GPU texture count and release all owners',
            () => {
                assert(
                    results.cycles.every(
                        (item) =>
                            item.textureCount === results.cycles[0].textureCount
                    )
                );
                assert(
                    results.cycles.every((item) =>
                        item.owners.every((owner) => owner.releases === 1)
                    )
                );
            }
        );
    } finally {
        await blendPage.close();
    }
    check('No page/shader errors or external requests', () => {
        assert.deepEqual(errors, []);
        assert.deepEqual(external, []);
    });
    assertInputs();
    for (const item of dependencies)
        assert.equal(hash(root + '/' + item.file), item.sha256);
} catch (error) {
    errors.push({ failure: error.message, stack: error.stack });
    process.exitCode = 1;
} finally {
    if (browser) await browser.close();
    await server.close();
    write('results.json', {
        at: new Date().toISOString(),
        scope: 'Real Chromium WebGL/Tile/terrain and synthetic 1x1 rasters, manually admitted 45-tile grid. Virtual waits, no native load/worker/Android performance proof.',
        checks,
        continuityGuards,
        visualHoleFreeQualified:
            continuityGuards.length === 3 &&
            continuityGuards.every((guard) => guard.passed),
        errors,
        external,
        results,
        cleanup: { browserClosed: true, serverClosed: true },
        nativeTest: false,
        productIntegrated: false,
        globalPerformanceQualified: false,
    });
    console.log(
        JSON.stringify({
            attempt: name,
            passed: checks.length,
            errors: errors.map((item) => item.message ?? item.failure),
        })
    );
}
