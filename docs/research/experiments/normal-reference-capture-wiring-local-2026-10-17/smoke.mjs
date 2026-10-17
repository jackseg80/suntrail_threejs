import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { root, revision } from './assembly.mjs';
const browser = await chromium.launch({
    headless: true,
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const results = [],
    errors = [];
try {
    for (const variant of ['reference', 'candidate']) {
        const dir = path.resolve(root, 'qualified-web-' + variant, 'dist');
        const server = http.createServer((req, res) => {
            const pathname = new URL(req.url, 'http://localhost').pathname;
            const relative =
                decodeURIComponent(pathname).replace(/^\//, '') || 'app.html';
            const file = path.resolve(dir, relative);
            if (
                !file.startsWith(dir + path.sep) ||
                !fs.existsSync(file) ||
                !fs.statSync(file).isFile()
            ) {
                res.writeHead(404);
                res.end();
                return;
            }
            const type = file.endsWith('.html')
                ? 'text/html'
                : file.endsWith('.js')
                  ? 'application/javascript'
                  : file.endsWith('.css')
                    ? 'text/css'
                    : 'application/octet-stream';
            res.setHeader('Content-Type', type);
            res.end(fs.readFileSync(file));
        });
        let context;
        try {
            await new Promise((resolve) =>
                server.listen(0, '127.0.0.1', resolve)
            );
            const base = 'http://127.0.0.1:' + server.address().port;
            context = await browser.newContext({ serviceWorkers: 'block' });
            await context.route('**/*', (route) =>
                route
                    .request()
                    .url()
                    .startsWith(base + '/')
                    ? route.continue()
                    : route.abort()
            );
            const page = await context.newPage();
            page.on('pageerror', (e) =>
                errors.push({ variant, message: String(e) })
            );
            await page.goto(base + '/app.html');
            await page.waitForFunction(() =>
                Boolean(document.querySelector('canvas'))
            );
            assert.equal(
                await page.evaluate(() => typeof window.__residencyDiagnostic),
                'undefined'
            );
            await page.goto(base + '/app.html?mode=test');
            await page.waitForFunction(() =>
                Boolean(window.__residencyDiagnostic?.view)
            );
            const value = await page.evaluate(() => {
                const bridge = window.__residencyDiagnostic;
                const descriptor = Object.getOwnPropertyDescriptor(
                    performance,
                    'now'
                );
                let successful,
                    failure,
                    reads = 0;
                try {
                    Object.defineProperty(performance, 'now', {
                        configurable: true,
                        value: () => 1000,
                    });
                    successful = bridge.snapshot();
                    Object.defineProperty(performance, 'now', {
                        configurable: true,
                        value: () => 2000 + reads++,
                    });
                    try {
                        bridge.snapshot();
                    } catch (error) {
                        failure = {
                            details: error.details,
                            message: error.message,
                        };
                    }
                } finally {
                    if (descriptor)
                        Object.defineProperty(performance, 'now', descriptor);
                    else delete performance.now;
                }
                return {
                    schema: successful.schema,
                    cacheEntries: successful.cache.entries.length,
                    active: successful.active.length,
                    fading: successful.fading.length,
                    successHasPhases: 'observerPhases' in successful,
                    revision: bridge.view.revision,
                    reads,
                    failure,
                    clockRestored:
                        Object.getOwnPropertyDescriptor(performance, 'now') ===
                        undefined,
                    ready: typeof bridge.ready,
                    fingerprint: typeof bridge.fingerprint,
                    clock: typeof bridge.clock.sample,
                };
            });
            assert.equal(value.schema, 2);
            assert.equal(value.revision, revision);
            assert.equal(value.successHasPhases, false);
            assert.equal(value.reads, 8);
            assert.equal(value.failure.details.code, 'RESIDENCE_BUDGET');
            assert.equal(value.failure.details.budgetMs, 5);
            assert.equal(value.failure.details.elapsedMs, 7);
            assert.equal(
                value.failure.details.cacheEntryCount,
                value.cacheEntries
            );
            assert.equal(value.failure.details.activeCount, value.active);
            assert.equal(value.failure.details.fadingCount, value.fading);
            assert.equal(value.failure.details.completeSnapshotAdmitted, false);
            assert.equal(Object.keys(value.failure.details.phases).length, 7);
            assert(value.clockRestored);
            assert.equal(value.ready, 'function');
            assert.equal(value.fingerprint, 'function');
            assert.equal(value.clock, 'function');
            results.push({
                variant,
                ...value,
                clockSyntheticForFailureInjection: true,
                terrainAndPackCoverageQualified: false,
            });
        } finally {
            if (context) await context.close();
            if (server.listening)
                await new Promise((resolve) => server.close(resolve));
        }
    }
    assert.deepEqual(errors, []);
} finally {
    await browser.close();
}
fs.writeFileSync(
    root + '/smoke.json',
    JSON.stringify(
        {
            results,
            errors,
            browserAndContextsClosed: true,
            realMinifiedApplication: true,
            physicalClockCostsMeasured: false,
            performanceQualified: false,
            nativeExecutionReady: false,
            phoneAccess: false,
        },
        null,
        2
    ) + '\n',
    { flag: 'wx' }
);
console.log(
    JSON.stringify({
        variants: results.length,
        pageErrors: errors.length,
        syntheticBudgetFailureDetected: true,
        nativeExecutionReady: false,
    })
);
