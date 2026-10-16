import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import crypto from 'node:crypto';
import { ROOT } from './driver.mjs';
import {
    complete2D,
    complete3D,
} from '../normal-camera-pair-local-2026-10-13/pilot/content-fixture.mjs';
import { createWindowClock } from '../normal-window-local-2026-10-12/window-runtime.mjs';
const exec = promisify(execFile);

export async function createFixture(name, faults = {}) {
    const auxiliary = path.join(ROOT, 'runs', name + '-aux');
    fs.mkdirSync(path.dirname(auxiliary), { recursive: true });
    fs.mkdirSync(auxiliary);
    const events = [],
        original = '  {"note":"fixture é💧","version":"old"}  ';
    const values = new Map([
        ['suntrail_settings', original],
        ['other-protected', 'fixture-only'],
    ]);
    const storage = {
        getItem: (k) => values.get(k) ?? null,
        setItem: (k, v) => values.set(k, v),
        removeItem: (k) => values.delete(k),
    };
    const scene = { onBeforeRender() {} },
        renderer = {},
        camera = {},
        originalHook = scene.onBeforeRender;
    let host = 1500000000n,
        activeTrace = false,
        unloaded = false,
        closed = false;
    const clock = createWindowClock({
        epoch: 'driver-fixture-epoch',
        now: () => Number(host - 1000000000n) / 1e6,
    });
    const two = complete2D(),
        before = await complete3D(),
        after = await complete3D();
    for (const value of [two, before.settle, after.settle])
        for (const sample of value.samples) sample.profile.source = 'swisstopo';
    for (const value of [before, after]) {
        for (const sample of value.samples) sample.profile.source = 'swisstopo';
        value.fingerprint.before.profile.source =
            value.fingerprint.after.profile.source = 'swisstopo';
        for (const capture of value.settle.captures)
            capture.raw.profile.source = 'swisstopo';
    }
    if (faults.captureMs) {
        two.maxFullMs = faults.captureMs;
        two.samples[0].observerMs = faults.captureMs;
    }
    if (faults.coverage) before.coverage.ratio = faults.coverage;
    if (faults.content)
        after.fingerprint.entries[0].color.sha256 = '0'.repeat(64);
    if (faults.scene) after.scene.pose.position[0] += 1;
    const act =
        (key, fn = () => {}) =>
        async (...args) => {
            events.push(key);
            if (faults.throwAt === key) throw Error('Injected ' + key);
            return fn(...args);
        };
    async function bridge(kind, payload, signal) {
        const input = path.join(auxiliary, kind + '-input.json'),
            output = path.join(auxiliary, kind + '-output.json');
        fs.writeFileSync(input, JSON.stringify(payload) + '\n', { flag: 'wx' });
        const runtime = JSON.parse(
            fs.readFileSync(path.join(ROOT, 'runtime.json'))
        );
        if (
            crypto
                .createHash('sha256')
                .update(fs.readFileSync(runtime.python))
                .digest('hex') !== runtime.pythonSHA256
        )
            throw Error('Python executable changed');
        const result = await exec(
            runtime.python,
            ['-B', path.join(ROOT, 'fixture_bridge.py'), kind, input, output],
            { timeout: 5000, maxBuffer: 128 * 1024, windowsHide: true, signal }
        );
        fs.writeFileSync(
            path.join(auxiliary, kind + '-stdout.log'),
            result.stdout,
            { flag: 'wx' }
        );
        fs.writeFileSync(
            path.join(auxiliary, kind + '-stderr.log'),
            result.stderr,
            { flag: 'wx' }
        );
        return JSON.parse(fs.readFileSync(output));
    }
    const io = {
        scope: 'owned-local-fixture',
        storage,
        events,
        host: {
            hostClockId: 'synthetic-node-driver-host',
            hostNowNs: () => host,
        },
        identity: {
            epoch: 'driver-fixture-epoch',
            bootId: 'synthetic-driver-boot',
        },
        preflight: act('preflight', () => ({
            diagnostic: true,
            unlocked: true,
            guidance: false,
            recording: false,
            thermalOK: true,
        })),
        effectiveProfile: act('profile', (plan) => {
            const actual = structuredClone(plan.expected);
            if (faults.profile) actual.RANGE++;
            return actual;
        }),
        residence2D: act('residence2D', () => two),
        prepare3D: act('prepared3D', () => before),
        startTrace: act('traceStart', () => {
            activeTrace = true;
            return { owned: true };
        }),
        readBrowser: act('browser', () => {
            host += 1000000n;
            const value = clock.sample();
            host += 1000000n;
            return value;
        }),
        readBoot: act('boot', () => {
            host += 1000000n;
            const boot = host + 99000000000n;
            const raw = `${boot / 1000000000n}.${String((boot / 10000000n) % 100n).padStart(2, '0')} 2.00\n`;
            host += 1000000n;
            return { bootId: io.identity.bootId, raw };
        }),
        begin: act('begin', () => clock.begin({ scene, renderer, camera })),
        anchorGap: act('gap', (duration) => {
            host += BigInt(duration) * 1000000n;
        }),
        waitWindow: act('window', async (duration, signal) => {
            if (faults.hang)
                return new Promise((_, reject) => {
                    if (!faults.uncooperative)
                        signal.addEventListener(
                            'abort',
                            () => reject(Error('Fixture window aborted')),
                            { once: true }
                        );
                });
            host += 1000000n;
            scene.onBeforeRender.call(scene, renderer, scene, camera);
            host += BigInt(duration - 2) * 1000000n;
            scene.onBeforeRender.call(scene, renderer, scene, camera);
            host += 1000000n;
        }),
        end: act('end', () => clock.end()),
        finishTrace: act('traceFinish', () => {
            activeTrace = false;
            return { stopped: true, evidenceKind: 'synthetic-query-fixture' };
        }),
        verifyAfter: act('verify', () => after),
        analyze: act('analysis', (request, signal) =>
            bridge('analyze-synthetic', request, signal)
        ),
        collectPSS: act('memory', (signal) =>
            bridge(
                'memory-synthetic',
                { kind: 'synthetic-memory-only' },
                signal
            )
        ),
        cancel: act('cancel', () => {
            const result = clock.cancel();
            activeTrace = false;
            return {
                windowHookRestored: !result.cancelled || result.hookRestored,
                viewHookRestored: true,
                traceStopped: true,
            };
        }),
        unload: act('unload', () => {
            unloaded = true;
            if (faults.unknownSettings)
                values.set('suntrail_settings', 'unknown-concurrent-value');
            return { unloaded: true };
        }),
        close: act('close', () => {
            closed = true;
            return { closed: true };
        }),
        verifyProtected: act('protected', () => {
            if (values.get('other-protected') !== 'fixture-only')
                throw Error('Protected marker changed');
            return { unchanged: true };
        }),
    };
    return {
        io,
        auxiliary,
        original,
        state: () => ({
            settings: storage.getItem('suntrail_settings'),
            unloaded,
            closed,
            activeTrace,
            hookRestored: scene.onBeforeRender === originalHook,
        }),
        cleanupPaths: [auxiliary, path.join(ROOT, 'runs', name)],
    };
}
