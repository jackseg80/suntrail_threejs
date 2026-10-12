/* global window */
// Prescribed rendered view, not a qualification of free-touch camera behavior.
export function startFixedView({ position, target, origin }) {
    const s = window.__normalDiagnostic?.state;
    if (
        !s?.camera ||
        !s.controls ||
        !s.renderer ||
        s.IS_2D_MODE ||
        s.isUserInteracting ||
        s.isFlyingTo ||
        window.__normalFixedView
    )
        throw Error('Settled unowned 3D view required');
    if (
        [position, target].some(
            (v) =>
                !Array.isArray(v) || v.length !== 3 || !v.every(Number.isFinite)
        )
    )
        throw Error('Finite explicit pose required');
    if (
        JSON.stringify(s.originTile) !== JSON.stringify(origin) ||
        position[1] <= target[1] + 10000
    )
        throw Error('Origin or camera height mismatch');
    const camera = s.camera,
        controls = s.controls,
        renderer = s.renderer,
        scene = s.scene;
    const original = renderer.render,
        descriptor = Object.getOwnPropertyDescriptor(renderer, 'render');
    const saved = {
        position: camera.position.clone(),
        quaternion: camera.quaternion.clone(),
        target: controls.target.clone(),
        matrix: camera.matrix.clone(),
        world: camera.matrixWorld.clone(),
        inverse: camera.matrixWorldInverse.clone(),
        tilt: s.isTiltTransitioning,
        interacting: s.isUserInteracting,
    };
    const originText = JSON.stringify(origin),
        projection = camera.projectionMatrix.elements.slice();
    let requested;
    const apply = () => {
        if (
            s.camera !== camera ||
            s.controls !== controls ||
            s.renderer !== renderer ||
            s.scene !== scene ||
            JSON.stringify(s.originTile) !== originText
        )
            throw Error('Scene changed/rebased');
        if (
            camera.projectionMatrix.elements.some((v, i) => v !== projection[i])
        )
            throw Error('Projection changed');
        controls.target.set(...target);
        camera.position.set(...position);
        camera.lookAt(controls.target);
        camera.updateMatrixWorld();
        requested = {
            position: camera.position.toArray(),
            target: controls.target.toArray(),
            quaternion: camera.quaternion.toArray(),
            world: camera.matrixWorld.elements.slice(),
            projection,
        };
    };
    const assertPose = () => {
        if (!requested) return false;
        for (const [actual, want] of [
            [camera.position.toArray(), requested.position],
            [controls.target.toArray(), requested.target],
            [camera.quaternion.toArray(), requested.quaternion],
            [camera.matrixWorld.elements, requested.world],
            [camera.projectionMatrix.elements, projection],
        ])
            if (actual.some((v, i) => !Number.isFinite(v) || v !== want[i]))
                return false;
        return true;
    };
    const wrapper = function (...args) {
        if (args[0] !== scene || args[1] !== camera)
            throw Error('Unexpected rendered scene/camera');
        apply();
        const result = original.apply(this, args);
        if (!assertPose()) throw Error('Pose changed within submission');
        return result;
    };
    const stop = () => {
        if (renderer.render !== wrapper) throw Error('Render wrapper replaced');
        if (descriptor) Object.defineProperty(renderer, 'render', descriptor);
        else delete renderer.render;
        camera.position.copy(saved.position);
        camera.quaternion.copy(saved.quaternion);
        controls.target.copy(saved.target);
        camera.matrix.copy(saved.matrix);
        camera.matrixWorld.copy(saved.world);
        camera.matrixWorldInverse.copy(saved.inverse);
        s.isTiltTransitioning = saved.tilt;
        s.isUserInteracting = saved.interacting;
        delete window.__normalFixedView;
        if (renderer.render !== original)
            throw Error('Original render method not restored');
        return {
            renderRestored: true,
            cameraRestored: true,
            demandRestored: true,
        };
    };
    try {
        s.isTiltTransitioning = false;
        s.isUserInteracting = true;
        apply();
        renderer.render = wrapper;
        window.__normalFixedView = {
            apply,
            assertPose,
            stop,
            get requested() {
                return requested;
            },
            original,
        };
        controls.dispatchEvent({ type: 'change' });
        apply();
        return { pose: requested, activeDemand: true, nativeQualified: false };
    } catch (e) {
        if (renderer.render === wrapper) stop();
        else {
            s.isTiltTransitioning = saved.tilt;
            s.isUserInteracting = saved.interacting;
        }
        throw e;
    }
}
export function stopFixedView() {
    if (!window.__normalFixedView) throw Error('No fixed view');
    return window.__normalFixedView.stop();
}
