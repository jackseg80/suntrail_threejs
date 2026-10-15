// Local code/evidence audit. No native adapter or consumed runner is imported.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { PerspectiveCamera, Scene, Vector3 } from 'three';
import {
    fingerprintResidence,
    CONTENT_LIMITS,
} from '../normal-compact-witness-local-2026-10-13/content.mjs';
import { cacheManifest } from '../normal-capture-local-2026-10-13/capture.mjs';
import { raw } from '../normal-camera-pair-local-2026-10-13/pilot/fixture.mjs';
import { startFixedView } from '../normal-measurement-local-2026-10-12/fixed-view-submission.mjs';
import { createWindowClock } from '../normal-window-local-2026-10-12/window-runtime.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const base = path.dirname(root);
const main = path.resolve(base, '../..');
const read = (file) => JSON.parse(fs.readFileSync(path.join(base, file)));
const sha = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex');
const sourceFiles = [
    'normal-camera-pair-local-2026-10-13/pilot/pilot.mjs',
    'normal-camera-pair-local-2026-10-13/pilot/native.mjs',
    'normal-camera-pair-local-2026-10-13/pilot/capture-readers.mjs',
    'normal-camera-pair-local-2026-10-13/pilot/content-gate.mjs',
    'normal-camera-pair-local-2026-10-13/pilot/fixture.mjs',
    'normal-camera-pair-local-2026-10-13/pilot/trace-capture.mjs',
    'normal-camera-pair-local-2026-10-13/pilot/analyze.py',
    'normal-capture-local-2026-10-13/snapshot.mjs',
    'normal-capture-local-2026-10-13/capture.mjs',
    'normal-capture-local-2026-10-13/collector.mjs',
    'normal-readiness-local-2026-10-12/collector.mjs',
    'normal-readiness-local-2026-10-12/runtime.mjs',
    'normal-compact-witness-local-2026-10-13/content.mjs',
    'normal-compact-witness-local-2026-10-13/reader.mjs',
    'normal-compact-witness-local-2026-10-13/sync-sha.mjs',
    'normal-measurement-local-2026-10-12/coverage.mjs',
    'normal-measurement-local-2026-10-12/fixed-view-submission.mjs',
    'normal-window-local-2026-10-12/window-runtime.mjs',
    'normal-window-local-2026-10-12/collector.mjs',
    'normal-window-local-2026-10-12/frame_window.py',
    'normal-window-local-2026-10-12/alignment.py',
];
const sources = sourceFiles.map((file) => {
    const bytes = fs.readFileSync(path.join(base, file));
    return {
        file: path
            .relative(main, path.join(base, file))
            .replaceAll(path.sep, '/'),
        sha256: sha(bytes),
    };
});
const excerpts = [];
function excerpt(file, anchor, length) {
    const lines = fs.readFileSync(path.join(base, file), 'utf8').split(/\r?\n/);
    const index = lines.findIndex((line) => line.includes(anchor));
    assert(index >= 0, anchor);
    excerpts.push({
        file,
        firstLine: index + 1,
        lastLine: index + length,
        lines: lines.slice(index, index + length),
    });
}
excerpt(sourceFiles[0], "phase = variant + ':3d-controls'", 20);
excerpt(sourceFiles[1], 'const content = await readFingerprint()', 4);
excerpt(sourceFiles[1], 'async measure(durationMs)', 61);
excerpt(sourceFiles[1], 'async verifyAfter(before)', 17);
excerpt(sourceFiles[2], 'receipt.raw = await evaluate(fn)', 13);
excerpt(sourceFiles[7], 'result.observerMs = previous - started', 8);
excerpt(sourceFiles[12], 'function unchanged()', 40);
excerpt(sourceFiles[12], 'const sha256 = await digest(copy)', 9);
excerpt(sourceFiles[12], 'function recheckMutableImages()', 58);
excerpt(sourceFiles[12], 'recheckMutableImages();', 7);
excerpt(sourceFiles[12], '} finally {', 9);
excerpt(sourceFiles[13], 'close() {', 6);
excerpt(sourceFiles[16], 'const wrapper = function', 20);
excerpt(sourceFiles[17], 'ctx.hook = function', 21);
excerpt(sourceFiles[5], 'const config =', 5);
excerpt(sourceFiles[6], 'result = dict(alignment=', 4);

