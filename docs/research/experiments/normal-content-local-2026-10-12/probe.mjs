import fs from 'node:fs';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { plugins as previous } from '../normal-rg8-android-prepared-2026-10-12/assembly.mjs';
import { plugins as guards } from '../normal-rg8-android-guards-prepared-2026-10-12/assembly.mjs';
import { main, root, plugin } from './assembly.mjs';
import { admitContentPair } from './content.mjs';
const results = [];
const stages = [],
    stage = (name) => {
        stages.push({ at: new Date().toISOString(), name });
        fs.writeFileSync(
            root + '/probe-stages.json',
            JSON.stringify(stages, null, 2) + '\n'
        );
        console.log(name);
    };
async function bounded(promise, name, ms = 20000) {
    let timer;
    try {
        return await Promise.race([
            promise,
            new Promise((_, reject) => {
                timer = setTimeout(
                    () => reject(new Error('Probe stage timeout: ' + name)),
                    ms
                );
            }),
        ]);
    } finally {
        clearTimeout(timer);
    }
}
for (const variant of ['reference', 'candidate']) {
    stage(variant + ':create-server');
    const plugins = [
            ...(variant === 'candidate' ? guards() : previous('reference')),
            plugin(),
        ],
        server = await bounded(
            createServer({
                root: main,
                configFile: false,
                publicDir: false,
                cacheDir: root + '/browser-cache-' + variant,
                define: { __APP_VERSION__: JSON.stringify('5.92.2') },
                optimizeDeps: { noDiscovery: true, exclude: ['three'] },
                plugins,
                worker: {
                    plugins: () =>
                        variant === 'candidate'
                            ? guards()
                            : previous('reference'),
                },
                server: { host: '127.0.0.1', port: 0, fs: { allow: [main] } },
            }),
            'create-server'
        );
    let browser;
    const errors = [];
    try {
        stage(variant + ':listen');
        await bounded(server.listen(), 'listen');
        const base = 'http://127.0.0.1:' + server.httpServer.address().port;
        stage(variant + ':launch-browser');
        browser = await chromium.launch({ headless: true, timeout: 20000 });
        const page = await browser.newPage();
        page.on('pageerror', (e) => errors.push(e.message));
        await page.route('**/*', (r) =>
            r.request().url().startsWith(base) ? r.continue() : r.abort()
        );
        stage(variant + ':navigate');
        await page.goto(
            base +
                '/outputs/progressive-terrain/normal-content-local-2026-10-12/fixture.html?mode=test&variant=' +
                variant,
            { timeout: 20000 }
        );
        stage(variant + ':await-probe');
        await page.waitForFunction(() => window.contentProbe, {
            timeout: 20000,
        });
        const result = await page.evaluate(() => window.contentProbe);
        fs.writeFileSync(
            root + '/browser-' + variant + '.json',
            JSON.stringify({ ...result, errors }, null, 2) + '\n'
        );
        assert(result.completed, result.error);
        assert(result.checks.every((c) => c.passed));
        assert.deepEqual(errors, []);
        results.push(result);
        console.log(
            JSON.stringify({
                variant,
                checks: result.checks.length,
                elapsedMs: result.fingerprint.elapsedMs,
                hashedResources: result.fingerprint.hashedResources,
            })
        );
    } catch (e) {
        fs.writeFileSync(
            root + '/probe-failure.json',
            JSON.stringify(
                {
                    at: new Date().toISOString(),
                    variant,
                    error: e.stack,
                    errors,
                    stages,
                },
                null,
                2
            ) + '\n'
        );
        throw e;
    } finally {
        stage(variant + ':close');
        await bounded(
            browser?.close() ?? Promise.resolve(),
            'close-browser',
            5000
        );
        await bounded(server.close(), 'close-server', 5000);
    }
}
const pair = admitContentPair(
    results[0].fingerprint,
    results[1].fingerprint,
    results[0].samples,
    results[1].samples
);
fs.writeFileSync(
    root + '/browser-pair.json',
    JSON.stringify(pair, null, 2) + '\n'
);
assert(pair.contentMatched, JSON.stringify(pair));
console.log(
    'Browser pair: exact base raster and resident height content matched.'
);
