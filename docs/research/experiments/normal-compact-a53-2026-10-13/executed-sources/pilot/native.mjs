import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { AUTHORIZATION } from './pilot.mjs';
import * as device from './device.mjs';
import { restore } from './restore.mjs';
import { enter3D } from '../../normal-measurement-local-2026-10-12/enter-3d.mjs';
import { startFixedView } from '../../normal-measurement-local-2026-10-12/fixed-view-submission.mjs';
import { measureCoverage } from '../../normal-measurement-local-2026-10-12/coverage.mjs';
import { admitResidencePair } from '../../normal-residency-local-2026-10-12/residency.mjs';
import { admitContentPair } from '../../normal-compact-witness-local-2026-10-13/content.mjs';
import {
    createHostClock,
    collectAnchors,
    readWindowMarker,
    assembleWindow,
} from '../../normal-window-local-2026-10-12/collector.mjs';
import { startFrameTrace } from './trace-capture.mjs';
import { validateObservation, requireNormalFormat } from './settle.mjs';
import { collectCapturedResidence } from '../../normal-capture-local-2026-10-13/collector.mjs';
import { createCaptureReaders } from './capture-readers.mjs';
const preparedRoot = path.dirname(fileURLToPath(import.meta.url));
const policy = Object.freeze({
    browserPrecisionNs: 2000000,
    maxRelativeDriftPpm: 100,
    physicalBoundsMeasured: false,
});