// Count calls in the real fingerprint algorithm; fixtures do not model A53 time.
async function census(entries, mutable) {
    const previous = Object.getOwnPropertyDescriptor(
        globalThis,
        'OffscreenCanvas'
    );
    class CanvasFixture {}
    Object.defineProperty(globalThis, 'OffscreenCanvas', {
        value: CanvasFixture,
        configurable: true,
    });
    const cache = new Map();
    for (let i = 0; i < entries; i++) {
        const image = mutable ? new CanvasFixture() : {};
        Object.assign(image, {
            width: 2,
            height: 2,
            data: new Uint8Array(16).fill(i + 1),
        });
        const texture = {
            image,
            isDataTexture: !mutable,
            format: 1023,
            type: 1009,
        };
        cache.set('k' + i, {
            elev: texture,
            color: texture,
            overlay: null,
            pixelData: new Uint8Array([i + 1]),
        });
    }
    let snapshots = 0,
        enumerations = 0,
        readerReads = 0,
        readerCloses = 0;
    try {
        const value = await fingerprintResidence(
            () => {
                enumerations++;
                return cache.entries();
            },
            () => {
                snapshots++;
                return {
                    ...raw(snapshots),
                    cache: cacheManifest(cache.entries(), new Set()),
                };
            },
            {
                now: () => 1,
                digest: async (bytes) => sha(bytes),
                reader: {
                    read(image) {
                        readerReads++;
                        return image.data.slice();
                    },
                    close() {
                        readerCloses++;
                    },
                },
            }
        );
        const predictedSnapshots =
            entries + value.hashedResources + value.mutableCanvasRechecks + 3;
        assert.equal(snapshots, predictedSnapshots);
        assert.equal(enumerations, snapshots - 1);
        assert.equal(readerCloses, 1);
        assert.equal(value.performanceWindow, false);
        return {
            entries,
            mutable,
            hashedResources: value.hashedResources,
            mutableChecks: value.mutableCanvasRechecks,
            snapshots,
            enumerations,
            predictedSnapshots,
            readerReads,
            readerCloses,
            fixtureOnly: true,
            timingQualified: false,
        };
    } finally {
        if (previous)
            Object.defineProperty(globalThis, 'OffscreenCanvas', previous);
        else delete globalThis.OffscreenCanvas;
    }
}
const censusCases = [];
for (const entries of [1, 3, 8])
    for (const mutable of [false, true])
        censusCases.push(await census(entries, mutable));

// Compose the real two render hooks with Three objects and a callback driver.
// Counts calls/owner restoration only: no renderer/GPU, memory or speed claim.
const oldWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
let hookAudit;
try {
    const scene = new Scene(),
        camera = new PerspectiveCamera(45, 432 / 960, 10, 4000000);
    const controls = { target: new Vector3(), dispatchEvent() {} };
    const originalSceneHook = scene.onBeforeRender;
    const renderer = {
        render(s, c) {
            s.onBeforeRender(this, s, c);
        },
    };
    const originalRender = renderer.render;
    const state = {
        scene,
        camera,
        controls,
        renderer,
        originTile: { x: 1, y: 1, z: 14 },
        IS_2D_MODE: false,
        isUserInteracting: false,
        isFlyingTo: false,
        isTiltTransitioning: false,
    };
    Object.defineProperty(globalThis, 'window', {
        value: { __normalDiagnostic: { state } },
        configurable: true,
    });
    let vectorArrayCalls = 0;
    for (const object of [
        camera.position,
        camera.quaternion,
        controls.target,
    ]) {
        const original = object.toArray;
        object.toArray = function (...args) {
            vectorArrayCalls++;
            return original.apply(this, args);
        };
    }
    startFixedView({
        position: [0, 19000, 9000],
        target: [0, 1500, 0],
        origin: state.originTile,
    });
    const demandForced = state.isUserInteracting;
    const before = vectorArrayCalls;
    let reads = 0;
    const clock = createWindowClock({
        epoch: 'local-audit',
        now: () => ++reads,
    });
    clock.begin({ scene, camera, renderer });
    const lastPoses = [];
    for (let i = 0; i < 100; i++) {
        renderer.render(scene, camera);
        lastPoses.push(window.__normalFixedView.observation.lastSubmitted);
    }
    const result = clock.end();
    assert.equal(result.submissionCount, 100);
    assert.equal(result.faults, 0);
    assert.equal(vectorArrayCalls - before, 900);
    assert.equal(new Set(lastPoses).size, 100);
    assert.equal(reads, 102);
    const stopped = window.__normalFixedView.stop();
    assert.equal(renderer.render, originalRender);
    assert.equal(scene.onBeforeRender, originalSceneHook);
    assert.equal(state.isUserInteracting, false);
    hookAudit = {
        submissions: 100,
        vectorArrayCalls: vectorArrayCalls - before,
        distinctPoseRecords: new Set(lastPoses).size,
        clockReads: reads,
        demandForced,
        stopped,
        callbacksSimulated: true,
        nativeCostQualified: false,
        heapBytesMeasured: false,
    };
} finally {
    if (oldWindow) Object.defineProperty(globalThis, 'window', oldWindow);
    else delete globalThis.window;
}

