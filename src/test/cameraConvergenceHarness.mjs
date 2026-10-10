import { getCameraTiltLimit } from '../modules/cameraTilt';
import fs from 'node:fs';
import * as ts from 'typescript';
import * as THREE from 'three';
import { MapControls } from 'three/examples/jsm/controls/MapControls.js';
// Execute the exact scene closure against actual Three.js MapControls, no fake angular solver.
export function setup(
    sourceFile,
    {
        angle = 0.6645669105212306,
        height = 1724.4021885047205,
        zoom = 14,
        transition = true,
        mode2D = false,
        interacting = false,
    } = {}
) {
    const source = fs.readFileSync(sourceFile, 'utf8'),
        variable = source.indexOf('    let autoTiltManualLimit:'),
        start =
            variable >= 0
                ? variable
                : source.indexOf('    function updateAutoTilt('),
        end = source.indexOf('    function updateTerrainPhysics(', start);
    if (start < 0 || end < start) throw Error('Expected scene function');
    const code = ts.transpileModule(
        source.slice(start, end) +
            '\nreturn {updateAutoTilt,releaseAutoTiltConstraints:typeof releaseAutoTiltConstraints === "function"?releaseAutoTiltConstraints:()=>{}};',
        {
            compilerOptions: {
                target: ts.ScriptTarget.ES2022,
                module: ts.ModuleKind.None,
            },
        }
    ).outputText;
    const camera = new THREE.PerspectiveCamera(45, 1, 10, 4e6),
        element = document.createElement('div');
    document.body.append(element);
    const distance = 21971.80010832066;
    camera.position.set(
        0,
        height + distance * Math.cos(angle),
        distance * Math.sin(angle)
    );
    const controls = new MapControls(camera, element);
    controls.target.set(0, height, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.1;
    controls.minDistance = 100;
    controls.maxDistance = 4e6;
    controls.update();
    const state = {
        controls,
        ZOOM: zoom,
        IS_2D_MODE: mode2D,
        isUserInteracting: interacting,
        isTiltTransitioning: transition,
        isFlyingTo: false,
    };
    let groundHeight = height;
    const limit = getCameraTiltLimit;
    const { updateAutoTilt: update, releaseAutoTiltConstraints: release } =
        new Function(
            'state',
            'THREE',
            'getAltitudeAt',
            'getCameraTiltLimit',
            code
        )(state, THREE, () => groundHeight, limit);
    const step = () => {
        const requested = update(camera.position.distanceTo(controls.target));
        const changed = controls.update();
        release();
        return {
            requested,
            changed,
            transition: state.isTiltTransitioning,
            angle: controls.getPolarAngle(),
            min: controls.minPolarAngle,
            max: controls.maxPolarAngle,
        };
    };
    return {
        state,
        camera,
        controls,
        step,
        limit,
        setHeight: (h) => {
            groundHeight = h;
        },
        close: () => {
            controls.dispose();
            element.remove();
        },
    };
}
