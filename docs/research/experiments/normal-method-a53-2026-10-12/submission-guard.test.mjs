/* global window */
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { startFixedView, stopFixedView } from './fixed-view-submission.mjs';
globalThis.window = {};
function setup(kind = 'normal') {
    const camera = new THREE.PerspectiveCamera(45, 0.45, 1, 50000),
        scene = new THREE.Scene(),
        controls = { target: new THREE.Vector3(), dispatchEvent() {} };
    camera.position.set(0, 15000, 8000);
    camera.lookAt(controls.target);
    camera.updateMatrixWorld();
    const renderer = {
        render(sc, cam) {
            if (kind === 'wrong-camera-at-hook') cam.position.x += 1;
            if (kind !== 'missing-hook') sc.onBeforeRender(this, sc, cam, null);
        },
    };
    window.__normalDiagnostic = {
        state: {
            camera,
            scene,
            renderer,
            controls,
            originTile: { x: 8557, y: 5786, z: 14 },
            IS_2D_MODE: false,
            isUserInteracting: false,
            isFlyingTo: false,
            isTiltTransitioning: false,
        },
    };
    return {
        camera,
        scene,
        renderer,
        controls,
        pose: {
            position: [0, 19000, 9000],
            target: [0, 1500, 0],
            origin: { x: 8557, y: 5786, z: 14 },
        },
    };
}
test('between-render mutation cannot replace the last actual submitted pose', () => {
    const f = setup(),
        originalHook = f.scene.onBeforeRender;
    startFixedView(f.pose);
    f.renderer.render(f.scene, f.camera);
    const a = window.__normalFixedView.observation;
    assert.equal(a.submissions, 1);
    assert.equal(a.rejected, 0);
    f.camera.position.x += 50;
    assert.equal(window.__normalFixedView.assertPose(), false);
    assert.equal(
        window.__normalFixedView.observation.lastSubmitted,
        a.lastSubmitted
    );
    assert.deepEqual(a.lastSubmitted.position, f.pose.position);
    f.renderer.render(f.scene, f.camera);
    assert.equal(window.__normalFixedView.observation.submissions, 2);
    stopFixedView();
    assert.equal(f.scene.onBeforeRender, originalHook);
    assert(!Object.hasOwn(f.scene, 'onBeforeRender'));
});
test('incorrect actual scene callback rejects instead of crediting a submission', () => {
    const f = setup('wrong-camera-at-hook');
    startFixedView(f.pose);
    assert.throws(() => f.renderer.render(f.scene, f.camera));
    assert.equal(window.__normalFixedView.observation.submissions, 0);
    assert.equal(window.__normalFixedView.observation.rejected, 1);
    assert.equal(window.__normalFixedView.observation.lastSubmitted, null);
    stopFixedView();
});
test('missing actual callback is rejected', () => {
    const f = setup('missing-hook');
    startFixedView(f.pose);
    assert.throws(() => f.renderer.render(f.scene, f.camera));
    assert.equal(window.__normalFixedView.observation.rejected, 1);
    stopFixedView();
});
test('all 16 inverse-view components are protected and restored', () => {
    const f = setup();
    startFixedView(f.pose);
    for (let i = 0; i < 16; i++) {
        const old = f.camera.matrixWorldInverse.elements[i];
        f.camera.matrixWorldInverse.elements[i] = old + 0.125;
        assert.equal(window.__normalFixedView.assertPose(), false);
        f.camera.matrixWorldInverse.elements[i] = old;
    }
    f.renderer.render(f.scene, f.camera);
    assert.equal(window.__normalFixedView.observation.rejected, 0);
    stopFixedView();
});