const preparedPath =
    'normal-reference-3d-content-local-2026-10-13/pilot/run-1/reference-prepared.json';
const p = read(preparedPath),
    f = p.fingerprint;
const n = f.entries.length,
    resources = f.hashedResources,
    mutable = f.mutableCanvasRechecks;
assert.equal(n, 120);
assert.equal(resources, 274);
assert.equal(mutable, 43);
const inferredSnapshots = n + resources + mutable + 3;
assert.equal(inferredSnapshots, 440);
assert.equal(f.mutableWitnessBytes, 1376);
assert.equal(f.peakLiveScratchBytes, 3147104);
const failurePath =
    'normal-camera-pair-local-2026-10-13/pilot/run-1/pilot-result.json';
const failure = read(failurePath);
assert.equal(failure.completed, false);
assert.equal(failure.results.length, 0);
assert.equal(failure.failures[0].phase, 'reference:2d-residence');
assert(failure.failures[0].error.includes('5.600000008940697'));
assert(
    Object.values(failure.restoration.verification).every((v) => v === true)
);
const evidenceFiles = [
    preparedPath,
    failurePath,
    'normal-reference-3d-content-local-2026-10-13/pilot/run-1/pilot-result.json',
];
const evidence = evidenceFiles.map((file) => ({
    file: path.relative(main, path.join(base, file)).replaceAll(path.sep, '/'),
    sha256: sha(fs.readFileSync(path.join(base, file))),
}));
const docs = [
    'docs/plans/SUNTRAIL_MEMORY_OPTIMIZATION_EXPERIMENT_PLAN_2026-10-01.md',
    'docs/research/NORMALES_RESIDENCE_PREPARATION_2026-10-12.md',
    'docs/research/NORMALES_PREPARATION_MESURES_2026-10-12.md',
    'docs/research/NORMALES_CONTENU_RESIDENT_PREPARATION_2026-10-12.md',
    'docs/research/NORMALES_FENETRES_HORLOGES_PREPARATION_2026-10-12.md',
];
const report = {
    at: new Date().toISOString(),
    sourceRevision: '59265b34c615c072991df188b6b5e1e206bc6083',
    sources,
    evidence,
    documents: docs.map((file) => ({
        file,
        sha256: sha(fs.readFileSync(path.join(main, file))),
    })),
    excerpts,
    censusCases,
    hookAudit,
    savedReference: {
        collectionSucceededButCampaignRejected: true,
        fingerprintElapsedMs: f.elapsedMs,
        coverageElapsedMs: p.coverage.elapsedMs,
        hashedBytes: f.hashedBytes,
        hashedResources: resources,
        entries: n,
        mutableCanvasRechecks: mutable,
        mutableVerificationMs: f.mutableVerificationMs,
        mutableSyncHashMs: f.mutableSyncHashMs,
        mutableWitnessBytes: f.mutableWitnessBytes,
        logicalScratchBytes: f.peakLiveScratchBytes,
        inferredInternalFullSnapshots: inferredSnapshots,
        inferenceBasis:
            'N + hashedResources + mutableCanvasRechecks + 3; complete unmodified algorithm, verified on six counted fixtures; not a recorded native call counter',
        nativeInternalSnapshotDurationsRecorded: false,
        nativePSSMeasured: false,
    },
    budgetsUnchanged: {
        synchronousSnapshotMs: 5,
        residenceDeadlineMs: 60000,
        coverageMs: 1500,
        content: CONTENT_LIMITS,
        transportHostBytes: 4 * 1024 * 1024,
    },
    conclusions: {
        preparationAndWindowsDistinct: true,
        fiveMsBoundsOnlySynchronousSnapshot: true,
        contentUsesManyFullSnapshots: true,
        scratchCounterIsNotPSS: true,
        noMemorySettlingGateInNativeDriver: true,
        cameraAndClockHooksRemainDuringWindow: true,
        traceIncludesPostControlsButWindowEndsBefore: true,
        analyzerCurrentlyClockOnly: true,
        noPSSCollectorInThisPilot: true,
        allNativeFailuresRemainFailures: true,
    },
    phoneAccess: false,
    newAPK: false,
    campaignRelaunched: false,
    runtimeChanged: false,
    thresholdsChanged: false,
    nativeExecutionReady: false,
    nativeMethodAdmitted: false,
    performanceQualified: false,
    memoryComparisonAdmitted: false,
};
fs.writeFileSync(
    path.join(root, 'audit.json'),
    JSON.stringify(report, null, 2) + '\n',
    { flag: 'wx' }
);
console.log(
    JSON.stringify({
        countedFixtures: censusCases.length,
        composedHookCallbacks: 100,
        inferredNativeFullSnapshots: inferredSnapshots,
        nativeExecutionReady: false,
    })
);
