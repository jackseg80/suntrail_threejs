/* global window */
import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { startFixedView, stopFixedView } from './fixed-view-submission.mjs';
globalThis.window = {};
function fixture(own = true) {
    const camera = new THREE.PerspectiveCamera(45, 0.45, 1, 50000);
    camera.position.set(4, 16000, 12000);
    camera.lookAt(0, 900, 0);
    camera.updateMatrixWorld();
    const target = new THREE.Vector3(0, 900, 0),
        scene = new THREE.Scene(),
        calls = [];
    const original = function (sc, cam) {
        assert.equal(sc, scene);
        assert.equal(cam, camera);
        sc.onBeforeRender(this, sc, cam, null);
        calls.push(cam.position.toArray());
    };
    const renderer = own
        ? { render: original }
        : Object.create({ render: original });
    const state = {
        camera,
        scene,
        renderer,
        controls: { target, dispatchEvent() {} },
        originTile: { x: 8557, y: 5765, z: 14 },
        IS_2D_MODE: false,
        isUserInteracting: false,
        isFlyingTo: false,
        isTiltTransitioning: true,
    };
    window.__normalDiagnostic = { state };
    const pose = {
        position: [0, 19000, 9000],
        target: [0, 1500, 0],
        origin: { ...state.originTile },
    };
    const snapshot = () =>
        JSON.stringify({
            position: camera.position.toArray(),
            quaternion: camera.quaternion.toArray(),
            matrix: camera.matrix.toArray(),
            world: camera.matrixWorld.toArray(),
            inverse: camera.matrixWorldInverse.toArray(),
            target: target.toArray(),
            tilt: state.isTiltTransitioning,
            interacting: state.isUserInteracting,
        });
    return { state, pose, calls, original, snapshot };
}
test('1000 submissions pin the real Three camera and restore exact own descriptor', () => {
    const f = fixture(),
        before = f.snapshot(),
        descriptor = Object.getOwnPropertyDescriptor(
            f.state.renderer,
            'render'
        );
    startFixedView(f.pose);
    for (let i = 0; i < 1000; i++) {
        f.state.camera.position.x = i;
        f.state.controls.target.z = i;
        f.state.renderer.render(f.state.scene, f.state.camera);
        assert(window.__normalFixedView.assertPose());
    }
    assert.equal(f.calls.length, 1000);
    assert(
        f.calls.every(
            (p) => JSON.stringify(p) === JSON.stringify(f.pose.position)
        )
    );
    stopFixedView();
    assert.equal(f.snapshot(), before);
    assert.deepEqual(
        Object.getOwnPropertyDescriptor(f.state.renderer, 'render'),
        descriptor
    );
    assert(!window.__normalFixedView);
});
test('inherited render remains inherited', () => {
    const f = fixture(false),
        before = f.snapshot();
    startFixedView(f.pose);
    stopFixedView();
    assert(!Object.hasOwn(f.state.renderer, 'render'));
    assert.equal(f.state.renderer.render, f.original);
    assert.equal(f.snapshot(), before);
});
test('every pose component and NaN corruption is detected', () => {
    const f = fixture();
    startFixedView(f.pose);
    let count = 0;
    for (const [object, keys] of [
        [f.state.camera.position, ['x', 'y', 'z']],
        [f.state.controls.target, ['x', 'y', 'z']],
        [f.state.camera.quaternion, ['x', 'y', 'z', 'w']],
        [
            f.state.camera.matrixWorld.elements,
            Array.from({ length: 16 }, (_, i) => i),
        ],
        [
            f.state.camera.projectionMatrix.elements,
            Array.from({ length: 16 }, (_, i) => i),
        ],
    ])
        for (const key of keys) {
            const old = object[key];
            object[key] = old + 0.125;
            assert.equal(window.__normalFixedView.assertPose(), false);
            object[key] = old;
            count++;
        }
    f.state.camera.position.x = NaN;
    assert.equal(window.__normalFixedView.assertPose(), false);
    window.__normalFixedView.apply();
    assert.equal(count, 42);
    stopFixedView();
});
test('foreign camera/scene and rebase reject before render', () => {
    for (const kind of ['camera', 'scene', 'origin']) {
        const f = fixture();
        startFixedView(f.pose);
        if (kind === 'origin') f.state.originTile.x++;
        assert.throws(() =>
            f.state.renderer.render(
                kind === 'scene' ? new THREE.Scene() : f.state.scene,
                kind === 'camera'
                    ? new THREE.PerspectiveCamera()
                    : f.state.camera
            )
        );
        assert.equal(f.calls.length, 0);
        stopFixedView();
    }
});
test('projection drift and existing gestures reject', () => {
    let f = fixture();
    f.state.isUserInteracting = true;
    assert.throws(() => startFixedView(f.pose));
    f = fixture();
    startFixedView(f.pose);
    f.state.camera.projectionMatrix.elements[0] += 0.01;
    assert.throws(() => f.state.renderer.render(f.state.scene, f.state.camera));
    stopFixedView();
});
test('failure in change dispatch restores the original state', () => {
    const f = fixture(),
        before = f.snapshot();
    f.state.controls.dispatchEvent = () => {
        throw Error('dispatch failed');
    };
    assert.throws(() => startFixedView(f.pose));
    assert.equal(f.snapshot(), before);
    assert.equal(f.state.renderer.render, f.original);
    assert(!window.__normalFixedView);
});
test('invalid pose and second ownership reject without mutation', () => {
    const f = fixture(),
        before = f.snapshot();
    assert.throws(() => startFixedView({ ...f.pose, position: [0, NaN, 0] }));
    assert.throws(() =>
        startFixedView({ ...f.pose, origin: { x: 0, y: 0, z: 14 } })
    );
    assert.equal(f.snapshot(), before);
    startFixedView(f.pose);
    assert.throws(() => startFixedView(f.pose));
    stopFixedView();
});
