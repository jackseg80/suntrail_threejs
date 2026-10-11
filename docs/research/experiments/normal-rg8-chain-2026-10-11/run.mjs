/* global window */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { root, main, hash, plugins, modulePath } from './overlay.mjs';
const attempt = process.argv[2];
assert(/^chain-v[1-9]\d*$/.test(attempt ?? ''));
const dir = root + '/' + attempt;
assert(!fs.existsSync(dir), 'Preserve consumed attempts');
fs.mkdirSync(dir);
const write = (name, value) =>
    fs.writeFileSync(dir + '/' + name, JSON.stringify(value, null, 2) + '\n', {
        flag: 'wx',
    });
const scripts = [
    'bootstrap.mjs',
    'boundaries.mjs',
    'fixture-loader.mjs',
    'fixture-state.mjs',
    'fixture.html',
    'fixture.mjs',
    'overlay.mjs',
    'run.mjs',
];
for (const file of scripts)
    fs.copyFileSync(
        root + '/' + file,
        dir + '/' + file,
        fs.constants.COPYFILE_EXCL
    );
const pins = [
    ...scripts.map((file) => ({
        file:
            'outputs/progressive-terrain/normal-rg8-chain-local-2026-10-11/' +
            file,
        sha256: hash(fs.readFileSync(root + '/' + file)),
    })),
    ...[
        'src/modules/terrain/Tile.ts',
        'src/modules/terrain/tileQueue.ts',
        'src/modules/tileCache.ts',
        'src/modules/workerManager.ts',
        'src/modules/materialPool.ts',
        'src/modules/geometryCache.ts',
        'src/workers/tileWorker.ts',
        'src/workers/terrainNormals.ts',
        'src/modules/elevationParentTile.ts',
        'outputs/progressive-terrain/normal-rg8-wiring-local-2026-10-11/source-manifest.json',
        'outputs/progressive-terrain/normal-rg8-wiring-local-2026-10-11/prepare.mjs',
        'outputs/progressive-terrain/normal-restore-disposal-local-2026-10-11/patch.mjs',
        'node_modules/three/build/three.module.js',
        'node_modules/three/build/three.core.js',
    ].map((file) => ({
        file,
        sha256: hash(fs.readFileSync(main + '/' + file)),
    })),
];
write('preflight.json', {
    at: new Date().toISOString(),
    sourceHead: execFileSync('git', ['rev-parse', 'HEAD'], {
        cwd: main,
        encoding: 'utf8',
        windowsHide: true,
    }).trim(),
    pins,
    axes: ['original/RG transport', 'original/guarded deletion'],
    scene: 'actual Tile shaders, queue, geometry/material pools, cache, worker manager and worker; explicit local data and ancillary boundaries',
    cycles: 5,
    resourceObserverBudgetMs: 5,
    nativePSSOrEnergyMeasured: false,
});
let browser, currentPage;
const transforms = [],
    external = [],
    errors = [],
    axes = [],
    frameHashes = {};
