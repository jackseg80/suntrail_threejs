/* global window */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { root, save } from './assembly.mjs';
const directory = root + '/candidate/dist';
const server = http.createServer((req, res) => {
    const file = path.resolve(
        directory,
        decodeURIComponent(
            new URL(req.url, 'http://localhost').pathname
        ).replace(/^\//, '')
    );
    if (
        !file.startsWith(path.resolve(directory) + path.sep) ||
        !fs.existsSync(file) ||
        !fs.statSync(file).isFile()
    ) {
        res.writeHead(404);
        res.end();
        return;
    }
    res.setHeader(
        'content-type',
        {
            '.html': 'text/html',
            '.js': 'application/javascript',
            '.css': 'text/css',
            '.json': 'application/json',
            '.svg': 'image/svg+xml',
            '.png': 'image/png',
        }[path.extname(file)] ?? 'application/octet-stream'
    );
    fs.createReadStream(file).pipe(res);
});
let browser;
try {
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const base = 'http://127.0.0.1:' + server.address().port;
    browser = await chromium.launch({
        headless: true,
        args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
    });
    const context = await browser.newContext({ serviceWorkers: 'block' }),
        page = await context.newPage(),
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
            external.push(new URL(route.request().url()).origin);
            return route.abort();
        }
        return route.continue();
    });
    await page.goto(base + '/app.html?mode=test', {
        waitUntil: 'domcontentloaded',
    });
    await page.waitForFunction(() => window.suntrailReady === true);
    await page.locator('#aw-accept-btn').click();
    await page.locator('#acceptance-wall-overlay').waitFor({ state: 'hidden' });
    await page.locator('#ob-skip').click();
    await page.locator('#onboarding-overlay').waitFor({ state: 'hidden' });
    const result = await page.evaluate(() => ({
        ready: window.suntrailReady,
        variant: window.__normalDiagnostic.variant,
        revision: window.__normalDiagnostic.cleanupGuardRevision,
        snapshot: window.__normalDiagnostic.snapshot(),
    }));
    assert.equal(result.revision, 2);
    assert.equal(result.variant, 'candidate');
    assert(result.ready);
    assert(result.snapshot.observerMs <= 5);
    assert.deepEqual(errors, []);
    save('smoke.json', {
        result,
        errors,
        externalOriginsBlocked: external,
        nativeQualified: false,
    });
    console.log('Revised built app initializes with cleanup guard revision 2.');
} catch (error) {
    save('smoke-failure.json', { message: error.message });
    throw error;
} finally {
    await browser?.close();
    await new Promise((resolve) => server.close(resolve));
}
