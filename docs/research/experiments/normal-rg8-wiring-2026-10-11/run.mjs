/* global window */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { plugin, main, root, candidateEntries } from './prepare.mjs';
const attempt = process.argv[2];
assert(/^worker-v[1-9]\d*$/.test(attempt ?? ''));
const dir = root + '/' + attempt;
assert(!fs.existsSync(dir), 'Preserve consumed attempts');
fs.mkdirSync(dir);
const write = (name, value) =>
    fs.writeFileSync(dir + '/' + name, JSON.stringify(value, null, 2) + '\n', {
        flag: 'wx',
    });
for (const name of [
    'fixture.html',
    'fixture.mjs',
    'real-worker.mjs',
    'run.mjs',
    'prepare.mjs',
])
    fs.copyFileSync(
        root + '/' + name,
        dir + '/' + name,
        fs.constants.COPYFILE_EXCL
    );
const entries = candidateEntries();
write('preflight.json', {
    at: new Date().toISOString(),
    candidateSources: entries.size,
    productSourcesUnchanged: true,
});
let png,
    browser,
    started = 0,
    ended = 0;
const errors = [],
    external = [];
const server = await createServer({
    root,
    configFile: false,
    publicDir: false,
    cacheDir: root + '/browser-cache',
    optimizeDeps: { noDiscovery: true, exclude: ['three'] },
    resolve: {
        alias: { three: main + '/node_modules/three/build/three.module.js' },
    },
    plugins: [
        plugin(),
        {
            name: 'isolated-slow-tile',
            configureServer(vite) {
                vite.middlewares.use('/slow-elevation', (_req, res) => {
                    started++;
                    setTimeout(() => {
                        if (!res.destroyed) {
                            res.setHeader('Content-Type', 'image/png');
                            res.end(png);
                        }
                        ended++;
                    }, 500);
                });
            },
        },
    ],
    worker: { plugins: () => [plugin()] },
    server: { host: '127.0.0.1', port: 0, fs: { allow: [main] } },
});
try {
    await server.listen();
    const base = 'http://127.0.0.1:' + server.httpServer.address().port;
    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
        if (m.type() === 'error') errors.push(m.text());
    });
    await page.route('**/*', (route) => {
        const url = route.request().url();
        if (!url.startsWith(base + '/') && !url.startsWith('data:')) {
            external.push(url);
            return route.abort();
        }
        return route.continue();
    });
    await page.goto(base + '/fixture.html');
    await page.waitForFunction(() => typeof window.runWiring === 'function');
    png = Buffer.from(await page.evaluate(() => window.preparePNG()));
    const result = await page.evaluate(() =>
        Promise.race([
            window.runWiring(),
            new Promise((_, reject) =>
                setTimeout(
                    () => reject(new Error('Fixture wall budget 45 seconds')),
                    45000
                )
            ),
        ])
    );
    write('results.json', result);
    assert(result.checks.every((c) => c.passed));
    assert.equal(started, 1);
    assert.equal(ended, 1);
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
    const median = (values) =>
        [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
    const medians = [256, 512].map((size) => ({
        size,
        repetitions: 5,
        reference: Object.fromEntries(
            ['computeMs', 'representationMs', 'workerDurationMs', 'wallMs'].map(
                (key) => [
                    key,
                    median(
                        result.measurements
                            .filter((r) => r.size === size)
                            .map((r) => r.reference[key])
                    ),
                ]
            )
        ),
        candidate: Object.fromEntries(
            ['computeMs', 'representationMs', 'workerDurationMs', 'wallMs'].map(
                (key) => [
                    key,
                    median(
                        result.measurements
                            .filter((r) => r.size === size)
                            .map((r) => r.candidate[key])
                    ),
                ]
            )
        ),
    }));
    write('qualification.json', {
        at: new Date().toISOString(),
        checks: result.checks.length,
        pairs: result.rows.length,
        medians,
        localDelayedFetches: started,
        errors,
        external,
        decision: 'REAL_WORKER_RG8_LOCAL_PASS_NO_PROMOTION',
    });
    console.log(
        JSON.stringify({
            pairs: result.rows.length,
            checks: result.checks.length,
            medians,
        })
    );
} catch (e) {
    write('failure.json', {
        message: e.message,
        stack: e.stack,
        errors,
        external,
        started,
        ended,
    });
    throw e;
} finally {
    await browser?.close();
    await server.close();
}