// Import is inert. These functions are called only by the authorized entry point.
export async function createNativeIO(overrides = {}, helpers = {}) {
    const {
        root,
        read,
        record,
        guard,
        install,
        restoreDisk,
        connect,
        close,
        wait,
        adb,
        serial,
        ids,
        info,
        run,
        shell,
        storageManifest,
        dataManifest,
    } = { ...device, ...overrides };
    const transitionTo3D = helpers.enter3D ?? enter3D;
    const readStable3D = helpers.settle3D ?? (() => settle(false)),
        readCoverage = helpers.coverage ?? (() => coverage()),
        readFingerprint = helpers.fingerprint ?? (() => fingerprint());
    let c,
        original,
        pre,
        trace,
        traceFinished,
        variant,
        pageErrors = [];
    const clock = createHostClock();
    const evaluate = (fn, arg) => {
        assert(c, 'Diagnostic page connection required');
        return c.page.evaluate(fn, arg);
    };
    const cancelClock = async () => {
        if (!c) return;
        const result = await evaluate(
            () =>
                window.__residencyDiagnostic?.clock.cancel() ?? {
                    cancelled: false,
                }
        );
        assert(
            result.cancelled === false || result.hookRestored === true,
            'Clock hook ownership/restore failed'
        );
    };
    const unpin = async () => {
        if (c) await evaluate(() => window.__normalFixedView?.stop());
    };
    const closeConnection = async () => {
        if (!c) return;
        const owned = c;
        c = undefined;
        await close(owned);
    };
    const detach = async () => {
        const errors = [];
        for (const fn of [cancelClock, unpin, closeConnection]) {
            try {
                await fn();
            } catch (e) {
                errors.push(e);
            }
        }
        if (errors.length)
            throw new AggregateError(errors, 'Diagnostic detach failed');
    };
    const assertPage = () =>
        assert.deepEqual(pageErrors, [], 'Diagnostic page errors');
    const readers = createCaptureReaders({
        evaluate,
        record: (name, value) =>
            record((variant ?? 'incoming') + '-' + name, value),
        now: () => Number(process.hrtime.bigint()) / 1e6,
    });
    const residence = () => readers.residence();
    function requireResidence(a, b) {
        const gate = admitResidencePair(a, b);
        assert(gate.residenceMatched, JSON.stringify(gate));
        return gate;
    }
    function requireContent(a, b) {
        const gate = admitContentPair(
            a.fingerprint,
            b.fingerprint,
            a.samples,
            b.samples
        );
        assert(gate.contentMatched, JSON.stringify(gate));
        return gate;
    }
    async function settle(mode2D) {
        const result = await collectCapturedResidence({
            readReady: () =>
                evaluate(() => window.__residencyDiagnostic.ready()),
            readRaw: () => readers.raw(),
            wait,
            now: () => Number(process.hrtime.bigint() / 1000000n),
            mode2D,
            onFailure: (value) =>
                record(
                    variant + '-settle-failure-' + (mode2D ? '2d' : '3d'),
                    value
                ),
        });
        assertPage();
        return result;
    }
    async function boundarySamples() {
        const samples = [];
        for (let i = 0; i < 3; i++) {
            if (i) await wait(550);
            const s = await residence();
            validateObservation(s, false);
            samples.push(s);
        }
        requireResidence(samples, samples);
        return samples;
    }
    const coverage = () =>
        evaluate(
            `(()=>{const d=window.__normalDiagnostic,s=d.state,f=window.__normalFixedView,wrapped=s.renderer.render;f.apply();s.renderer.render=f.original;try{return (${measureCoverage.toString()})({renderer:s.renderer,camera:s.camera,scene:s.scene,shadow:s.sunLight.shadow.map,tiles:[...d.activeTiles.values(),...d.fadingOutTiles.values()]});}finally{s.renderer.render=wrapped;f.apply();}})()`
        );
    const sceneSnapshot = () =>
        evaluate(() => {
            const d = window.__normalDiagnostic,
                s = d.state,
                f = window.__normalFixedView;
            return {
                normal: d.snapshot(),
                origin: { ...s.originTile },
                pose: f.requested,
                observation: { ...f.observation },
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
                dimensions: [
                    s.renderer.domElement.width,
                    s.renderer.domElement.height,
                ],
            };
        });
    const exactScene = (s) => ({
        origin: s.origin,
        pose: s.pose,
        profile: s.profile,
        dimensions: s.dimensions,
    });
    async function fingerprint() {
        const value = await readers.fingerprint();
        assert(value.complete && value.performanceWindow === false);
        return value;
    }
    async function drainTrace() {
        if (!trace || traceFinished) return;
        traceFinished = await trace.finish();
        record(variant + '-trace', traceFinished);
    }
    const boot = () => {
        const rows = shell('cat /proc/sys/kernel/random/boot_id /proc/uptime')
            .trim()
            .split(/\r?\n/);
        assert.equal(rows.length, 2);
        assert(/^[a-f0-9-]{36}$/.test(rows[0]));
        assert(/^\d+\.\d{2}\s+\d+\.\d{2}$/.test(rows[1]));
        return { bootId: rows[0], raw: rows[1] };
    };
    const clockIO = {
        ...clock,
        readBrowser: () =>
            evaluate(() => window.__residencyDiagnostic.clock.sample()),
        readBoot: boot,
        begin: () => evaluate(() => window.__residencyDiagnostic.clock.begin()),
        end: () => evaluate(() => window.__residencyDiagnostic.clock.end()),
    };
    return {
        async prepare() {
            for (const script of ['preflight.mjs', 'backup-data.mjs']) {
                execFileSync(
                    process.execPath,
                    [preparedRoot + '/' + script, AUTHORIZATION],
                    { stdio: 'inherit', timeout: 240000, windowsHide: true }
                );
            }
            pre = read('preflight');
            assert(read('data-backup').sha256);
        },
        async captureSettings() {
            guard();
            c = await connect();
            await c.page.waitForFunction(() => window.suntrailReady, null, {
                timeout: 45000,
            });
            original = await evaluate(() =>
                Object.fromEntries(Object.entries(localStorage))
            );
            record('incoming-storage-private', original);
        },
        guard,
        restoreBaseline: restoreDisk,
        install(v) {
            variant = v;
            return install(pre.artifacts[v].file, pre.artifacts[v].sha256);
        },
        async open(v) {
            pageErrors = [];
            c = await connect();
            c.page.on('pageerror', (e) =>
                pageErrors.push(String(e.stack ?? e))
            );
            await c.page.addInitScript((settings) => {
                for (const [key, value] of Object.entries(settings))
                    localStorage.setItem(key, value);
                const values = {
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
                };
                for (const [key, value] of Object.entries(values))
                    localStorage.setItem(key, JSON.stringify(value));
            }, original);
            await c.page.goto('https://localhost/app.html?mode=test', {
                waitUntil: 'domcontentloaded',
                timeout: 45000,
            });
            await c.page.waitForFunction(
                () =>
                    window.suntrailReady &&
                    window.__normalDiagnostic &&
                    window.__residencyDiagnostic?.clock &&
                    typeof window.__residencyDiagnostic.ready === 'function',
                null,
                { timeout: 45000 }
            );
            assert.equal(
                await evaluate(() => window.__normalDiagnostic.variant),
                v
            );
            if (v === 'candidate')
                assert.equal(
                    await evaluate(
                        () => window.__normalDiagnostic.cleanupGuardRevision
                    ),
                    2
                );
            for (const selector of ['#aw-accept-btn', '#ob-skip']) {
                const button = c.page.locator(selector);
                if ((await button.count()) && (await button.isVisible()))
                    await button.click({ timeout: 5000 });
            }
            assertPage();
        },
        async admit2D() {
            const result = await settle(true);
            record(variant + '-2d-residence', result);
            return result;
        },
        match2D(a, b) {
            return requireResidence(a.samples, b.samples);
        },
        async prepare3D() {
            const transition = await transitionTo3D(c.page, (name, value) =>
                record(variant + '-' + name, value)
            );
            const origin = await evaluate(() => ({
                ...window.__normalDiagnostic.state.originTile,
            }));
            const pose = {
                position: [0, 19000, 9000],
                target: [0, 1500, 0],
                origin,
            };
            await evaluate(() => {
                const s = window.__normalDiagnostic.state;
                s.simDate = new Date('2026-06-21T12:00:00+02:00');
                s.isSunAnimating = false;
            });
            await evaluate(startFixedView, pose);
            const stable = await readStable3D();
            await record(variant + '-3d-residence', stable);
            const cover = await readCoverage();
            await record(variant + '-coverage-before-content', cover);
            assert(
                cover.admitted &&
                    cover.ratio >= 0.95 &&
                    cover.elapsedMs <= 1500,
                'Viewport coverage failed'
            );
            const content = await readFingerprint(),
                samples = await boundarySamples();
            requireResidence(stable.samples, samples);
            const result = {
                transition,
                pose,
                coverage: cover,
                fingerprint: content,
                samples,
                scene: await sceneSnapshot(),
                settle: stable,
            };
            requireContent(result, result);
            requireNormalFormat(result.scene.normal, variant);
            assert.equal(result.scene.observation.rejected, 0);
            assert(
                result.scene.observation.submissions > 0 &&
                    result.scene.observation.sceneHookObserved
            );
            record(variant + '-prepared', result);
            return result;
        },
        matchPrepared(a, b) {
            requireResidence(a.samples, b.samples);
            requireContent(a, b);
            assert.deepEqual(
                exactScene(a.scene),
                exactScene(b.scene),
                'Prepared scene mismatch'
            );
        },
        async startTrace(v) {
            trace = undefined;
            traceFinished = undefined;
            trace = await startFrameTrace({
                folder: root,
                label: 'normal-compact-witness-v1-' + v,
                durationMs: 70000,
                io: {
                    exists: (remote) =>
                        shell(
                            `if test -e '${remote}'; then echo yes; else echo no; fi`
                        ).trim() === 'yes',
                    spawn: (_config, remote) =>
                        spawn(
                            adb,
                            [
                                '-s',
                                serial,
                                'shell',
                                'perfetto',
                                '--txt',
                                '-c',
                                '-',
                                '-o',
                                remote,
                            ],
                            {
                                windowsHide: true,
                                stdio: ['pipe', 'pipe', 'pipe'],
                            }
                        ),
                    now: () => Number(process.hrtime.bigint() / 1000000n),
                    wait,
                    pull: (remote, local) => run('pull', remote, local),
                    remove: (remote) => shell(`rm '${remote}'`),
                },
            });
        },
        async measure(durationMs) {
            assert.equal(durationMs, 30000);
            const sample = await clockIO.readBrowser(),
                bootId = boot().bootId;
            const anchors = await collectAnchors({
                io: clockIO,
                phase: 'before',
                ...clock,
                epoch: sample.epoch,
                bootId,
            });
            for (const a of anchors)
                assert(
                    BigInt(a.hostEndNs) - BigInt(a.hostStartNs) <= 250000000n,
                    'Slow anchor before measurement'
                );
            await wait(20);
            const begin = await readWindowMarker({
                io: clockIO,
                action: 'begin',
            });
            await wait(durationMs);
            const end = await readWindowMarker({ io: clockIO, action: 'end' });
            const window = assembleWindow(begin, end, { ...clock, bootId });
            assert(
                window.completed &&
                    window.faults === 0 &&
                    window.submissionCount > 0
            );
            assert(
                window.endMs - window.startMs >= 30000 &&
                    window.endMs - window.startMs <= 35000
            );
            await wait(20);
            anchors.push(
                ...(await collectAnchors({
                    io: clockIO,
                    phase: 'after',
                    ...clock,
                    epoch: sample.epoch,
                    bootId,
                }))
            );
            const result = {
                anchors,
                window,
                policy,
                actualBrowserMarkers: true,
                forcedRaf: false,
                presentedFramesCounted: false,
            };
            record(variant + '-window', result);
            assertPage();
            return result;
        },
        async verifyAfter(before) {
            const samples = await boundarySamples();
            requireResidence(before.samples, samples);
            const cover = await coverage();
            assert(
                cover.admitted && cover.ratio >= 0.95 && cover.elapsedMs <= 1500
            );
            const content = await fingerprint(),
                postSamples = await boundarySamples();
            requireResidence(samples, postSamples);
            const result = {
                samples: postSamples,
                fingerprint: content,
                coverage: cover,
                scene: await sceneSnapshot(),
            };
            requireContent(before, result);
            requireNormalFormat(result.scene.normal, variant);
            assert.deepEqual(
                exactScene(before.scene),
                exactScene(result.scene)
            );
            assert.equal(result.scene.observation.rejected, 0);
            assert(
                result.scene.observation.submissions >
                    before.scene.observation.submissions
            );
            assertPage();
            record(variant + '-after', result);
            return result;
        },
        async finishTrace() {
            await drainTrace();
            execFileSync('python', [preparedRoot + '/analyze.py', variant], {
                stdio: 'inherit',
                timeout: 150000,
                windowsHide: true,
            });
            return read(variant + '-analysis');
        },
        matchCompleted(results) {
            const [a, b] = results;
            requireContent(a.after, b.after);
            assert.deepEqual(
                exactScene(a.after.scene),
                exactScene(b.after.scene)
            );
        },
        cancelClock,
        unpin,
        close: closeConnection,
        detach,
        drainTrace,
        restore,
        async verifyPreparation() {
            // Backup failures cannot have installed/opened a candidate.
            if (!fs.existsSync(root + '/preflight.json'))
                return { noInstallOrPageLaunch: true, backupAdmitted: false };
            const p = read('preflight');
            assert.deepEqual(
                Object.fromEntries(ids.map((id) => [id, info(id)])),
                p.before
            );
            assert.deepEqual(storageManifest(), p.storageManifest);
            assert.deepEqual(dataManifest(), p.dataManifest);
            assert.equal(run('forward', '--list'), p.forwards);
            return {
                noInstallOrPageLaunch: true,
                backedDirectoriesUntouched: true,
            };
        },
        record: (result) =>
            record('pilot-result', { at: new Date().toISOString(), ...result }),
    };
}
