import { enter3D } from '../enter-3d.mjs';
/* global window */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import {
    root,
    read,
    record,
    guard,
    install,
    restoreDisk,
    connect,
    close,
    wait,
} from './device.mjs';
import { restore } from './restore.mjs';
import { startFixedView } from '../fixed-view-submission.mjs';
import { measureCoverage } from '../coverage.mjs';
// This file is prepared locally; no execution without the separate human approval.
assert.equal(process.argv[2], '--authorized-measurement-admission');
assert(
    !fs.existsSync(root + '/preflight.json'),
    'Fresh campaign evidence required'
);
for (const script of ['preflight.mjs', 'backup-data.mjs'])
    execFileSync(
        process.execPath,
        [root + '/' + script, '--authorized-measurement-admission'],
        { stdio: 'inherit', timeout: 240000, windowsHide: true }
    );
const pre = read('preflight'),
    results = [],
    failures = [];
let c;
async function detach() {
    if (c) {
        try {
            await c.page.evaluate(() => window.__normalFixedView?.stop());
        } finally {
            await close(c);
            c = undefined;
        }
    }
}
function snapshot() {
    const d = window.__normalDiagnostic,
        s = d.state;
    return {
        normal: d.snapshot(),
        origin: { ...s.originTile },
        pose: window.__normalFixedView.requested,
        currentPoseExact: window.__normalFixedView.assertPose(),
        renderObservation: window.__normalFixedView.observation,
        frame: s.renderer.info.render.frame,
        profile: {
            mode2D: s.IS_2D_MODE,
            preset: s.PERFORMANCE_PRESET,
            source: s.MAP_SOURCE,
            resolution: s.RESOLUTION,
            range: s.RANGE,
            relief: s.RELIEF_EXAGGERATION,
            shadows: s.SHADOWS,
            date: s.simDate.toISOString(),
            dpr: s.renderer.getPixelRatio(),
        },
        dimensions: [s.renderer.domElement.width, s.renderer.domElement.height],
    };
}
async function coverage() {
    return c.page.evaluate(
        `(()=>{const d=window.__normalDiagnostic,s=d.state,f=window.__normalFixedView,wrapped=s.renderer.render;f.apply();s.renderer.render=f.original;try{return (${measureCoverage.toString()})({renderer:s.renderer,camera:s.camera,scene:s.scene,shadow:s.sunLight.shadow.map,tiles:[...d.activeTiles.values(),...d.fadingOutTiles.values()]});}finally{s.renderer.render=wrapped;f.apply();}})()`
    );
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
    record('native-incoming-storage-private', original);
    await detach();
    for (const variant of ['reference', 'candidate']) {
        await restoreDisk();
        const a = pre.artifacts[variant];
        record('native-' + variant + '-install', install(a.file, a.sha256));
        c = await connect();
        const errors = [];
        c.page.on('pageerror', (e) => errors.push(e.message));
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
        }, original);
        await c.page.goto('https://localhost/app.html?mode=test', {
            waitUntil: 'domcontentloaded',
            timeout: 30000,
        });
        await c.page.waitForFunction(
            () =>
                window.suntrailReady &&
                window.__normalDiagnostic?.state.controls,
            null,
            { timeout: 45000 }
        );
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
        for (const sel of ['#aw-accept-btn', '#ob-skip'])
            if (await c.page.locator(sel).isVisible())
                await c.page.locator(sel).click();
        await enter3D(c.page, (name, value) =>
            record('native-' + variant + '-' + name, value)
        );
        const origin = await c.page.evaluate(() => ({
            ...window.__normalDiagnostic.state.originTile,
        }));
        await c.page.evaluate(() => {
            const s = window.__normalDiagnostic.state;
            s.simDate = new Date('2026-06-21T12:00:00Z');
            s.isSunAnimating = false;
        });
        record(
            'native-' + variant + '-pin',
            await c.page.evaluate(startFixedView, {
                position: [0, 19000, 9000],
                target: [0, 1500, 0],
                origin,
            })
        );
        await c.page.waitForFunction(
            () => {
                const d = window.__normalDiagnostic,
                    s = d.state;
                return (
                    !s.isProcessingTiles &&
                    d.fadingOutTiles.size === 0 &&
                    d.activeTiles.size > 0 &&
                    d.activeTiles.size <= 128 &&
                    [...d.activeTiles.values()].every(
                        (t) =>
                            t.status === 'loaded' &&
                            t.pixelData &&
                            t.normalTex &&
                            !t.usesFallbackColor
                    )
                );
            },
            null,
            { timeout: 30000, polling: 1000 }
        );
        const before = await c.page.evaluate(snapshot),
            first = await coverage(),
            afterPreparation = await c.page.evaluate(snapshot);
        record('native-' + variant + '-before', {
            before,
            coverage: first,
            afterPreparation,
        });
        assert(first.admitted, 'Coverage below 95%');
        if (variant === 'candidate')
            assert(
                before.normal.rgTextures > 0 &&
                    before.normal.bitmapTextures === 0
            );
        else
            assert(
                before.normal.bitmapTextures > 0 &&
                    before.normal.rgTextures === 0
            );
        await wait(30000);
        const after = await c.page.evaluate(snapshot),
            last = await coverage();
        record('native-' + variant + '-after', {
            after,
            coverage: last,
            errors,
        });
        assert(
            last.admitted &&
                before.renderObservation.submissions > 0 &&
                before.renderObservation.rejected === 0 &&
                after.renderObservation.rejected === 0
        );
        assert(
            after.renderObservation.submissions >
                afterPreparation.renderObservation.submissions,
            'No actual scene submission during 30s'
        );
        assert.deepEqual(
            before.renderObservation.lastSubmitted,
            after.renderObservation.lastSubmitted
        );
        assert.deepEqual(before.pose, after.pose);
        assert(after.frame > afterPreparation.frame);
        assert.deepEqual(before.profile, after.profile);
        assert.deepEqual(errors, []);
        const physical = await c.page.evaluate(async () =>
            Promise.all(
                [...window.__normalDiagnostic.activeTiles.values()].map(
                    async (t) => ({
                        key: t.key,
                        zoom: t.zoom,
                        world: [t.worldX, t.worldZ],
                        size: t.tileSizeMeters,
                        scale: t.elevScale,
                        offset: t.elevOffset.toArray(),
                        colorOffset: t.colorOffset.toArray(),
                        colorScale: t.colorScale,
                        resolution: t.currentResolution,
                        bytes: t.pixelData.byteLength,
                        sha256: Array.from(
                            new Uint8Array(
                                await crypto.subtle.digest(
                                    'SHA-256',
                                    t.pixelData
                                )
                            )
                        )
                            .map((b) => b.toString(16).padStart(2, '0'))
                            .join(''),
                    })
                )
            )
        );
        physical.sort((a, b) => a.key.localeCompare(b.key));
        record('native-' + variant + '-physical', physical);
        results.push({
            variant,
            before,
            after,
            physical,
            coverage: [first, last],
            errors,
        });
        guard();
        await detach();
    }
    assert.deepEqual(
        results[0].before.pose,
        results[1].before.pose,
        'A/B pose mismatch'
    );
    assert.deepEqual(results[0].before.origin, results[1].before.origin);
    assert.deepEqual(results[0].before.profile, results[1].before.profile);
    assert.deepEqual(
        results[0].before.dimensions,
        results[1].before.dimensions
    );
    assert.deepEqual(
        results[0].physical,
        results[1].physical,
        'A/B physical population mismatch'
    );
} catch (e) {
    failures.push({
        phase: 'measurement-admission',
        error: String(e.stack ?? e),
    });
} finally {
    try {
        await detach();
    } catch (e) {
        failures.push({ phase: 'detach', error: String(e.stack ?? e) });
    }
    try {
        await restore();
    } catch (e) {
        failures.push({ phase: 'restore', error: String(e.stack ?? e) });
    }
    record('native-admission', {
        at: new Date().toISOString(),
        completed: failures.length === 0,
        results,
        failures,
        newTrace: false,
        pssMeasured: false,
        nativePerformanceQualified: false,
        scope: 'Two fixed-view 30s tool-admission passages only; no FPS/PSS/energy claim',
    });
    if (failures.length) process.exitCode = 1;
}
