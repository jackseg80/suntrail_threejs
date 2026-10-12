import fs from 'node:fs';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { plugins as previous } from '../normal-rg8-android-prepared-2026-10-12/assembly.mjs';
import { plugins as guards } from '../normal-rg8-android-guards-prepared-2026-10-12/assembly.mjs';
import { main, root, plugin } from './assembly.mjs';
import { admitContentPair } from './content.mjs';
const results = [];
for (const variant of ['reference', 'candidate']) {
    const plugins = [
            ...(variant === 'candidate' ? guards() : previous('reference')),
            plugin(),
        ],
        server = await createServer({
            root: main,
            configFile: false,
            publicDir: false,
            cacheDir: root + '/browser-cache-' + variant,
            define: { __APP_VERSION__: JSON.stringify('5.92.2') },
            optimizeDeps: { noDiscovery: true, exclude: ['three'] },
            plugins,
            worker: {
                plugins: () =>
                    variant === 'candidate' ? guards() : previous('reference'),
            },
            server: { host: '127.0.0.1', port: 0, fs: { allow: [main] } },
        });
    let browser;
    const errors = [];
    try {
        await server.listen();
        const base = 'http://127.0.0.1:' + server.httpServer.address().port;
        browser = await chromium.launch({ headless: true });
        const page = await browser.newPage();
        page.on('pageerror', (e) => errors.push(e.message));
        await page.route('**/*', (r) =>
            r.request().url().startsWith(base) ? r.continue() : r.abort()
        );
        await page.goto(
            base +
                '/outputs/progressive-terrain/normal-content-local-2026-10-12/fixture.html?mode=test&variant=' +
                variant
        );
        await page.waitForFunction(() => window.contentProbe, {
            timeout: 30000,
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
    } finally {
        await browser?.close();
        await server.close();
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
