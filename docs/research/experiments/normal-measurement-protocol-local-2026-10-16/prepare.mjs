import fs from 'node:fs';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { snapshots } from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
const main = 'D:/Python/suntrail_threejs';
const root =
    main +
    '/outputs/progressive-terrain/normal-measurement-protocol-local-2026-10-16';
const sha = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex');
const save = (name, value) =>
    fs.writeFileSync(
        root + '/' + name + '.json',
        JSON.stringify(value, null, 2) + '\n',
        { flag: 'wx' }
    );
const before = snapshots();
assert.equal(before[0].head, '5a5afc417a02d04e1fd1dcddcc6f6790b3268d47');
assert(before.every((r) => !r.index));
save('preservation-before', before);
const pins = [];
function read(file) {
    const bytes = fs.readFileSync(main + '/' + file);
    pins.push({ file, sha256: sha(bytes) });
    return JSON.parse(bytes);
}
const settings = read(
    'outputs/progressive-terrain/normal-settings-local-2026-10-16/review.json'
);
const wiring = read(
    'outputs/progressive-terrain/normal-render-hooks-wiring-local-2026-10-16/review.json'
);
assert(Object.values(settings.checks).every((v) => v === true));
assert(Object.values(wiring.checks).every((v) => v === true));
assert(
    settings.localSettingsPreparationQualified &&
        wiring.localBridgeIntegrationQualified
);
const native = read(
    'outputs/progressive-terrain/normal-camera-pair-local-2026-10-13/pilot/run-1/pilot-result.json'
);
assert(
    !native.completed &&
        native.results.length === 0 &&
        native.failures[0].phase === 'reference:2d-residence'
);
assert(native.failures[0].error.includes('5.600000008940697'));
assert(Object.values(native.restoration.verification).every((v) => v === true));
const audit = read(
    'outputs/progressive-terrain/normal-measurement-audit-local-2026-10-15/audit.json'
);
assert.equal(audit.savedReference.inferredInternalFullSnapshots, 440);
assert(
    !audit.nativeExecutionReady &&
        audit.conclusions.analyzerCurrentlyClockOnly &&
        audit.conclusions.noPSSCollectorInThisPilot
);
for (const file of [
    'docs/plans/SUNTRAIL_MEMORY_OPTIMIZATION_EXPERIMENT_PLAN_2026-10-01.md',
    'outputs/progressive-terrain/normal-camera-pair-local-2026-10-13/pilot/native.mjs',
    'outputs/progressive-terrain/normal-camera-pair-local-2026-10-13/pilot/analyze.py',
    'outputs/progressive-terrain/normal-camera-pair-local-2026-10-13/pilot/trace-capture.mjs',
    'outputs/progressive-terrain/normal-window-local-2026-10-12/frame_window.py',
    'outputs/progressive-terrain/normal-window-local-2026-10-12/alignment.py',
    'outputs/progressive-terrain/normal-measurement-local-2026-10-12/frames.py',
])
    pins.push({ file, sha256: sha(fs.readFileSync(main + '/' + file)) });
save('decision', {
    at: new Date().toISOString(),
    sourceRevision: before[0].head,
    scope: 'measurement-protocol-definition-only',
    localFacts: {
        settingsQualified: true,
        scratchViewBridgeQualified: true,
        nativeLastPilotCompleted: false,
        nativeLastFailurePhase: native.failures[0].phase,
        nativeLastFailureElapsedMs: 5.600000008940697,
        nativeBudgetMsUnchanged: 5,
        restoredChecks: Object.keys(native.restoration.verification),
        allRestored: true,
    },
    prerequisites: [
        {
            id: 'settings-and-view',
            localQualified: true,
            nativeQualified: false,
            missing: 'Future driver integration and actual-device acceptance',
        },
        {
            id: 'full-residence-and-content-cost',
            localQualified: true,
            nativeQualified: false,
            missing:
                'Last native reference capture failed 5ms; no native global cost admission',
        },
        {
            id: 'presented-frame-accounting-wiring',
            localQualified: false,
            nativeQualified: false,
            missing:
                'Existing offline helper is not invoked by the current clock-only analyzer',
        },
        {
            id: 'physical-clock-bounds',
            localQualified: false,
            nativeQualified: false,
            missing:
                '2ms precision and 100ppm drift are model assumptions, not measured physical bounds',
        },
        {
            id: 'observer-and-trace-calibration',
            localQualified: false,
            nativeQualified: false,
            missing:
                'Scratch microbench is not device calibration of the complete measurement stack',
        },
        {
            id: 'PSS-attribution-sampling-and-preparation-effects',
            localQualified: false,
            nativeQualified: false,
            missing:
                'Collector, process membership, sampling cost and prep-effect admission are absent',
        },
    ],
    nextLocalAction:
        'Wire existing eligible-presentation accounting into a new inert offline analyzer, with provenance and reject paths; do not run the consumed native analyzer',
    newAPKJustifiedNow: false,
    nativePilotReady: false,
    candidateComparisonReady: false,
    methodAdmitted: false,
    performanceQualified: false,
    memoryComparisonAdmitted: false,
    phoneAccess: false,
    oldCampaignsReclassified: false,
    oldCampaignsRelaunched: false,
    changedProductOrRuntime: false,
    sources: pins,
});
console.log(
    JSON.stringify({
        protocolDefinitionOnly: true,
        localComponentsQualified: 2,
        newAPKJustifiedNow: false,
        nativePilotReady: false,
    })
);
