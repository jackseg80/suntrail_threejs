/* global window */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { root, main, modulePath, plugins, hash } from './overlay.mjs';
import { plugin as poolPlugin, candidateEntries } from './prepare.mjs';
const attempt = process.argv[2];
assert(/^pool-v[1-9]\d*$/.test(attempt ?? ''));
const dir = root + '/' + attempt;
assert(!fs.existsSync(dir));
fs.mkdirSync(dir);
const write = (name, data) =>
    fs.writeFileSync(dir + '/' + name, JSON.stringify(data, null, 2) + '\n', {
        flag: 'wx',
    });
const names = [
    'prepare.mjs',
    'fixture.mjs',
    'bootstrap.mjs',
    'boundaries.mjs',
    'fixture-state.mjs',
    'fixture-loader.mjs',
    'overlay.mjs',
    'pool.mjs',
    'fixture.html',
];
for (const name of names)
    fs.copyFileSync(
        root + '/' + name,
        dir + '/' + name,
        fs.constants.COPYFILE_EXCL
    );
fs.copyFileSync(
    root + '/candidate/src/modules/materialPool.ts',
    dir + '/materialPool.ts',
    fs.constants.COPYFILE_EXCL
);
fs.copyFileSync(
    root + '/source-manifest.json',
    dir + '/source-manifest.json',
    fs.constants.COPYFILE_EXCL
);
const pins = names.map((name) => ({
    file: root + '/' + name,
    sha256: hash(fs.readFileSync(root + '/' + name)),
}));
for (const file of [
    'src/modules/materialPool.ts',
    'src/modules/terrain/Tile.ts',
    'src/modules/tileCache.ts',
    'src/modules/workerManager.ts',
    'node_modules/three/build/three.module.js',
])
    pins.push({
        file: main + '/' + file,
        sha256: hash(fs.readFileSync(main + '/' + file)),
    });
write('preflight.json', { at: new Date().toISOString(), pins });
candidateEntries();
const observations = [],
    transforms = [],
    served = [],
    runtimeFailures = [];
let browser;
try {
    browser = await chromium.launch({
        headless: true,
        args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
    });
    for (const candidate of [false, true]) {
        const name = candidate ? 'candidate' : 'reference';
        const makePlugins = () => [
            ...(candidate ? [poolPlugin(served)] : []),
            ...plugins({ rg: true, guarded: true }, transforms),
        ];
        const server = await createServer({
            root,
            configFile: false,
            publicDir: false,
            cacheDir: root + '/cache-' + name,
            optimizeDeps: { noDiscovery: true, exclude: ['three'] },
            resolve: { alias: { three: modulePath } },
            plugins: makePlugins(),
            worker: { plugins: makePlugins },
            server: { host: '127.0.0.1', port: 0, fs: { allow: [main] } },
        });
        try {
            await server.listen();
            const base = 'http://127.0.0.1:' + server.httpServer.address().port;
            const page = await browser.newPage(),
                errors = [],
                external = [],
                consoleErrors = [];
            page.on('console', (message) => {
                if (message.type() === 'error')
                    consoleErrors.push(message.text());
            });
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
            try {
                for (let cycle = 1; cycle <= 5; cycle++) {
                    const row = await page.evaluate(
                        (args) => window.runCycle(args),
                        { cycle, rg: true, guarded: true, recover: true }
                    );
                    row.frameSHA256 = hash(Buffer.from(row.pixels));
                    row.depthSHA256 = hash(Buffer.from(row.depthPixels));
                    delete row.pixels;
                    delete row.depthPixels;
                    await cdp.send('HeapProfiler.collectGarbage');
                    row.heap = await cdp.send('Runtime.getHeapUsage');
                    row.weak = await page.evaluate(() => window.weakSnapshot());
                    row.shaderOwners = await page.evaluate(() =>
                        window.shaderOwnerSnapshot()
                    );
                    rows.push(row);
                    write(name + '-cycle-' + cycle + '.json', row);
                    assert.equal(
                        row.weak['normal-buffer'].alive,
                        candidate ? 0 : cycle
                    );
                    assert.equal(
                        row.shaderOwners.uniqueHeldNormalBytes,
                        candidate ? 0 : cycle * 524288
                    );
                    if (candidate) {
                        assert.equal(
                            row.frameSHA256,
                            observations[0].rows[cycle - 1].frameSHA256
                        );
                        assert.equal(
                            row.depthSHA256,
                            observations[0].rows[cycle - 1].depthSHA256
                        );
                    }
                }
            } catch (error) {
                runtimeFailures.push({
                    name,
                    message: error.message,
                    errors,
                    external,
                    consoleErrors,
                    partial: await page.evaluate(() => window.partial),
                });
                throw error;
            }
            const basic = await page.evaluate(() => window.runBasicCycles());
            const basicSHA256 = basic.map((p) => hash(Buffer.from(p)));
            if (candidate)
                assert.deepEqual(basicSHA256, observations[0].basicSHA256);
            await page.evaluate(() => window.boundedCollectionProbe());
            await cdp.send('HeapProfiler.collectGarbage');
            const collection = await page.evaluate(() =>
                window.generationCollectionSnapshot()
            );
            assert.equal(collection.collected, 200);
            assert.equal(collection.retainedNormalSlots, 0);
            const final = await page.evaluate(() => window.finishChain());
            assert.deepEqual(errors, []);
            assert.deepEqual(external, []);
            assert.deepEqual(consoleErrors, []);
            assert(final.checks.every((c) => c.passed));
            const observation = {
                candidate,
                rows,
                basicSHA256,
                collection,
                checks: final.checks,
                errors,
                external,
                consoleErrors,
            };
            observations.push(observation);
            write(name + '-results.json', observation);
            await page.close();
        } finally {
            await server.close();
        }
    }
    assert(served.length > 0);
    write('qualification.json', {
        at: new Date().toISOString(),
        decision: 'ACTUAL_BOUNDED_MATERIAL_POOL_LOCAL_PASS_NO_PROMOTION',
        cycles: 10,
        referenceChecks: observations[0].checks.length,
        candidateChecks: observations[1].checks.length,
        referenceRetainedRGBytesAfterFive:
            observations[0].rows[4].shaderOwners.uniqueHeldNormalBytes,
        candidateRetainedRGBytesAfterFive:
            observations[1].rows[4].shaderOwners.uniqueHeldNormalBytes,
        terrainParityPairs: 5,
        depthParityPairs: 5,
        basicParityPairs: 2,
        collectedUniformMaps: 400,
        transforms,
        served,
    });
    console.log(
        JSON.stringify({
            cycles: 10,
            checks: observations.map((o) => o.checks.length),
            terrainParityPairs: 5,
            depthParityPairs: 5,
            basicParityPairs: 2,
            retainedNormalBytes: observations.map(
                (o) => o.rows[4].shaderOwners.uniqueHeldNormalBytes
            ),
            collectedUniformMaps: 400,
        })
    );
} catch (e) {
    write('failure.json', {
        message: e.message,
        stack: e.stack,
        observations,
        transforms,
        served,
        runtimeFailures,
    });
    throw e;
} finally {
    await browser?.close();
}
