/* global window */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { root, main, modulePath, plugins, hash } from './overlay.mjs';
import { plugin as poolPlugin } from '../normal-sampler-pool-local-2026-10-11/prepare.mjs';
import { extendShadowTargetGuard } from './patch.mjs';
const attempt = process.argv[2];
assert(/^shadows-v[1-9]\d*$/.test(attempt ?? ''));
const dir = root + '/' + attempt;
assert(!fs.existsSync(dir));
fs.mkdirSync(dir);
const write = (name, data) =>
    fs.writeFileSync(dir + '/' + name, JSON.stringify(data, null, 2) + '\n', {
        flag: 'wx',
    });
for (const file of [
    'fixture.mjs',
    'bootstrap.mjs',
    'boundaries.mjs',
    'fixture-state.mjs',
    'fixture-loader.mjs',
    'fixture.html',
    'overlay.mjs',
    'prepare.mjs',
    'run.mjs',
    'patch.mjs',
])
    fs.copyFileSync(
        root + '/' + file,
        dir + '/' + file,
        fs.constants.COPYFILE_EXCL
    );
const observations = [],
    failures = [],
    transforms = [],
    served = [];
let browser;
try {
    browser = await chromium.launch({
        headless: true,
        args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
    });
    for (const name of ['reference', 'prepared', 'candidate', 'ordinary']) {
        const pooled = name !== 'reference',
            extended = name === 'candidate' || name === 'ordinary';
        const makePlugins = () => [
            ...(pooled ? [poolPlugin(served)] : []),
            ...plugins({ rg: true, guarded: true }, transforms),
            ...(extended
                ? [
                      {
                          name: 'scoped-shadow-target-guard',
                          transform(code, id) {
                              if (id.replaceAll('\\', '/') === modulePath) {
                                  const source = extendShadowTargetGuard(code);
                                  served.push({
                                      id,
                                      sha256: hash(source),
                                      kind: 'extended-shadow-guard',
                                  });
                                  return source;
                              }
                          },
                      },
                  ]
                : []),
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
            const base = 'http://127.0.0.1:' + server.httpServer.address().port,
                page = await browser.newPage(),
                errors = [],
                consoleErrors = [],
                external = [];
            page.on('pageerror', (e) => errors.push(e.message));
            page.on('console', (m) => {
                if (m.type() === 'error') consoleErrors.push(m.text());
            });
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
            try {
                await page.goto(base + '/fixture.html');
                await page.waitForFunction(
                    () => typeof window.runCycle === 'function'
                );
                await page.evaluate((extended) => {
                    window.extendedShadowGuard = extended;
                    window.observeShaderOwners();
                }, extended);
                const cdp = await page.context().newCDPSession(page),
                    rows = [];
                for (
                    let cycle = 1;
                    cycle <= (name === 'ordinary' ? 1 : 5);
                    cycle++
                ) {
                    const row = await page.evaluate(
                        (args) => window.runCycle(args),
                        {
                            cycle,
                            rg: true,
                            guarded: true,
                            recover: name !== 'ordinary',
                        }
                    );
                    row.frameSHA256 = hash(Buffer.from(row.pixels));
                    delete row.pixels;
                    delete row.depthPixels;
                    await cdp.send('HeapProfiler.collectGarbage');
                    row.weak = await page.evaluate(() => window.weakSnapshot());
                    row.shaderOwners = await page.evaluate(() =>
                        window.shaderOwnerSnapshot()
                    );
                    rows.push(row);
                    write(name + '-cycle-' + cycle + '.json', row);
                    assert.equal(
                        row.weak['normal-buffer'].alive,
                        pooled ? 0 : cycle
                    );
                    if (pooled)
                        assert.equal(
                            row.frameSHA256,
                            observations[0].rows[cycle - 1].frameSHA256
                        );
                }
                const final = await page.evaluate(() => window.finishChain());
                assert(final.checks.every((c) => c.passed));
                assert.deepEqual(errors, []);
                assert.deepEqual(consoleErrors, []);
                assert.deepEqual(external, []);
                const observation = {
                    name,
                    pooled,
                    extended,
                    rows,
                    checks: final.checks,
                    shadowTeardown: final.shadowTeardown,
                    errors,
                    consoleErrors,
                    external,
                };
                observations.push(observation);
                write(name + '-results.json', observation);
            } catch (error) {
                failures.push({
                    name,
                    message: error.message,
                    errors,
                    consoleErrors,
                    external,
                    partial: await page.evaluate(() => window.partial),
                });
                throw error;
            } finally {
                await page.close();
            }
        } finally {
            await server.close();
        }
    }
    write('qualification.json', {
        at: new Date().toISOString(),
        cycles: 16,
        checks: observations.map((o) => o.checks.length),
        frameParityPairs: 11,
        shadowType: 'PCFShadowMap',
        normalRetainedBytes: observations.map(
            (o) => o.rows.at(-1).shaderOwners.uniqueHeldNormalBytes
        ),
        shadowDeleteErrors: observations.map(
            (o) =>
                o.shadowTeardown.filter(
                    (e) => e.stage === 'shadow-target' && e.error !== 0
                ).length
        ),
        completeDeleteErrors: observations.map(
            (o) => o.shadowTeardown.filter((e) => e.error !== 0).length
        ),
        transforms,
        served,
        nativeQualified: false,
        existingAPKsContainNewGuard: false,
    });
    console.log(
        JSON.stringify({
            cycles: 16,
            checks: observations.map((o) => o.checks.length),
            pairs: 11,
            normalRetainedBytes: observations.map(
                (o) => o.rows.at(-1).shaderOwners.uniqueHeldNormalBytes
            ),
            errors: observations.map((o) =>
                o.shadowTeardown
                    .filter((e) => e.error !== 0)
                    .map((e) => ({
                        stage: e.stage,
                        kind: e.kind,
                        error: e.error,
                        current: e.current,
                    }))
            ),
        })
    );
} catch (error) {
    write('failure.json', {
        message: error.message,
        failures,
        observations,
        transforms,
        served,
    });
    throw error;
} finally {
    await browser?.close();
}
