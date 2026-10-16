import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createWindowClock } from '../normal-window-local-2026-10-12/window-runtime.mjs';
import {
    collectAnchors,
    readWindowMarker,
    assembleWindow,
    createHostClock,
} from '../normal-window-local-2026-10-12/collector.mjs';
import {
    startFixedView,
    stopFixedView,
} from './candidate.mjs';
const fixture = () => {
    let time = 10;
    const scene = new THREE.Scene(),
        renderer = {},
        camera = new THREE.PerspectiveCamera(),
        clock = createWindowClock({ epoch: 'fixture-epoch', now: () => time });
    return {
        scene,
        renderer,
        camera,
        clock,
        setTime: (t) => (time = t),
        draw() {
            scene.onBeforeRender(renderer, scene, camera, null, null, null);
        },
    };
};
test('records actual scene callbacks only, restores inherited hook and holds bounded counters', () => {
    const f = fixture(),
        original = f.scene.onBeforeRender;
    f.clock.begin(f);
    for (let i = 0; i < 1000; i++) {
        f.setTime(11 + i);
        f.draw();
    }
    f.setTime(1011);
    const r = f.clock.end();
    assert.equal(r.submissionCount, 1000);
    assert(r.completed);
    assert.equal(r.countsPresentedFrames, false);
    assert.equal(f.scene.onBeforeRender, original);
    assert.equal(Object.hasOwn(f.scene, 'onBeforeRender'), false);
    assert(!Object.values(r).some(Array.isArray));
});
test('restores an owned descriptor and preserves the original callback', () => {
    const f = fixture();
    let n = 0;
    Object.defineProperty(f.scene, 'onBeforeRender', {
        value: () => n++,
        writable: true,
        configurable: true,
        enumerable: false,
    });
    const before = Object.getOwnPropertyDescriptor(f.scene, 'onBeforeRender');
    f.clock.begin(f);
    f.draw();
    f.setTime(12);
    f.clock.end();
    assert.equal(n, 1);
    assert.deepEqual(
        Object.getOwnPropertyDescriptor(f.scene, 'onBeforeRender'),
        before
    );
});
test('does not force RAF, gestures or render scheduling when no callback arrives', () => {
    const f = fixture();
    f.clock.begin(f);
    f.setTime(15);
    assert.equal(f.clock.end().completed, false);
});
test('rejects owner drift and marks the window failed', () => {
    const f = fixture();
    f.clock.begin(f);
    assert.throws(
        () => f.scene.onBeforeRender({}, f.scene, f.camera),
        /owner drift/
    );
    f.setTime(20);
    assert.equal(f.clock.end().completed, false);
});
test('propagates original scene failures and restores the hook', () => {
    const f = fixture(),
        original = () => {
            throw Error('scene fault');
        };
    f.scene.onBeforeRender = original;
    f.clock.begin(f);
    assert.throws(() => f.draw(), /scene fault/);
    f.setTime(20);
    assert.equal(f.clock.end().faults, 1);
    assert.equal(f.scene.onBeforeRender, original);
});
test('rejects clock reversal and cleans up', () => {
    const f = fixture(),
        original = f.scene.onBeforeRender;
    f.clock.begin(f);
    f.setTime(9);
    assert.throws(() => f.clock.end(), /monotonic/);
    assert.equal(f.scene.onBeforeRender, original);
    assert.deepEqual(f.clock.cancel(), { cancelled: false });
});
test('does not erase a foreign hook installed during the window', () => {
    const f = fixture();
    f.clock.begin(f);
    const foreign = () => {};
    f.scene.onBeforeRender = foreign;
    f.setTime(20);
    assert.equal(f.clock.end().faults, 1);
    assert.equal(f.scene.onBeforeRender, foreign);
});
test('prevents nested windows and supports cancellation', () => {
    const f = fixture(),
        original = f.scene.onBeforeRender;
    f.clock.begin(f);
    assert.throws(() => f.clock.begin(f));
    assert.deepEqual(f.clock.cancel(), { cancelled: true, hookRestored: true });
    assert.equal(f.scene.onBeforeRender, original);
    assert.throws(() => f.clock.end());
});
test('collects reader latency brackets using one exact host clock and phase', async () => {
    let t = 1n;
    const io = {
        hostNowNs: () => t++,
        readBrowser: async () => ({
            epoch: 'e',
            clock: 'performance.now',
            nowMs: 1,
        }),
        readBoot: async () => ({ bootId: 'b', raw: '1.00 2.00' }),
    };
    const rows = await collectAnchors({
        io,
        phase: 'before',
        hostClockId: 'h',
        epoch: 'e',
        bootId: 'b',
    });
    assert.equal(rows.length, 4);
    assert.deepEqual(
        rows.map((r) => r.kind),
        ['browser', 'boot', 'browser', 'boot']
    );
    assert.equal(rows[0].hostStartNs, '1');
    assert.equal(rows[0].hostEndNs, '2');
});
test('refuses a document reload, Android reboot and host clock reversal', async () => {
    for (const kind of ['epoch', 'boot', 'host']) {
        let t = 4n;
        const io = {
            hostNowNs: () => (kind === 'host' ? t-- : t++),
            readBrowser: async () => ({
                epoch: kind === 'epoch' ? 'new' : 'e',
                clock: 'performance.now',
                nowMs: 1,
            }),
            readBoot: async () => ({
                bootId: kind === 'boot' ? 'new' : 'b',
                raw: '1.00 2.00',
            }),
        };
        await assert.rejects(
            collectAnchors({
                io,
                phase: 'after',
                hostClockId: 'h',
                epoch: 'e',
                bootId: 'b',
            })
        );
    }
});
test('keeps exact host request bounds and rejects a reloaded marker pair', async () => {
    const f = fixture();
    let n = 1n;
    const io = {
        hostNowNs: () => n++,
        begin: async () => f.clock.begin(f),
        end: async () => f.clock.end(),
    };
    const a = await readWindowMarker({ io, action: 'begin' });
    f.draw();
    f.setTime(20);
    const b = await readWindowMarker({ io, action: 'end' }),
        w = assembleWindow(a, b, { hostClockId: 'h', bootId: 'b' });
    assert.equal(w.hostBeginLowNs, '1');
    assert.equal(w.hostEndHighNs, '4');
    assert.equal(w.startMs, 10);
    assert.throws(() =>
        assembleWindow(
            a,
            { ...b, value: { ...b.value, epoch: 'reload' } },
            { hostClockId: 'h', bootId: 'b' }
        )
    );
});
test('composes with the existing real Three fixed-view guard and restores both', () => {
    const f = fixture();
    f.camera.position.set(0, 19000, 9000);
    const target = new THREE.Vector3(0, 1500, 0);
    f.camera.lookAt(target);
    f.camera.updateMatrixWorld();
    f.renderer.render = function (s, c) {
        s.onBeforeRender(this, s, c, null, null, null);
    };
    globalThis.window = {
        __normalDiagnostic: {
            state: {
                scene: f.scene,
                camera: f.camera,
                renderer: f.renderer,
                controls: { target, dispatchEvent() {} },
                originTile: { x: 8557, y: 5786, z: 14 },
                IS_2D_MODE: false,
                isUserInteracting: false,
                isFlyingTo: false,
                isTiltTransitioning: false,
            },
        },
    };
    const old = f.scene.onBeforeRender;
    try {
        startFixedView({
            position: [0, 19000, 9000],
            target: [0, 1500, 0],
            origin: { x: 8557, y: 5786, z: 14 },
        });
        const guard = f.scene.onBeforeRender;
        f.clock.begin(f);
        for (let i = 0; i < 1000; i++) {
            f.camera.position.x = i;
            f.setTime(11 + i);
            f.renderer.render(f.scene, f.camera);
        }
        f.setTime(1011);
        assert.equal(f.clock.end().submissionCount, 1000);
        assert.equal(f.scene.onBeforeRender, guard);
        assert.equal(window.__normalFixedView.observation.submissions, 1000);
        assert.equal(window.__normalFixedView.observation.rejected, 0);
    } finally {
        f.clock.cancel();
        stopFixedView();
        delete globalThis.window;
    }
    assert.equal(f.scene.onBeforeRender, old);
});
test('provides an immutable real host clock independent of wall time', () => {
    const clock = createHostClock(),
        dateNow = Date.now;
    try {
        Date.now = () => {
            throw Error('wall time forbidden');
        };
        const a = clock.hostNowNs(),
            b = clock.hostNowNs();
        assert.equal(typeof a, 'bigint');
        assert(b >= a);
        assert(clock.hostClockId.startsWith('node.hrtime.bigint:'));
        assert(Object.isFrozen(clock));
    } finally {
        Date.now = dateNow;
    }
});
