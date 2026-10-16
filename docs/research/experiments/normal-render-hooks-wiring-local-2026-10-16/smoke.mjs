import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { root, revision } from './assembly.mjs';
import { startView, stopView } from './view-client.mjs';
import { enter3D } from '../normal-measurement-local-2026-10-12/enter-3d.mjs';
const output = ['lod14', 'settings'].includes(process.argv[2])
    ? root + '/smoke-' + process.argv[2]
    : root;
if (output !== root) {
    assert(!fs.existsSync(output));
    fs.mkdirSync(output);
}
const save = (file, value) =>
    fs.writeFileSync(
        output + '/' + file + '.json',
        JSON.stringify(value, null, 2) + '\n',
        { flag: 'wx' }
    );
const browser = await chromium.launch({
    headless: true,
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
try {
    for (const variant of ['reference', 'candidate']) {
        const dir = path.resolve(root, 'qualified-web-' + variant, 'dist');
        const server = http.createServer((req, res) => {
            const file = path.resolve(
                dir,
                decodeURIComponent(
                    new URL(req.url, 'http://localhost').pathname
                ).replace(/^\//, '')
            );
            if (
                !file.startsWith(dir + path.sep) ||
                !fs.existsSync(file) ||
                !fs.statSync(file).isFile()
            ) {
                res.writeHead(404);
                res.end();
                return;
            }
            res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
            res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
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
        const context = await browser.newContext({ serviceWorkers: 'block' }),
            page = await context.newPage(),
            errors = [];
        page.on('pageerror', (e) => errors.push(e.message));
        try {
            await page.route('**/*', (route) =>
                route
                    .request()
                    .url()
                    .startsWith(base + '/')
                    ? route.continue()
                    : route.abort()
            );
            await page.addInitScript((profile) => {
                const settings = {
                    version: '5.10.0',
                    IS_2D_MODE: true,
                    MAP_SOURCE: 'swisstopo',
                    PERFORMANCE_PRESET: 'balanced',
                    SHOW_WEATHER: false,
                    SHOW_VEGETATION: false,
                    SHOW_BUILDINGS: false,
                    SHOW_SIGNPOSTS: false,
                    SHOW_HYDROLOGY: false,
                    ...(['lod14', 'settings'].includes(profile)
                        ? {
                              LAST_LAT: 46.64177,
                              LAST_LON: 8.02655,
                              LAST_ZOOM: 14,
                          }
                        : {}),
                };
                if (profile === 'settings')
                    localStorage.setItem(
                        'suntrail_settings',
                        JSON.stringify(settings)
                    );
                else
                    for (const [key, value] of Object.entries(settings))
                        localStorage.setItem(key, JSON.stringify(value));
            }, process.argv[2] ?? 'default');
            await page.goto(base + '/app.html', {
                waitUntil: 'domcontentloaded',
            });
            await page.waitForFunction(
                () => window.suntrailReady === true,
                null,
                { timeout: 30000 }
            );
            const outside = await page.evaluate(() => ({
                normalAbsent: window.__normalDiagnostic === undefined,
                residencyAbsent: window.__residencyDiagnostic === undefined,
                fixedViewAbsent: window.__normalFixedView === undefined,
            }));
            assert(Object.values(outside).every((v) => v === true));
            await page.goto(base + '/app.html?mode=test', {
                waitUntil: 'domcontentloaded',
            });
            await page.waitForFunction(
                () =>
                    window.suntrailReady === true &&
                    window.__residencyDiagnostic?.view,
                null,
                { timeout: 30000 }
            );
            for (const selector of ['#aw-accept-btn', '#ob-skip']) {
                const button = page.locator(selector);
                if ((await button.count()) && (await button.isVisible()))
                    await button.click();
            }
            const initial = await page.evaluate(() => ({
                mode2D: window.__normalDiagnostic.state.IS_2D_MODE,
                zoom: window.__normalDiagnostic.state.ZOOM,
                revision: window.__residencyDiagnostic.view.revision,
                variant: window.__normalDiagnostic.variant,
                frozen: Object.isFrozen(window.__residencyDiagnostic.view),
                readers: ['snapshot', 'ready', 'fingerprint'].map(
                    (k) => typeof window.__residencyDiagnostic[k]
                ),
            }));
            assert(
                initial.mode2D &&
                    initial.revision === revision &&
                    initial.variant === variant &&
                    initial.frozen
            );
            if (process.argv[2] === 'settings')
                assert.equal(
                    initial.zoom,
                    14,
                    'Profile must actually load before the UI test'
                );
            assert.deepEqual(initial.readers, [
                'function',
                'function',
                'function',
            ]);
            await assert.rejects(
                startView(page, {
                    position: [0, 19000, 9000],
                    target: [0, 1500, 0],
                    origin: { x: 0, y: 0, z: 14 },
                }),
                /3D/
            );
            const transitions = [];
            await enter3D(page, (name, value) =>
                transitions.push({ name, value })
            );
            const pose = await page.evaluate(() => ({
                position: [0, 19000, 9000],
                target: [0, 1500, 0],
                origin: { ...window.__normalDiagnostic.state.originTile },
            }));
            await startView(page, pose);
            const hostWindow = await page.evaluate(() => {
                const s = window.__normalDiagnostic.state,
                    clock = window.__residencyDiagnostic.clock;
                clock.begin();
                for (let i = 0; i < 12; i++)
                    s.renderer.render(s.scene, s.camera);
                const end = clock.end();
                return {
                    end,
                    rejected: window.__normalFixedView.observation.rejected,
                    poseValid: window.__normalFixedView.assertPose(),
                };
            });
            assert(
                hostWindow.end.completed &&
                    hostWindow.end.submissionCount === 12 &&
                    hostWindow.rejected === 0 &&
                    hostWindow.poseValid
            );
            assert(
                Object.values(await stopView(page)).every((v) => v === true)
            );
            const cycles = await page.evaluate((pose) => {
                const s = window.__normalDiagnostic.state,
                    bridge = window.__residencyDiagnostic;
                const snapshot = () =>
                    JSON.stringify({
                        position: s.camera.position.toArray(),
                        target: s.controls.target.toArray(),
                        quaternion: s.camera.quaternion.toArray(),
                        matrix: s.camera.matrix.toArray(),
                        world: s.camera.matrixWorld.toArray(),
                        inverse: s.camera.matrixWorldInverse.toArray(),
                        tilt: s.isTiltTransitioning,
                        interacting: s.isUserInteracting,
                    });
                const cycles = [];
                for (let i = 0; i < 3; i++) {
                    const before = snapshot(),
                        original = s.renderer.render,
                        hook = s.scene.onBeforeRender;
                    bridge.view.start(pose);
                    const held = window.__normalFixedView.requested;
                    bridge.clock.begin();
                    for (let k = 0; k < 12; k++)
                        s.renderer.render(s.scene, s.camera);
                    const end = bridge.clock.end(),
                        guard = window.__normalFixedView;
                    const independentPose =
                        held !== guard.observation.lastSubmitted &&
                        JSON.stringify(held) ===
                            JSON.stringify(guard.observation.lastSubmitted);
                    s.camera.position.x += 0.125;
                    const corruptionRejected = guard.assertPose() === false;
                    guard.apply();
                    const stop = bridge.view.stop();
                    const glError = s.renderer.getContext().getError();
                    cycles.push({
                        submissions: end.submissionCount,
                        completed: end.completed,
                        faults: end.faults,
                        independentPose,
                        corruptionRejected,
                        stop,
                        exactStateRestored: snapshot() === before,
                        hooksRestored:
                            s.renderer.render === original &&
                            s.scene.onBeforeRender === hook,
                        glError,
                    });
                }
                return cycles;
            }, pose);
            for (const cycle of cycles)
                assert(
                    cycle.submissions === 12 &&
                        cycle.completed &&
                        cycle.faults === 0 &&
                        cycle.independentPose &&
                        cycle.corruptionRejected &&
                        cycle.exactStateRestored &&
                        cycle.hooksRestored &&
                        cycle.glError === 0 &&
                        Object.values(cycle.stop).every((v) => v === true)
                );
            await page.locator('#nav-2d-toggle').click();
            await page.waitForFunction(
                () =>
                    window.__normalDiagnostic.state.IS_2D_MODE &&
                    !window.__normalDiagnostic.state.isFlyingTo &&
                    !window.__normalDiagnostic.state.isUserInteracting,
                null,
                { timeout: 30000 }
            );
            const final2D = await page.evaluate(() => ({
                mode2D: window.__normalDiagnostic.state.IS_2D_MODE,
                fixedViewAbsent: window.__normalFixedView === undefined,
            }));
            assert(final2D.mode2D && final2D.fixedViewAbsent);
            assert.deepEqual(errors, []);
            save('smoke-' + variant, {
                variant,
                outside,
                initial,
                transitions,
                hostWindow,
                cycles,
                final2D,
                errors,
                actualMinifiedApplication: true,
                externalNetworkBlocked: true,
                terrainCoverageQualified: false,
                nativeQualified: false,
                performanceQualified: false,
                APKCreated: false,
            });
            console.log(
                JSON.stringify({
                    variant,
                    actualAppAndUITransitions: true,
                    cycles: cycles.length,
                    errors: 0,
                    terrainCoverageQualified: false,
                })
            );
        } catch (e) {
            save('smoke-' + variant + '-failure', {
                error: String(e.stack ?? e),
                errors,
            });
            throw e;
        } finally {
            await context.close();
            server.closeAllConnections();
            await new Promise((resolve) => server.close(resolve));
        }
    }
} finally {
    await browser.close();
}
