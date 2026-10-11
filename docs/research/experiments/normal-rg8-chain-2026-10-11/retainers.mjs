/* global window */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { root, main, modulePath, plugins, hash } from './overlay.mjs';
const attempt = process.argv[2];
assert(/^retainers-v[1-9]\d*$/.test(attempt ?? ''));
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
    'retainers.mjs',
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
    for (const recover of [false, true]) {
        const name = recover ? 'restored' : 'ordinary',
            server = await createServer({
                root,
                configFile: false,
                publicDir: false,
                cacheDir: root + '/retainer-cache-' + name,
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
            await page.evaluate(() => window.observeShaderOwners());
            const cdp = await page.context().newCDPSession(page),
                rows = [];
            for (let cycle = 1; cycle <= 5; cycle++) {
                const row = await page.evaluate(
                    (args) => window.runCycle(args),
                    { cycle, rg: true, guarded: true, recover }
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
                rows.push(row);
                write(name + '-cycle-' + cycle + '.json', row);
            }
            await page.evaluate(() => window.clearMaterialsOnly());
            await cdp.send('HeapProfiler.collectGarbage');
            const afterMaterialPool = {
                heap: await cdp.send('Runtime.getHeapUsage'),
                weak: await page.evaluate(() => window.weakSnapshot()),
                shaderOwners: await page.evaluate(() =>
                    window.shaderOwnerSnapshot()
                ),
            };
            const final = await page.evaluate(() => window.finishChain());
            await cdp.send('HeapProfiler.collectGarbage');
            const afterRendererTeardown = {
                heap: await cdp.send('Runtime.getHeapUsage'),
                weak: await page.evaluate(() => window.weakSnapshot()),
                shaderOwners: await page.evaluate(() =>
                    window.shaderOwnerSnapshot()
                ),
            };
            assert.deepEqual(errors, []);
            assert.deepEqual(external, []);
            assert(final.checks.every((c) => c.passed));
            const observation = {
                recover,
                rows,
                afterMaterialPool,
                afterRendererTeardown,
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
    const ordinary = observations[0],
        restored = observations[1];
    assert(
        ordinary.rows.every(
            (r) =>
                r.shaderOwners.uniqueHeldNormalBytes === 0 &&
                r.weak['normal-buffer'].alive === 0
        )
    );
    assert(
        restored.rows.every((r, i) => r.weak['normal-buffer'].alive === i + 1)
    );
    assert.equal(restored.afterMaterialPool.weak['normal-buffer'].alive, 5);
    assert.equal(restored.afterRendererTeardown.weak['normal-buffer'].alive, 0);
    write('qualification.json', {
        at: new Date().toISOString(),
        decision:
            'RG8_RESTORED_RETENTION_RENDERER_TEARDOWN_REQUIRED_NO_PROMOTION',
        ordinaryChecks: ordinary.checks,
        restoredChecks: restored.checks,
        afterFiveRetainedRGBytes: 5 * 524288,
        afterMaterialPoolRetainedRGBytes: 5 * 524288,
        afterRendererTeardownRetainedRGBytes: 0,
        historicalUniformBytes:
            restored.rows[4].shaderOwners.uniqueHeldNormalBytes,
        observations: observations.map((o) => ({
            recover: o.recover,
            afterMaterialPool: o.afterMaterialPool,
            afterRendererTeardown: o.afterRendererTeardown,
        })),
        transforms,
    });
    console.log(
        JSON.stringify({
            ordinaryChecks: ordinary.checks,
            restoredChecks: restored.checks,
            afterFiveRetainedRGBytes: 5 * 524288,
            afterMaterialPoolRetainedRGBytes: 5 * 524288,
            afterRendererTeardownRetainedRGBytes: 0,
            historicalUniformBytes:
                restored.rows[4].shaderOwners.uniqueHeldNormalBytes,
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
