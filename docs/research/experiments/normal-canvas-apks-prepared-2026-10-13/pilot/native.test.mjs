import test from 'node:test';
import assert from 'node:assert/strict';
import { createNativeIO } from './native.mjs';
import { createWindowClock } from '../../normal-window-local-2026-10-12/window-runtime.mjs';
import { collectResidence, requireNormalFormat } from './settle.mjs';
import { close as deviceClose } from './device.mjs';
function fixture({ foreignHook = false } = {}) {
    const calls = [],
        originalHook = () => {};
    const scene = { onBeforeRender: originalHook },
        renderer = {},
        camera = {};
    let now = 0;
    const clock = createWindowClock({
        epoch: 'native-adapter-test',
        now: () => ++now,
    });
    globalThis.window = {
        __residencyDiagnostic: { clock },
        __normalFixedView: {
            stop() {
                calls.push('unpin');
                assert.equal(
                    scene.onBeforeRender,
                    foreignHook ? otherHook : originalHook
                );
            },
        },
    };
    globalThis.localStorage = { saved: 'value' };
    const otherHook = () => {};
    const page = {
        waitForFunction: async () => {},
        evaluate: async (fn, arg) => fn(arg),
    };
    const overrides = {
        guard() {
            calls.push('guard');
        },
        connect: async () => ({ page }),
        close: async () => {
            calls.push('close');
        },
        record: (name, data) => {
            calls.push({ name, data });
        },
    };
    return {
        calls,
        overrides,
        page,
        clock,
        scene,
        renderer,
        camera,
        originalHook,
        otherHook,
    };
}
test('adapter cancels actual clock before unpin/close, including already ended clock', async () => {
    const f = fixture(),
        io = await createNativeIO(f.overrides);
    await io.captureSettings();
    f.clock.begin(f);
    f.scene.onBeforeRender(f.renderer, f.scene, f.camera);
    await io.detach();
    assert.deepEqual(f.calls.slice(-2), ['unpin', 'close']);
    assert.equal(f.scene.onBeforeRender, f.originalHook);
    assert.equal(f.clock.end instanceof Function, true);
});
test('adapter accepts idle clock cancel and closes connection', async () => {
    const f = fixture(),
        io = await createNativeIO(f.overrides);
    await io.captureSettings();
    await io.detach();
    assert.deepEqual(f.calls.slice(-2), ['unpin', 'close']);
});
test('foreign hook fails cleanup but still unpins and closes', async () => {
    const f = fixture({ foreignHook: true }),
        io = await createNativeIO(f.overrides);
    await io.captureSettings();
    f.clock.begin(f);
    f.scene.onBeforeRender = f.otherHook;
    await assert.rejects(io.detach(), /detach failed/);
    assert.deepEqual(f.calls.slice(-2), ['unpin', 'close']);
    assert.equal(f.scene.onBeforeRender, f.otherHook);
});
test('3D transition receives bounded helper record callback', async () => {
    const f = fixture(),
        io = await createNativeIO(f.overrides, {
            enter3D: async (page, record) => {
                assert.equal(page, f.page);
                assert.equal(typeof record, 'function');
                record('initial-3d-guard', { is2D: true });
                throw Error('Stop before real camera');
            },
        });
    await io.captureSettings();
    await assert.rejects(io.prepare3D(), /Stop before real camera/);
    assert(
        f.calls.some(
            (c) => typeof c === 'object' && c.name.endsWith('-initial-3d-guard')
        )
    );
    await io.close();
});
function observation(t, changes = {}) {
    return {
        schema: 1,
        atMs: t,
        observerMs: 1,
        cache: {
            entries: [{ key: 'tile', pixelDataBytes: 4 }],
            lru: ['tile'],
            pinnedKeys: ['tile'],
        },
        active: [{ key: 'active', cacheKey: 'tile', status: 'loaded' }],
        fading: [],
        prefetch: [],
        queue: {
            loadKeys: [],
            buildKeys: [],
            loading: 0,
            processingLoad: false,
            processingBuild: false,
        },
        workers: {
            tasks: 0,
            pending: 0,
            inFlight: 0,
            dispatched: 0,
            busyWorkers: 0,
        },
        processing: false,
        profile: { mode2D: true },
        origin: {},
        ...changes,
    };
}
function settleInput(read) {
    let now = 0,
        failure;
    return {
        input: {
            mode2D: true,
            now: () => now,
            wait: async (ms) => {
                now += ms;
            },
            read: () => read(now),
            onFailure: (v) => {
                failure = v;
            },
        },
        getFailure: () => failure,
    };
}
test('readiness waits pending work then admits three stable samples spanning 1s', async () => {
    const f = settleInput((t) =>
        observation(t, t < 1100 ? { processing: true } : {})
    );
    const result = await collectResidence(f.input);
    assert.equal(result.observations, 5);
    assert.equal(result.samples.length, 3);
    assert.equal(result.samples.at(-1).atMs - result.samples[0].atMs, 1100);
});
test('expensive observation is immediately rejected, never retried away', async () => {
    let calls = 0;
    const f = settleInput((t) => {
        calls++;
        return observation(t, { observerMs: 5.001 });
    });
    await assert.rejects(collectResidence(f.input), /5 ms/);
    assert.equal(calls, 1);
});
test('missing work counter rejects immediately', async () => {
    const f = settleInput((t) => {
        const s = observation(t);
        delete s.workers.dispatched;
        return s;
    });
    await assert.rejects(collectResidence(f.input), /work counter/);
});
test('never quiet cache stops within one deadline and retains final bounded samples', async () => {
    const f = settleInput((t) => observation(t, { processing: true }));
    await assert.rejects(collectResidence(f.input), /60s deadline/);
    assert.equal(f.getFailure().samples.length, 3);
    assert(f.getFailure().observations <= 110);
});
test('device cleanup attempts stop even when browser close and forward removal fail', async () => {
    const calls = [];
    await assert.rejects(
        deviceClose(
            {
                port: '12345',
                browser: {
                    close: async () => {
                        calls.push('browser');
                        throw Error('browser failure');
                    },
                },
            },
            {
                runCommand: (...args) => {
                    calls.push(args);
                    throw Error('forward failure');
                },
                shellCommand: (command) => {
                    calls.push(command);
                },
            }
        ),
        (error) => error instanceof AggregateError && error.errors.length === 2
    );
    assert.equal(calls[0], 'browser');
    assert.deepEqual(calls[1], ['forward', '--remove', 'tcp:12345']);
    assert.equal(calls[2], 'am force-stop com.suntrail.threejs.diagnostic');
});
test('native adapter brackets actual browser markers and counts callback without forcing render', async () => {
    const f = fixture();
    let time = 100000,
        active = false;
    const clock = createWindowClock({
        epoch: 'document-30s-test',
        now: () => time,
    });
    window.__residencyDiagnostic.clock = {
        sample: clock.sample,
        cancel: clock.cancel,
        begin: () => {
            active = true;
            return clock.begin(f);
        },
        end: () => {
            active = false;
            return clock.end();
        },
    };
    const io = await createNativeIO({
        ...f.overrides,
        shell: () =>
            '01234567-89ab-cdef-0123-456789abcdef\n' +
            (time / 1000).toFixed(2) +
            ' 10.00\n',
        wait: async (ms) => {
            time += ms;
            if (active) f.scene.onBeforeRender(f.renderer, f.scene, f.camera);
        },
    });
    await io.captureSettings();
    const result = await io.measure(30000);
    assert.equal(result.anchors.length, 8);
    assert.equal(result.window.endMs - result.window.startMs, 30000);
    assert.equal(result.window.submissionCount, 1);
    assert.equal(result.forcedRaf, false);
    assert.equal(result.presentedFramesCounted, false);
    assert.equal(f.scene.onBeforeRender, f.originalHook);
    assert(
        result.anchors.every((a) => a.hostClockId === result.window.hostClockId)
    );
    await io.close();
});
test('visible normals retain the earlier reference/candidate format gate', () => {
    requireNormalFormat({ bitmapTextures: 60, rgTextures: 0 }, 'reference');
    requireNormalFormat({ bitmapTextures: 0, rgTextures: 60 }, 'candidate');
    for (const [normal, variant] of [
        [{ bitmapTextures: 0, rgTextures: 0 }, 'reference'],
        [{ bitmapTextures: 60, rgTextures: 0 }, 'candidate'],
        [{ bitmapTextures: 1, rgTextures: 60 }, 'candidate'],
        [{}, 'reference'],
    ]) {
        assert.throws(
            () => requireNormalFormat(normal, variant),
            /normal format/
        );
    }
});
