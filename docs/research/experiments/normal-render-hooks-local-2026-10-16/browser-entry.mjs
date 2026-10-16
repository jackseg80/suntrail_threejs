import * as THREE from 'three';
import { startFixedView as oldStart } from '../normal-measurement-local-2026-10-12/fixed-view-submission.mjs';
import { startFixedView as newStart } from './candidate.mjs';
import { createWindowClock } from '../normal-window-local-2026-10-12/window-runtime.mjs';

export const modes = [
    'pose',
    'clock',
    'old',
    'old-clock',
    'candidate',
    'candidate-clock',
];
const median = (rows) =>
    [...rows].sort((a, b) => a - b)[Math.floor(rows.length / 2)];
export async function measure({ scenario, mode }) {
    if (!modes.includes(mode) || !['callbacks', 'webgl'].includes(scenario))
        throw Error('Unknown bench case');
    const camera = new THREE.PerspectiveCamera(45, 160 / 128, 10, 4000000),
        scene = new THREE.Scene();
    const controls = { target: new THREE.Vector3(), dispatchEvent() {} };
    let renderer, target;
    const resources = [];
    if (scenario === 'webgl') {
        renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false });
        renderer.setSize(160, 128, false);
        renderer.setPixelRatio(1);
        renderer.setClearColor(0x102030, 1);
        target = new THREE.WebGLRenderTarget(160, 128);
        renderer.setRenderTarget(target);
        const geometry = new THREE.PlaneGeometry(2900, 2900, 16, 16);
        geometry.rotateX(-Math.PI / 2);
        resources.push(geometry);
        for (let z = 0; z < 4; z++)
            for (let x = 0; x < 4; x++) {
                const material = new THREE.MeshBasicMaterial({
                    color: new THREE.Color((x + 1) / 5, (z + 1) / 5, 0.3),
                    side: THREE.DoubleSide,
                });
                resources.push(material);
                const mesh = new THREE.Mesh(geometry, material);
                mesh.position.set((x - 1.5) * 3000, 1500, (z - 1.5) * 3000);
                scene.add(mesh);
            }
    } else {
        renderer = {
            render(s, c) {
                s.onBeforeRender(this, s, c, null, null, null);
            },
        };
    }
    const initialRender = renderer.render,
        initialHook = scene.onBeforeRender;
    const renderDescriptor = Object.getOwnPropertyDescriptor(
            renderer,
            'render'
        ),
        hookDescriptor = Object.getOwnPropertyDescriptor(
            scene,
            'onBeforeRender'
        );
    const pose = {
        position: [0, 19000, 9000],
        target: [0, 1500, 0],
        origin: { x: 8557, y: 5787, z: 14 },
    };
    const state = {
        scene,
        camera,
        renderer,
        controls,
        originTile: { ...pose.origin },
        IS_2D_MODE: false,
        isUserInteracting: false,
        isFlyingTo: false,
        isTiltTransitioning: false,
    };
    window.__normalDiagnostic = { state };
    const apply = () => {
        controls.target.set(...pose.target);
        camera.position.set(...pose.position);
        camera.lookAt(controls.target);
        camera.updateMatrixWorld();
    };
    const guarded = !['pose', 'clock'].includes(mode);
    let clock,
        activeClock = false;
    try {
        if (guarded) (mode.startsWith('old') ? oldStart : newStart)(pose);
        else {
            state.isUserInteracting = true;
            renderer.render = function (...args) {
                apply();
                return initialRender.apply(this, args);
            };
            apply();
        }
        if (mode === 'clock' || mode.endsWith('-clock')) {
            clock = createWindowClock({ epoch: 'local-benchmark' });
            clock.begin({ scene, camera, renderer });
            activeClock = true;
        }
        const draw = () => renderer.render(scene, camera);
        const first = performance.now();
        draw();
        const coldMs = performance.now() - first;
        for (let i = 0; i < 20; i++) draw();
        const batches = [],
            batchSize = scenario === 'callbacks' ? 10000 : 40;
        for (let batch = 0; batch < 5; batch++) {
            const at = performance.now();
            for (let i = 0; i < batchSize; i++) draw();
            batches.push((performance.now() - at) / batchSize);
        }
        const observation = guarded
            ? structuredClone(window.__normalFixedView.observation)
            : null;
        const windowResult = clock ? clock.end() : null;
        activeClock = false;
        const actualPose = {
            position: camera.position.toArray(),
            target: controls.target.toArray(),
            quaternion: camera.quaternion.toArray(),
            world: camera.matrixWorld.toArray(),
            inverse: camera.matrixWorldInverse.toArray(),
            projection: camera.projectionMatrix.toArray(),
        };
        if (
            JSON.stringify(actualPose.position) !==
                JSON.stringify(pose.position) ||
            JSON.stringify(actualPose.target) !== JSON.stringify(pose.target)
        )
            throw Error('Wrong pose');
        const expectedSubmissions = 21 + 5 * batchSize;
        if (
            guarded &&
            (observation.submissions !== expectedSubmissions ||
                observation.rejected ||
                JSON.stringify(observation.lastSubmitted) !==
                    JSON.stringify(actualPose))
        )
            throw Error('Guard count/pose drift');
        if (
            windowResult &&
            (!windowResult.completed ||
                windowResult.faults ||
                windowResult.submissionCount !== expectedSubmissions)
        )
            throw Error('Clock count/fault');
        let raster = null,
            gpu = null;
        if (target) {
            const pixels = new Uint8Array(160 * 128 * 4);
            renderer.readRenderTargetPixels(target, 0, 0, 160, 128, pixels);
            const gl = renderer.getContext();
            if (gl.getError() !== gl.NO_ERROR) throw Error('GL error');
            const debug = gl.getExtension('WEBGL_debug_renderer_info');
            gpu = debug
                ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)
                : gl.getParameter(gl.RENDERER);
            raster = Array.from(
                new Uint8Array(await crypto.subtle.digest('SHA-256', pixels)),
                (v) => v.toString(16).padStart(2, '0')
            ).join('');
        }
        return {
            scenario,
            mode,
            coldMs,
            batches,
            medianMs: median(batches),
            batchSize,
            expectedSubmissions,
            observedSubmissions: observation?.submissions ?? null,
            clockSubmissions: windowResult?.submissionCount ?? null,
            actualPose,
            raster,
            gpu,
            guarded,
            nativeQualified: false,
        };
    } finally {
        if (activeClock) clock.cancel();
        if (guarded && window.__normalFixedView)
            window.__normalFixedView.stop();
        else {
            if (renderDescriptor)
                Object.defineProperty(renderer, 'render', renderDescriptor);
            else delete renderer.render;
            state.isUserInteracting = false;
        }
        if (
            renderer.render !== initialRender ||
            scene.onBeforeRender !== initialHook ||
            state.isUserInteracting ||
            JSON.stringify(
                Object.getOwnPropertyDescriptor(renderer, 'render')
            ) !== JSON.stringify(renderDescriptor) ||
            JSON.stringify(
                Object.getOwnPropertyDescriptor(scene, 'onBeforeRender')
            ) !== JSON.stringify(hookDescriptor)
        )
            // A failed restoration invalidates this case, even if measurement failed too.
            // eslint-disable-next-line no-unsafe-finally
            throw Error('Hook restore failure');
        for (const resource of resources) resource.dispose();
        if (target) {
            target.dispose();
            renderer.dispose();
            renderer.forceContextLoss();
        }
        delete window.__normalDiagnostic;
    }
}
