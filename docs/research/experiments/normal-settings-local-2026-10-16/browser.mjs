import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { makePlan } from './profile.mjs';
import { applyPreparedProfile, restoreOriginalProfile } from './storage.mjs';
import { admitLoadedProfile } from './profile-client.mjs';
const root =
    'D:/Python/suntrail_threejs/outputs/progressive-terrain/normal-settings-local-2026-10-16';
const contract = JSON.parse(fs.readFileSync(root + '/profile-contract.json'));
const reused = JSON.parse(fs.readFileSync(root + '/reused-builds.json'));
const save = (file, data) =>
    fs.writeFileSync(
        root + '/' + file + '.json',
        JSON.stringify(data, null, 2) + '\n',
        { flag: 'wx' }
    );
const cases = [
    ['absent', null],
    ['invalid', '  {bad:é💧\r\n'],
    ['formatted', '\r\n{ "version": "old", "lang": "it", "note": "é🗺" }  '],
];
const browser = await chromium.launch({
    headless: true,
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const results = [];
try {
    for (const build of reused.builds) {
        const directory = path.resolve(build.directory, 'dist');
        const server = http.createServer((req, res) => {
            const pathname = new URL(req.url, 'http://localhost').pathname;
            if (pathname === '/__settings_control.html') {
                res.setHeader('Content-Type', 'text/html');
                res.end(
                    '<!doctype html><title>Owned settings control document</title>'
                );
                return;
            }
            const file = path.resolve(
                directory,
                decodeURIComponent(pathname).replace(/^\//, '')
            );
            if (
                !file.startsWith(directory + path.sep) ||
                !fs.existsSync(file) ||
                !fs.statSync(file).isFile()
            ) {
                res.writeHead(404);
                res.end();
                return;
            }
            res.setHeader(
                'Content-Type',
                {
                    '.html': 'text/html',
                    '.js': 'application/javascript',
                    '.css': 'text/css',
                    '.json': 'application/json',
                    '.svg': 'image/svg+xml',
                }[path.extname(file)] ?? 'application/octet-stream'
            );
            fs.createReadStream(file).pipe(res);
        });
        await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
        const base = 'http://127.0.0.1:' + server.address().port;
        try {
            for (const [label, original] of cases) {
                const context = await browser.newContext({
                    serviceWorkers: 'block',
                });
                const page = await context.newPage(),
                    errors = [];
                page.on('pageerror', (e) => errors.push(e.message));
                let plan,
                    prepared = false,
                    admission,
                    rejectionObserved = false,
                    restoration;
                try {
                    await page.route('**/*', (route) =>
                        route
                            .request()
                            .url()
                            .startsWith(base + '/')
                            ? route.continue()
                            : route.abort()
                    );
                    await page.goto(base + '/__settings_control.html');
                    await page.evaluate((value) => {
                        if (value !== null)
                            localStorage.setItem('suntrail_settings', value);
                        localStorage.setItem('suntrail_pro', '{"isPro":false}');
                        localStorage.setItem(
                            'unrelated-marker',
                            'étranger\u0000🗺'
                        );
                        localStorage.setItem('LAST_ZOOM', '6');
                    }, original);
                    const incoming = await page.evaluate(() =>
                        localStorage.getItem('suntrail_settings')
                    );
                    assert.equal(incoming, original);
                    plan = makePlan(contract, incoming);
                    const write = await page.evaluate(
                        applyPreparedProfile,
                        plan
                    );
                    prepared = write.prepared;
                    await page.goto(base + '/app.html?mode=test', {
                        waitUntil: 'domcontentloaded',
                    });
                    await page.waitForFunction(
                        () =>
                            window.suntrailReady === true &&
                            window.__normalDiagnostic?.state,
                        null,
                        { timeout: 30000 }
                    );
                    admission = await admitLoadedProfile(page, plan);
                    assert(
                        admission.profileMatched &&
                            !admission.nativeQualified &&
                            !admission.performanceQualified
                    );
                    if (label === 'invalid') {
                        await page.evaluate(
                            () => window.__normalDiagnostic.state.RANGE++
                        );
                        await assert.rejects(
                            admitLoadedProfile(page, plan),
                            /Effective profile mismatch: RANGE/
                        );
                        rejectionObserved = true;
                    }
                } finally {
                    try {
                        if (prepared) {
                            // Unload the app before restoring: no persistent init script and no live app timer.
                            await page.goto(base + '/__settings_control.html');
                            const witness = await page.evaluate(() =>
                                localStorage.getItem('suntrail_settings')
                            );
                            restoration = await page.evaluate(
                                restoreOriginalProfile,
                                { plan, expectedCurrent: witness }
                            );
                            await page.waitForTimeout(350);
                            await page.reload();
                            const final = await page.evaluate(() => ({
                                original:
                                    localStorage.getItem('suntrail_settings'),
                                pro: localStorage.getItem('suntrail_pro'),
                                marker: localStorage.getItem(
                                    'unrelated-marker'
                                ),
                                legacyZoom: localStorage.getItem('LAST_ZOOM'),
                                appUnloaded: window.suntrailReady === undefined,
                            }));
                            assert.equal(final.original, original);
                            assert.equal(final.pro, '{"isPro":false}');
                            assert.equal(final.marker, 'étranger\u0000🗺');
                            assert.equal(final.legacyZoom, '6');
                            assert(final.appUnloaded);
                            restoration = {
                                ...restoration,
                                verifiedAfterNeutralReload: true,
                                protectedOtherKeysExact: true,
                                applicationDocumentUnloaded: true,
                            };
                        }
                    } finally {
                        await context.close();
                    }
                }
                assert.deepEqual(errors, []);
                const result = {
                    variant: build.variant,
                    incomingFixture: label,
                    admission,
                    rejectionObserved,
                    restoration,
                    pageErrors: errors,
                    existingMinifiedApp: true,
                    profileInitializedBeforeApplication: true,
                    persistentInitScript: false,
                    rebuild: false,
                    APKCreated: false,
                    phoneAccess: false,
                    nativeFilesRestored: false,
                };
                results.push(result);
                save('case-' + build.variant + '-' + label, result);
                console.log(
                    JSON.stringify({
                        variant: build.variant,
                        incomingFixture: label,
                        fieldsChecked: admission.fieldsChecked,
                        restored: restoration.restored,
                        rejectionObserved,
                    })
                );
            }
        } finally {
            server.closeAllConnections();
            await new Promise((resolve) => server.close(resolve));
        }
    }
    save('browser', {
        at: new Date().toISOString(),
        results,
        errors: [],
        cases: results.length,
        existingBuildsReused: true,
        nativeExecutionReady: false,
        nativeFilesRestored: false,
        memoryComparisonAdmitted: false,
        performanceQualified: false,
    });
} catch (e) {
    save('browser-failure', { error: String(e.stack ?? e), results });
    throw e;
} finally {
    await browser.close();
}