try {
    browser = await chromium.launch({
        headless: true,
        args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
    });
    for (const guarded of [false, true])
        for (const rg of [false, true]) {
            const name =
                (guarded ? 'guarded' : 'original') + '-' + (rg ? 'rg' : 'rgba');
            const server = await createServer({
                root,
                configFile: false,
                publicDir: false,
                cacheDir: root + '/cache-' + name,
                optimizeDeps: { noDiscovery: true, exclude: ['three'] },
                resolve: { alias: { three: modulePath } },
                plugins: plugins({ rg, guarded }, transforms),
                worker: { plugins: () => plugins({ rg, guarded }, transforms) },
                server: { host: '127.0.0.1', port: 0, fs: { allow: [main] } },
            });
            try {
                await server.listen();
                const base =
                    'http://127.0.0.1:' + server.httpServer.address().port;
                const page = await browser.newPage();
                currentPage = page;
                page.on('pageerror', (e) =>
                    errors.push({ axis: name, message: e.message })
                );
                page.on('console', (m) => {
                    if (m.type() === 'error')
                        errors.push({ axis: name, message: m.text() });
                });
                await page.route('**/*', (route) => {
                    const url = route.request().url();
                    if (
                        !url.startsWith(base + '/') &&
                        !url.startsWith('data:')
                    ) {
                        external.push(url);
                        return route.abort();
                    }
                    return route.continue();
                });
                await page.goto(base + '/fixture.html');
                await page.waitForFunction(
                    () => typeof window.runCycle === 'function'
                );
                const cdp = await page.context().newCDPSession(page),
                    gcSnapshots = [];
                await cdp.send('HeapProfiler.collectGarbage');
                gcSnapshots.push({
                    phase: 'baseline',
                    heap: await cdp.send('Runtime.getHeapUsage'),
                });
                for (let cycle = 1; cycle <= 5; cycle++) {
                    const row = await page.evaluate(
                        (options) =>
                            Promise.race([
                                window.runCycle(options),
                                new Promise((_, reject) =>
                                    setTimeout(
                                        () =>
                                            reject(
                                                new Error(
                                                    'Cycle wall budget 15 seconds'
                                                )
                                            ),
                                        15000
                                    )
                                ),
                            ]),
                        { cycle, rg, guarded }
                    );
                    const frame = Buffer.from(row.pixels);
                    delete row.pixels;
                    row.frameSHA256 = hash(frame);
                    row.frameBytes = frame.length;
                    const key =
                        (guarded ? 'guarded' : 'original') + '-' + cycle;
                    if (!rg) frameHashes[key] = row.frameSHA256;
                    else
                        assert.equal(
                            row.frameSHA256,
                            frameHashes[key],
                            'Actual terrain reference/RG pixels'
                        );
                    write(name + '-cycle-' + cycle + '.json', row);
                    await cdp.send('HeapProfiler.collectGarbage');
                    const weak = await page.evaluate(() =>
                        window.weakSnapshot()
                    );
                    gcSnapshots.push({
                        phase: 'after-release-' + cycle,
                        heap: await cdp.send('Runtime.getHeapUsage'),
                        weak,
                    });
                    write(
                        name + '-gc-cycle-' + cycle + '.json',
                        gcSnapshots.at(-1)
                    );
                }
                const result = await page.evaluate(() => window.finishChain());
                await cdp.send('HeapProfiler.collectGarbage');
                gcSnapshots.push({
                    phase: 'after-pools-cleared',
                    heap: await cdp.send('Runtime.getHeapUsage'),
                    weak: await page.evaluate(() => window.weakSnapshot()),
                });
                result.gcSnapshots = gcSnapshots;
                write(name + '-results.json', result);
                assert(result.checks.every((c) => c.passed));
                axes.push({
                    name,
                    rg,
                    guarded,
                    checks: result.checks.length,
                    cycles: result.cycles.length,
                    gcSnapshots,
                });
                await page.close();
            } finally {
                await server.close();
            }
        }
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
    const retainedAfterPools = axes.map((axis) => ({
        axis: axis.name,
        weak: axis.gcSnapshots.at(-1).weak,
    }));
    write('qualification.json', {
        at: new Date().toISOString(),
        axes,
        transforms,
        errors,
        external,
        retainedAfterPools,
        cycles: 20,
        actualFrameParityPairs: 10,
        decision:
            'REAL_TERRAIN_CHAIN_RG8_LOCAL_FUNCTIONAL_PASS_RETENTION_OBSERVED_NO_NATIVE_GAIN_CLAIM',
    });
    console.log(
        JSON.stringify({
            axes: axes.map((a) => ({
                name: a.name,
                checks: a.checks,
                cycles: a.cycles,
            })),
            actualFrameParityPairs: 10,
            noNativeClaim: true,
        })
    );
} catch (e) {
    if (currentPage) {
        const diagnostic = await currentPage.evaluate(
            () => window.restoreDiagnostic ?? null
        );
        if (diagnostic) {
            for (const key of ['beforePNG', 'afterPNG']) {
                fs.writeFileSync(
                    dir + '/' + key + '.png',
                    Buffer.from(diagnostic[key], 'base64'),
                    { flag: 'wx' }
                );
                delete diagnostic[key];
            }
            write('restore-diagnostic.json', diagnostic);
        }
        write(
            'partial.json',
            await currentPage.evaluate(() => window.partial ?? null)
        );
        write(
            'weak-at-stop.json',
            await currentPage.evaluate(() => window.weakSnapshot?.() ?? null)
        );
    }
    write('failure.json', {
        at: new Date().toISOString(),
        message: e.message,
        stack: e.stack,
        errors,
        external,
        axes,
        transforms,
    });
    throw e;
} finally {
    await browser?.close();
}
