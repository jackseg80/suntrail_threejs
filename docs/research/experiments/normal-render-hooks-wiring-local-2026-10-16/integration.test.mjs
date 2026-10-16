import { it, expect, vi } from 'vitest';
import { startView, stopView } from './view-client.mjs';
it('real terrain module exposes the view bridge only in test mode, with its existing readers', async () => {
    window.history.replaceState({}, '', '/');
    delete globalThis.__residencyDiagnostic;
    vi.resetModules();
    await import('../../../src/modules/terrain');
    expect(window.__residencyDiagnostic).toBeUndefined();
    window.history.replaceState({}, '', '/?mode=test');
    vi.resetModules();
    await import('../../../src/modules/terrain');
    const bridge = window.__residencyDiagnostic;
    expect(bridge.view.revision).toBe('camera-scratch-checks-v1');
    expect(Object.isFrozen(bridge.view)).toBe(true);
    for (const key of ['ready', 'snapshot', 'fingerprint'])
        expect(typeof bridge[key]).toBe('function');
    expect(typeof bridge.clock.begin).toBe('function');
});
it('host adapter uses the exact bridge, composes the real clock and restores module state', async () => {
    const { state } = await import('../../../src/modules/state');
    const THREE = await import('three');
    const scene = new THREE.Scene(),
        camera = new THREE.PerspectiveCamera();
    class CallbackRenderer {
        render(s, c) {
            s.onBeforeRender(this, s, c, null, null, null);
        }
    }
    const renderer = new CallbackRenderer();
    Object.assign(state, {
        scene,
        camera,
        renderer,
        controls: { target: new THREE.Vector3(), dispatchEvent() {} },
        originTile: { x: 1, y: 2, z: 14 },
        IS_2D_MODE: false,
        isUserInteracting: false,
        isFlyingTo: false,
        isTiltTransitioning: false,
    });
    const page = { evaluate: (fn, arg) => fn(arg) },
        bridge = window.__residencyDiagnostic;
    const original = renderer.render,
        hook = scene.onBeforeRender;
    const pose = {
        position: [0, 19000, 9000],
        target: [0, 1500, 0],
        origin: state.originTile,
    };
    await startView(page, pose);
    try {
        bridge.clock.begin();
        for (let i = 0; i < 100; i++)
            state.renderer.render(state.scene, state.camera);
        expect(bridge.clock.end().submissionCount).toBe(100);
        expect(window.__normalFixedView.observation.submissions).toBe(100);
        expect(window.__normalFixedView.observation.rejected).toBe(0);
    } finally {
        bridge.clock.cancel();
        expect((await stopView(page)).renderRestored).toBe(true);
    }
    expect(renderer.render).toBe(original);
    expect(scene.onBeforeRender).toBe(hook);
    expect(state.isUserInteracting).toBe(false);
});
it('bridge retains 2D rejection and the client refuses missing or wrong revisions', async () => {
    const { state } = await import('../../../src/modules/state');
    const page = { evaluate: async (fn, arg) => fn(arg) };
    state.IS_2D_MODE = true;
    await expect(
        startView(page, {
            position: [0, 19000, 9000],
            target: [0, 1500, 0],
            origin: state.originTile,
        })
    ).rejects.toThrow('3D');
    const bridge = window.__residencyDiagnostic;
    for (const view of [undefined, { schema: 1, revision: 'old' }]) {
        window.__residencyDiagnostic = { view };
        await expect(startView(page, {})).rejects.toThrow(
            'Qualified view bridge'
        );
        await expect(stopView(page)).rejects.toThrow('Qualified view bridge');
    }
    window.__residencyDiagnostic = bridge;
});
