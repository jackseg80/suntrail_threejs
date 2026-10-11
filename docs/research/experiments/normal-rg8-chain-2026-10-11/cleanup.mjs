/* global window */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { root, main, modulePath, plugins, hash } from './overlay.mjs';
const attempt = process.argv[2];
assert(/^cleanup-v[1-9]\d*$/.test(attempt ?? ''));
const dir = root + '/' + attempt;
assert(!fs.existsSync(dir));
fs.mkdirSync(dir);
const write = (name, data) =>
    fs.writeFileSync(dir + '/' + name, JSON.stringify(data, null, 2) + '\n', {
        flag: 'wx',
    });
for (const name of [
    'fixture.mjs',
    'bootstrap.mjs',
    'boundaries.mjs',
    'fixture-state.mjs',
    'fixture-loader.mjs',
    'overlay.mjs',
    'cleanup.mjs',
    'fixture.html',
])
    fs.copyFileSync(
        root + '/' + name,
        dir + '/' + name,
        fs.constants.COPYFILE_EXCL
    );
const observations = [],
    transforms = [];
let browser;
try {
    browser = await chromium.launch({
        headless: true,
        args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
    });
    for (const cleanup of [false, true]) {
        const name = cleanup ? 'candidate' : 'reference',
            server = await createServer({
                root,
                configFile: false,
                publicDir: false,
                cacheDir: root + '/cleanup-cache-' + name,
                optimizeDeps: { noDiscovery: true, exclude: ['three'] },
                resolve: { alias: { three: modulePath } },
                plugins: plugins({ rg: true, guarded: true }, transforms),
                worker: {
                    plugins: () =>
                        plugins({ rg: true, guarded: true }, transforms),
                },
                server: { host: '127.0.0.1', port: 0, fs: { allow: [main] } },
            });
        try {
            await server.listen();
            const base = 'http://127.0.0.1:' + server.httpServer.address().port;
            const page = await browser.newPage(),
                errors = [],
                external = [];
            page.on('pageerror', (e) => errors.push(e.message));
            await page.route('**/*', (route) => {
                if (
                    !route
                        .request()
                        .url()
                        .startsWith(base + '/')
                ) {
                    external.push(route.request().url());
                    return route.abort();
                }
                return route.continue();
            });
            await page.goto(base + '/fixture.html');
            await page.waitForFunction(
                () => typeof window.runCycle === 'function'
            );
            await page.evaluate((cleanup) => {
                window.observeShaderOwners();
                if (cleanup) window.enableHistoricalUniformCleanup();
            }, cleanup);
            const cdp = await page.context().newCDPSession(page),
                rows = [];
            for (let cycle = 1; cycle <= 5; cycle++) {
                const row = await page.evaluate(
                    (args) => window.runCycle(args),
                    { cycle, rg: true, guarded: true, recover: true }
                );
                const pixels = row.pixels;
                delete row.pixels;
                row.frameSHA256 = hash(Buffer.from(pixels));
                await cdp.send('HeapProfiler.collectGarbage');
                row.heap = await cdp.send('Runtime.getHeapUsage');
                row.weak = await page.evaluate(() => window.weakSnapshot());
                row.shaderOwners = await page.evaluate(() =>
                    window.shaderOwnerSnapshot()
                );
                row.historicalCleanupMs = await page.evaluate(() =>
                    window.getHistoricalCleanupMs()
                );
                rows.push(row);
                write(name + '-cycle-' + cycle + '.json', row);
                assert.equal(
                    row.weak['normal-buffer'].alive,
                    cleanup ? 0 : cycle
                );
                assert.equal(
                    row.shaderOwners.uniqueHeldNormalBytes,
                    cleanup ? 0 : cycle * 524288
                );
                assert(
                    row.historicalCleanupMs <= 5,
                    'Cleanup instrumentation wall budget 5ms across five cycles'
                );
                if (cleanup)
                    assert.equal(
                        row.frameSHA256,
                        observations[0].rows[cycle - 1].frameSHA256
                    );
            }
            const final = await page.evaluate(() => window.finishChain());
            assert.deepEqual(errors, []);
            assert.deepEqual(external, []);
            assert(final.checks.every((c) => c.passed));
            const observation = {
                cleanup,
                rows,
                checks: final.checks.length,
                errors,
                external,
            };
            observations.push(observation);
            write(name + '-results.json', observation);
            await page.close();
        } finally {
            await server.close();
        }
    }
    write('qualification.json', {
        at: new Date().toISOString(),
        decision:
            'HISTORICAL_SAMPLER_CLEANUP_LOCAL_COUNTERTEST_PASS_NO_PROMOTION',
        cycles: 10,
        referenceChecks: observations[0].checks,
        candidateChecks: observations[1].checks,
        referenceRetainedRGBytesAfterFive: 5 * 524288,
        candidateRetainedRGBytesAfterFive: 0,
        actualFrameParityPairs: 5,
        cleanupTotalMs: observations[1].rows[4].historicalCleanupMs,
        transforms,
    });
    console.log(
        JSON.stringify({
            referenceChecks: observations[0].checks,
            candidateChecks: observations[1].checks,
            referenceRetainedRGBytesAfterFive: 5 * 524288,
            candidateRetainedRGBytesAfterFive: 0,
            actualFrameParityPairs: 5,
            cleanupTotalMs: observations[1].rows[4].historicalCleanupMs,
            noPromotion: true,
        })
    );
} catch (e) {
    write('failure.json', {
        message: e.message,
        stack: e.stack,
        observations,
        transforms,
    });
    throw e;
} finally {
    await browser?.close();
}
