/* global window, WebGL2RenderingContext */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {
    root,
    evidenceRoot,
    pkg,
    read,
    record,
    guard,
    info,
    install,
    restoreDisk,
    connect,
    close,
    wait,
    binary,
    shell,
} from './device.mjs';
import { restore } from './restore.mjs';
assert.equal(process.argv[2], '--authorized-install-test');
assert(evidenceRoot !== root, 'Fresh attempt required after transfer failure');
assert(!fs.existsSync(evidenceRoot), 'Existing evidence');
fs.mkdirSync(evidenceRoot);
const pre = read('preflight'),
    results = [],
    failures = [];
let c;
const detach = async () => {
    const old = c;
    c = undefined;
    await close(old);
};
function capture() {
    const d = window.__normalDiagnostic,
        s = d.state;
    return {
        normal: d.snapshot(),
        revision: d.cleanupGuardRevision ?? 0,
        position: s.camera.position.toArray(),
        target: s.controls.target.toArray(),
        zoom: s.ZOOM,
        frame: s.renderer.info.render.frame,
        timeOrigin: performance.timeOrigin,
        angle: s.controls.getPolarAngle(),
        isFlying: s.isFlyingTo,
        tilting: s.isTiltTransitioning,
        processing: s.isProcessingTiles,
        simDate: s.simDate.toISOString(),
        shadow: s.SHADOWS,
        rendererShadow: s.renderer.shadowMap.enabled,
        canvas: {
            width: s.renderer.domElement.width,
            height: s.renderer.domElement.height,
        },
    };
}
async function captureStage(variant, stage) {
    const state = await c.page.evaluate(capture);
    record(variant + '-' + stage, state);
    const png = binary('exec-out', 'screencap', '-p');
    assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    fs.writeFileSync(evidenceRoot + '/' + variant + '-' + stage + '.png', png, {
        flag: 'wx',
    });
    return state;
}
async function waitLoaded(normals = false) {
    await c.page.waitForFunction(
        (need) => {
            const d = window.__normalDiagnostic;
            if (!d) return false;
            const s = d.state;
            if (s.isFlyingTo || s.isTiltTransitioning) return false;
            const ts = [...d.activeTiles.values()];
            return ts.some(
                (t) =>
                    t.status === 'loaded' &&
                    t.mesh?.visible &&
                    t.colorTex &&
                    (!need || (t.normalTex && t.pixelData))
            );
        },
        normals,
        { timeout: 30000, polling: 1000 }
    );
    await wait(1500);
}
async function physical() {
    return c.page.evaluate(async () => {
        const d = window.__normalDiagnostic;
        return Promise.all(
            [...d.activeTiles.values()]
                .filter(
                    (t) => t.status === 'loaded' && t.normalTex && t.pixelData
                )
                .map(async (t) => ({
                    key: t.key,
                    visible: t.mesh?.visible,
                    bytes: t.pixelData.byteLength,
                    elevationSha256: Array.from(
                        new Uint8Array(
                            await crypto.subtle.digest('SHA-256', t.pixelData)
                        )
                    )
                        .map((b) => b.toString(16).padStart(2, '0'))
                        .join(''),
                    normal: {
                        data: !!t.normalTex.isDataTexture,
                        format: t.normalTex.format,
                        width: t.normalTex.image?.width,
                        height: t.normalTex.image?.height,
                        bytes: t.normalTex.image?.data?.byteLength ?? null,
                    },
                    shaderBound:
                        t.mesh?.material?.userData?.shader?.uniforms?.uNormalMap
                            ?.value === t.normalTex,
                }))
        );
    });
}
try {
    guard();
    c = await connect();
    await c.page.waitForFunction(() => window.suntrailReady, null, {
        timeout: 45000,
    });
    const original = await c.page.evaluate(() =>
        Object.fromEntries(Object.entries(localStorage))
    );
    record('incoming-storage-private', original);
    await detach();
    for (const variant of ['reference', 'candidate']) {
        console.log('Starting functional admission: ' + variant);
        await restoreDisk();
        guard();
        const a = pre.artifacts[variant],
            installed = install(a.file, a.sha256);
        record(variant + '-install', installed);
        assert.equal(installed.after.uid, pre.before[pkg].uid);
        assert.equal(
            installed.after.firstInstallTime,
            pre.before[pkg].firstInstallTime
        );
        const errors = [],
            consoleErrors = [];
        try {
            c = await connect();
            c.page.on('pageerror', (e) => errors.push(e.message));
            c.page.on('console', (m) => {
                if (m.type() === 'error') consoleErrors.push(m.text());
            });
            await c.page.addInitScript((base) => {
                const old = JSON.parse(base.suntrail_settings ?? '{}');
                localStorage.setItem(
                    'suntrail_settings',
                    JSON.stringify({
                        ...old,
                        IS_2D_MODE: true,
                        PERFORMANCE_PRESET: 'balanced',
                        MAP_SOURCE: 'swisstopo',
                        LAST_LAT: 46.64177,
                        LAST_LON: 8.02655,
                        LAST_ZOOM: 14,
                        RESOLUTION: 64,
                        RANGE: 5,
                        SHOW_WEATHER: false,
                        SHOW_VEGETATION: false,
                        SHOW_BUILDINGS: false,
                        SHOW_SIGNPOSTS: false,
                        SHOW_HYDROLOGY: false,
                        RELIEF_EXAGGERATION: 1,
                        SHADOWS: true,
                        SHADOW_RES: 512,
                    })
                );
                window.__nativeDeleteJournal = [];
                for (const name of [
                    'deleteTexture',
                    'deleteFramebuffer',
                    'deleteBuffer',
                    'deleteVertexArray',
                ]) {
                    const original = WebGL2RenderingContext.prototype[name];
                    WebGL2RenderingContext.prototype[name] = function (
                        ...args
                    ) {
                        const before = this.getError(),
                            result = original.apply(this, args),
                            after = this.getError();
                        if (before || after) {
                            if (window.__nativeDeleteJournal.length < 128)
                                window.__nativeDeleteJournal.push({
                                    name,
                                    before,
                                    after,
                                    at: performance.now(),
                                });
                        }
                        return result;
                    };
                }
            }, original);
            await c.page.goto(
                'https://localhost/app.html?mode=test&tileDiagnostics=1',
                { waitUntil: 'domcontentloaded', timeout: 30000 }
            );
            await c.page.waitForFunction(
                () =>
                    window.suntrailReady &&
                    window.__normalDiagnostic?.state.renderer,
                null,
                { timeout: 45000 }
            );
            for (const selector of ['#aw-accept-btn', '#ob-skip'])
                if (await c.page.locator(selector).isVisible())
                    await c.page.locator(selector).click();
            assert.equal(
                await c.page.evaluate(() => window.__normalDiagnostic.variant),
                variant
            );
            if (variant === 'candidate')
                assert.equal(
                    await c.page.evaluate(
                        () => window.__normalDiagnostic.cleanupGuardRevision
                    ),
                    2
                );
            await c.page.evaluate(() => {
                const s = window.__normalDiagnostic.state;
                s.simDate = new Date('2026-06-21T12:00:00Z');
                s.isSunAnimating = false;
            });
            await waitLoaded(false);
            const twoD = await captureStage(variant, '2d');
            assert(twoD.normal.is2D);
            await c.page.locator('#nav-2d-toggle').click();
            await waitLoaded(true);
            const threeD = await captureStage(variant, '3d');
            assert(!threeD.normal.is2D);
            assert(threeD.normal.normalTextures > 0);
            const rasters = await physical();
            record(variant + '-physical', rasters);
            assert(rasters.length > 0, 'No physical normal/elevation evidence');
            assert(
                rasters.some((t) => t.visible && t.shaderBound),
                'No actual rendered shader binding'
            );
            if (variant === 'candidate') {
                assert(threeD.normal.rgTextures > 0);
                assert.equal(threeD.normal.bitmapTextures, 0);
                assert(
                    rasters.every(
                        (t) => t.normal.data && t.normal.format === 1030
                    )
                );
            } else {
                assert(threeD.normal.bitmapTextures > 0);
                assert.equal(threeD.normal.rgTextures, 0);
            }
            const gestureBefore = await c.page.evaluate(capture),
                png = binary('exec-out', 'screencap', '-p'),
                w = png.readUInt32BE(16),
                h = png.readUInt32BE(20);
            shell(
                `input swipe ${Math.round(w * 0.35)} ${Math.round(h * 0.45)} ${Math.round(w * 0.55)} ${Math.round(h * 0.45)} 400`
            );
            await wait(2000);
            const gestureAfter = await c.page.evaluate(capture);
            assert(
                JSON.stringify(gestureBefore.target) !==
                    JSON.stringify(gestureAfter.target) ||
                    JSON.stringify(gestureBefore.position) !==
                        JSON.stringify(gestureAfter.position),
                'Pan did not move'
            );
            assert(gestureAfter.frame > gestureBefore.frame);
            record(variant + '-pan', {
                before: gestureBefore,
                after: gestureAfter,
            });
            const box = await c.page
                .locator('#canvas-container canvas')
                .first()
                .boundingBox();
            assert(box);
            const cx = box.x + box.width * 0.5,
                cy = box.y + box.height * 0.45,
                r = Math.min(box.width * 0.18, 80),
                cdp = await c.page.context().newCDPSession(c.page);
            await cdp.send('Input.dispatchTouchEvent', {
                type: 'touchStart',
                touchPoints: [
                    { x: cx - r, y: cy, id: 1 },
                    { x: cx + r, y: cy, id: 2 },
                ],
            });
            for (let step = 1; step <= 5; step++) {
                await cdp.send('Input.dispatchTouchEvent', {
                    type: 'touchMove',
                    touchPoints: [
                        {
                            x: cx - r * (1 + step * 0.1),
                            y: cy + step * 3,
                            id: 1,
                        },
                        {
                            x: cx + r * (1 + step * 0.1),
                            y: cy + step * 3,
                            id: 2,
                        },
                    ],
                });
                await wait(80);
            }
            await cdp.send('Input.dispatchTouchEvent', {
                type: 'touchEnd',
                touchPoints: [],
            });
            await cdp.detach();
            await wait(2000);
            const pinch = await captureStage(variant, 'gestures');
            assert(
                JSON.stringify(pinch.position) !==
                    JSON.stringify(gestureAfter.position),
                'Pinch did not move camera'
            );
            record(variant + '-pinch', { before: gestureAfter, after: pinch });
            await c.page.locator('#nav-2d-toggle').click();
            await waitLoaded(false);
            assert((await c.page.evaluate(capture)).normal.is2D);
            await c.page.locator('#nav-2d-toggle').click();
            await waitLoaded(true);
            await captureStage(variant, 'warm-3d');
            const context = await c.page.evaluate(async () => {
                const s = window.__normalDiagnostic.state,
                    renderer = s.renderer,
                    canvas = renderer.domElement,
                    gl = renderer.getContext(),
                    ext = gl.getExtension('WEBGL_lose_context');
                if (!ext) throw Error('No real context loss extension');
                const beforeFrame = renderer.info.render.frame,
                    startOrigin = performance.timeOrigin;
                let lost = false,
                    restored = false;
                canvas.addEventListener(
                    'webglcontextlost',
                    () => (lost = true),
                    { once: true }
                );
                canvas.addEventListener(
                    'webglcontextrestored',
                    () => (restored = true),
                    { once: true }
                );
                ext.loseContext();
                await new Promise((r) => setTimeout(r, 500));
                ext.restoreContext();
                const started = performance.now();
                while (!restored && performance.now() - started < 1800)
                    await new Promise((r) => setTimeout(r, 50));
                return {
                    lost,
                    restored,
                    beforeFrame,
                    startOrigin,
                    timeOrigin: performance.timeOrigin,
                    contextLost: gl.isContextLost(),
                };
            });
            record(variant + '-context-events', context);
            assert(
                context.lost &&
                    context.restored &&
                    !context.contextLost &&
                    context.startOrigin === context.timeOrigin,
                'Real restoration failed'
            );
            await waitLoaded(true);
            const restored = await captureStage(variant, 'restored');
            assert.equal(restored.timeOrigin, context.startOrigin);
            assert(restored.frame > 0, 'No draw after counter reset');
            shell(
                `input swipe ${Math.round(w * 0.45)} ${Math.round(h * 0.45)} ${Math.round(w * 0.47)} ${Math.round(h * 0.45)} 250`
            );
            await wait(1200);
            const resumed = await c.page.evaluate(capture);
            record(variant + '-restored-progress', {
                before: restored,
                after: resumed,
                counterResetExpected: true,
            });
            assert(
                resumed.frame > restored.frame,
                'Draw counter did not advance within restored context'
            );
            assert.equal(resumed.timeOrigin, restored.timeOrigin);
            const journal = await c.page.evaluate(
                () => window.__nativeDeleteJournal
            );
            record(variant + '-delete-journal', journal);
            record(variant + '-browser-errors', { errors, consoleErrors });
            assert.deepEqual(errors, []);
            if (variant === 'candidate')
                assert.deepEqual(journal, [], 'Candidate GL cleanup errors');
            const stablePid = shell('pidof ' + pkg).trim() === c.pid;
            assert(stablePid);
            guard();
            assert.equal(info(pkg).sha256, a.sha256);
            results.push({
                variant,
                twoD,
                threeD,
                physicalCount: rasters.length,
                realContextRestored: true,
                nativePan: true,
                cdpPinch: true,
                stablePid,
                deleteErrors: journal.length,
                presentationMeasured: false,
                nativePerformanceQualified: false,
            });
            record(variant + '-result', results.at(-1));
            console.log('Completed functional admission: ' + variant);
        } finally {
            await detach();
        }
    }
} catch (e) {
    failures.push({ phase: 'admission', error: String(e.stack ?? e) });
    console.error(e.message);
} finally {
    try {
        await detach();
    } catch (e) {
        failures.push({ phase: 'detach', error: String(e.stack ?? e) });
    }
    try {
        await restore();
    } catch (e) {
        failures.push({ phase: 'restoration', error: String(e.stack ?? e) });
    }
    record('execution', {
        at: new Date().toISOString(),
        completed: failures.length === 0,
        results,
        failures,
        presentationMeasured: false,
        nativePerformanceQualified: false,
        push: false,
    });
    console.log(
        JSON.stringify({
            completed: failures.length === 0,
            variantsCompleted: results.length,
            failures: failures.map((f) => f.phase),
        })
    );
    if (failures.length) process.exitCode = 1;
}
