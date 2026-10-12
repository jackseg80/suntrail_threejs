import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { root, save } from './assembly.mjs';
const browser = await chromium.launch({
    headless: true,
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
try {
    for (const variant of ['reference', 'candidate']) {
        const directory = root + '/' + variant + '/dist';
        const server = http.createServer((req, res) => {
            const relative = decodeURIComponent(
                new URL(req.url, 'http://localhost').pathname
            ).replace(/^\//, '');
            const file = path.resolve(directory, relative);
            if (
                !file.startsWith(path.resolve(directory) + path.sep) ||
                !fs.existsSync(file) ||
                !fs.statSync(file).isFile()
            ) {
                res.writeHead(404);
                res.end();
                return;
            }
            const type =
                {
                    '.html': 'text/html',
                    '.js': 'application/javascript',
                    '.css': 'text/css',
                    '.json': 'application/json',
                    '.svg': 'image/svg+xml',
                    '.png': 'image/png',
                }[path.extname(file)] ?? 'application/octet-stream';
            res.setHeader('content-type', type);
            fs.createReadStream(file).pipe(res);
        });
        await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
        const base = 'http://127.0.0.1:' + server.address().port;
        const context = await browser.newContext({ serviceWorkers: 'block' }),
            page = await context.newPage(),
            pageErrors = [],
            external = [];
        page.on('pageerror', (e) => pageErrors.push(e.message));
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
            await page.goto(base + '/app.html?mode=test', {
                waitUntil: 'domcontentloaded',
            });
            await page.waitForFunction(() => window.suntrailReady === true);
            await page.locator('#aw-accept-btn').click();
            await page
                .locator('#acceptance-wall-overlay')
                .waitFor({ state: 'hidden' });
            await page.locator('#ob-skip').click();
            await page
                .locator('#onboarding-overlay')
                .waitFor({ state: 'hidden' });
            const result = await page.evaluate(() => {
                const api = window.__normalDiagnostic,
                    snapshot = api.snapshot();
                return {
                    schema: api.schema,
                    variant: api.variant,
                    rg: api.rg,
                    guarded: api.guarded,
                    boundedPool: api.boundedPool,
                    snapshot,
                    ready: window.suntrailReady,
                    apiExposesRealRenderer: !!api.state.renderer,
                    canvasCount: document.querySelectorAll('canvas').length,
                };
            });
            assert.equal(result.variant, variant);
            assert.equal(result.schema, 1);
            assert(result.ready && result.apiExposesRealRenderer);
            assert.equal(result.rg, variant === 'candidate');
            assert.equal(result.guarded, variant === 'candidate');
            assert.equal(result.boundedPool, variant === 'candidate');
            assert(result.snapshot.observerMs <= 5);
            assert(result.canvasCount > 0);
            assert.deepEqual(pageErrors, []);
            save('smoke-' + variant + '.json', {
                result,
                pageErrors,
                externalBlocked: external,
                terrainNativeQualified: false,
            });
            console.log('Built app smoke pass: ' + variant);
        } catch (e) {
            save('smoke-' + variant + '-failure.json', {
                message: e.message,
                pageErrors,
                externalBlocked: external,
            });
            throw e;
        } finally {
            await context.close();
            await new Promise((resolve) => server.close(resolve));
        }
    }
} finally {
    await browser.close();
}
