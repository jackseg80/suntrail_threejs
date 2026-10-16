import test from 'node:test';
import assert from 'node:assert/strict';
import { PerspectiveCamera, Scene, Vector3 } from 'three';
import { startFixedView as oldStart } from '../normal-measurement-local-2026-10-12/fixed-view-submission.mjs';
import { startFixedView as newStart } from './candidate.mjs';
import { createWindowClock } from '../normal-window-local-2026-10-12/window-runtime.mjs';

function fixture(start, { hook, render } = {}) {
    const scene = new Scene(),
        camera = new PerspectiveCamera(45, 0.45, 10, 4000000);
    if (hook) scene.onBeforeRender = hook;
    const renderer = {
        render:
            render ??
            function (s, c) {
                s.onBeforeRender(this, s, c, null, null, null);
            },
    };
    const controls = { target: new Vector3(), dispatchEvent() {} };
    const state = {
        scene,
        camera,
        renderer,
        controls,
        originTile: { x: 1, y: 2, z: 14 },
        IS_2D_MODE: false,
        isUserInteracting: false,
        isFlyingTo: false,
        isTiltTransitioning: false,
    };
    globalThis.window = { __normalDiagnostic: { state } };
    start({
        position: [0, 19000, 9000],
        target: [0, 1500, 0],
        origin: state.originTile,
    });
    return {
        state,
        guard: window.__normalFixedView,
        draw: () => renderer.render(scene, camera),
    };
}
test('all 58 components retain exact finite validation, before and after apply', () => {
    for (const start of [oldStart, newStart]) {
        const f = fixture(start),
            { camera, controls } = f.state;
        let checked = 0;
        for (const [object, keys] of [
            [camera.position, ['x', 'y', 'z']],
            [controls.target, ['x', 'y', 'z']],
            [camera.quaternion, ['x', 'y', 'z', 'w']],
            ...[
                camera.matrixWorld.elements,
                camera.matrixWorldInverse.elements,
                camera.projectionMatrix.elements,
            ].map((v) => [v, Array.from({ length: 16 }, (_, i) => i)]),
        ])
            for (const key of keys) {
                const saved = object[key];
                for (const bad of [
                    saved + 0.125,
                    NaN,
                    Infinity,
                    -Infinity,
                    '0',
                ]) {
                    object[key] = bad;
                    assert.equal(f.guard.assertPose(), false);
                    object[key] = saved;
                    assert.equal(f.guard.assertPose(), true);
                    checked++;
                }
            }
        assert.equal(checked, 290);
        f.draw();
        f.guard.stop();
    }
});
test('2000 composed submissions produce identical poses, counters and historical records', () => {
    const traces = [];
    for (const start of [oldStart, newStart]) {
        const f = fixture(start);
        let now = 0;
        const clock = createWindowClock({
            epoch: 'differential',
            now: () => now++,
        });
        clock.begin(f.state);
        const held = [],
            rows = [];
        for (let i = 0; i < 2000; i++) {
            f.state.camera.position.set(i / 3, -i, i / 5);
            f.state.controls.target.x = i;
            f.draw();
            if (i % 199 === 0) {
                held.push(f.guard.observation.lastSubmitted);
                rows.push(structuredClone(f.guard.observation));
            }
        }
        assert.equal(new Set(held).size, held.length);
        for (let i = 0; i < held.length; i++)
            assert.deepEqual(held[i], rows[i].lastSubmitted);
        traces.push({ rows, end: clock.end() });
        f.guard.stop();
    }
    assert.deepEqual(traces[0], traces[1]);
});
test('custom vector/quaternion converters retain no-argument calls and rejection', () => {
    for (const start of [oldStart, newStart]) {
        const f = fixture(start);
        for (const object of [
            f.state.camera.position,
            f.state.controls.target,
            f.state.camera.quaternion,
        ]) {
            const original = object.toArray;
            let count = 0;
            object.toArray = function (...args) {
                assert.equal(args.length, 0);
                count++;
                const value = original.call(this);
                value[0] += 1;
                return value;
            };
            assert.equal(f.guard.assertPose(), false);
            assert(count > 0);
            object.toArray = original;
        }
        f.draw();
        f.guard.stop();
    }
});
test('scene and post-render corruption invalidate both guards and the composed clock', () => {
    for (const when of ['hook', 'after'])
        for (const start of [oldStart, newStart]) {
            const f = fixture(start, {
                hook:
                    when === 'hook'
                        ? function (r, s, c) {
                              c.position.x++;
                          }
                        : undefined,
                render: function (s, c) {
                    s.onBeforeRender(this, s, c, null, null, null);
                    if (when === 'after') c.matrixWorldInverse.elements[3]++;
                },
            });
            let now = 0;
            const clock = createWindowClock({
                epoch: 'fault',
                now: () => now++,
            });
            clock.begin(f.state);
            assert.throws(f.draw);
            assert.equal(f.guard.observation.rejected, 1);
            assert.equal(f.guard.observation.submissions, 0);
            const result = clock.end();
            // In the after case, a callback happened but the surrounding render failed.
            assert.equal(result.submissionCount, when === 'after' ? 1 : 0);
            assert.equal(result.faults, when === 'hook' ? 1 : 0);
            f.guard.stop();
        }
});
test('custom callback this and arguments are forwarded, descriptor ownership retained', () => {
    for (const start of [oldStart, newStart]) {
        const calls = [];
        const f = fixture(start, {
            hook: function (...args) {
                calls.push({ self: this, args });
            },
        });
        const beforeHook = f.state.scene.onBeforeRender;
        f.draw();
        assert.equal(calls.length, 1);
        assert.equal(calls[0].self, f.state.scene);
        assert.deepEqual(calls[0].args, [
            f.state.renderer,
            f.state.scene,
            f.state.camera,
            null,
            null,
            null,
        ]);
        assert.equal(f.guard.stop().renderRestored, true);
        assert.notEqual(f.state.scene.onBeforeRender, beforeHook);
    }
});
