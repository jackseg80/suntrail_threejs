import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { root } from './assembly.mjs';
import { decodeSnapshot } from '../normal-capture-local-2026-10-13/decode.mjs';
import { parseFailureTelemetry } from '../normal-cache-diagnostic-pilot-local-2026-10-13/pilot/failure-telemetry.mjs';
for (const variant of ['reference']) {
    const directory = root + '/' + variant + '/dist',
        server = http.createServer((req, res) => {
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
    const errors = [];
    try {
        await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
        const base = 'http://127.0.0.1:' + server.address().port;
        browser = await chromium.launch({
            headless: true,
            args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
        });
        const context = await browser.newContext({ serviceWorkers: 'block' }),
            page = await context.newPage();
        page.on('pageerror', (e) => errors.push(e.message));
        await page.route('**/*', (r) =>
            r
                .request()
                .url()
                .startsWith(base + '/')
                ? r.continue()
                : r.abort()
        );
        await page.goto(base + '/app.html?mode=test', {
            waitUntil: 'domcontentloaded',
        });
        await page.waitForFunction(() => window.suntrailReady === true, {
            timeout: 30000,
        });
        await page.locator('#aw-accept-btn').click();
        await page
            .locator('#acceptance-wall-overlay')
            .waitFor({ state: 'hidden' });
        await page.locator('#ob-skip').click();
        await page.locator('#onboarding-overlay').waitFor({ state: 'hidden' });
        const result = await page.evaluate(() => {
            const d = window.__normalDiagnostic,
                m = window.__residencyDiagnostic,
                s = d.state,
                c = m.clock,
                original = s.scene.onBeforeRender,
                sample = c.sample(),
                begin = c.begin();
            s.renderer.render(s.scene, s.camera);
            const end = c.end();
            return {
                ready: window.suntrailReady,
                variant: d.variant,
                revision: d.cleanupGuardRevision ?? null,
                residenceSnapshotFunction: typeof m.snapshot,
                readinessFunction: typeof m.ready,
                readiness: m.ready(),
                fullSnapshot: m.snapshot(),
                contentFingerprintFunction: typeof m.fingerprint,
                clockSample: sample,
                begin,
                end,
                sceneHookRestored: s.scene.onBeforeRender === original,
            };
        });
        assert(result.ready);
        assert.equal(result.variant, variant);
        if (variant === 'candidate') assert.equal(result.revision, 2);
        assert.equal(result.residenceSnapshotFunction, 'function');
        assert.equal(result.readinessFunction, 'function');
        assert.equal(result.readiness.schema, 1);
        assert.equal(result.readiness.residenceAdmitted, false);
        assert(!('cache' in result.readiness));
        assert.equal(result.fullSnapshot.schema, 2);
        assert.equal(result.fullSnapshot.cache.schema, 2);
        const canonical = decodeSnapshot(result.fullSnapshot);
        assert.equal(canonical.schema, 1);
        result.hostCanonicalizationPassed = true;
        assert.equal(result.contentFingerprintFunction, 'function');
        assert(result.end.completed);
        assert.equal(result.end.submissionCount, 1);
        assert.equal(result.end.epoch, result.clockSample.epoch);
        assert(result.sceneHookRestored);
        assert.equal(result.end.countsPresentedFrames, false);
        const injected = await page.evaluate(() => {
            const own = Object.getOwnPropertyDescriptor(performance, 'now');
            let tick = 0,
                error;
            Object.defineProperty(performance, 'now', {
                configurable: true,
                value: () => tick++,
            });
            try {
                window.__residencyDiagnostic.snapshot();
            } catch (e) {
                error = String(e.message);
            } finally {
                if (own) Object.defineProperty(performance, 'now', own);
                else delete performance.now;
            }
            return {
                error,
                clockReads: tick,
                restored:
                    typeof performance.now === 'function' &&
                    Object.getOwnPropertyDescriptor(performance, 'now')
                        ?.value === own?.value,
            };
        });
        const telemetry = parseFailureTelemetry(injected.error);
        assert.equal(telemetry.kind, 'budget-telemetry');
        assert.equal(telemetry.details.elapsedMs, 7);
        assert.equal(telemetry.details.budgetMs, 5);
        assert.equal(telemetry.details.completeSnapshotAdmitted, false);
        assert.equal(injected.clockReads, 8);
        assert(injected.restored);
        result.compiledFailureTelemetry = {
            injected,
            telemetry,
            syntheticClock: true,
            nativeCostQualified: false,
        };
        await page.goto(base + '/app.html', { waitUntil: 'domcontentloaded' });
        await page.waitForFunction(() => window.suntrailReady === true);
        const outside = await page.evaluate(() => ({
            normalAbsent: window.__normalDiagnostic === undefined,
            measurementAbsent: window.__residencyDiagnostic === undefined,
        }));
        assert(outside.normalAbsent && outside.measurementAbsent);
        assert.deepEqual(errors, []);
        fs.writeFileSync(
            root + '/smoke-' + variant + '.json',
            JSON.stringify(
                {
                    variant,
                    result,
                    outside,
                    errors,
                    oneActualRenderForcedForFunctionalTest: true,
                    terrainCoverageQualified: false,
                    clocksAlignedToAndroid: false,
                    nativeQualified: false,
                },
                null,
                2
            ) + '\n',
            { flag: 'wx' }
        );
        console.log(
            JSON.stringify({
                variant,
                minifiedBridgesLoaded: true,
                oneActualSceneCallback: true,
                nonTestBridgesAbsent: true,
                errors: 0,
            })
        );
    } finally {
        await browser?.close();
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    }
}
