import fs from 'node:fs';
import assert from 'node:assert/strict';
import { ROOT, runLocalDriver } from './driver.mjs';
import { createFixture } from './fixture.mjs';
const cases = [
    ['qualified-fluidity', {}, 'reference-fluidity'],
    ['qualified-pss', {}, 'reference-pss'],
    ['qualified-budget-stop', { captureMs: 5.6 }, 'reference-fluidity'],
    [
        'qualified-unknown-settings',
        { unknownSettings: true },
        'reference-fluidity',
    ],
    ['qualified-timeout', { hang: true }, 'reference-fluidity', { window: 20 }],
];
const runs = [];
for (const [runName, faults, pass, timeouts] of cases) {
    const fixture = await createFixture(runName, faults);
    const report = await runLocalDriver({
        mode: 'local-fixture',
        pass,
        runName,
        io: fixture.io,
        timeouts,
    });
    const positive = Object.keys(faults).length === 0;
    assert.equal(
        report.status,
        positive ? 'local-reference-sequence-completed' : 'refused'
    );
    assert.equal(report.nativeExecutionReady, false);
    assert.equal(report.phoneAccess, false);
    if (positive && pass === 'reference-fluidity')
        assert.deepEqual(
            report.result.analysis.presentations
                .eligiblePresentationCountBounds,
            [2, 3]
        );
    if (positive && pass === 'reference-pss')
        assert.equal(report.result.memory.result.rounds.length, 6);
    if (faults.captureMs) {
        assert.equal(report.failure.phase, 'residence2D');
        for (const key of ['prepared3D', 'traceStart', 'analysis', 'memory'])
            assert(!fixture.io.events.includes(key));
    }
    if (faults.hang) assert.equal(report.failure.phase, 'window');
    assert.equal(
        fixture.state().settings === fixture.original,
        !faults.unknownSettings
    );
    assert.equal(report.cleanupCompleted, !faults.unknownSettings);
    assert(
        fixture.state().closed &&
            fixture.state().hookRestored &&
            !fixture.state().activeTrace
    );
    runs.push({
        runName,
        pass,
        status: report.status,
        failure: report.failure,
        cleanupErrors: report.cleanupErrors,
        cleanupCompleted: report.cleanupCompleted,
        originalRestored: fixture.state().settings === fixture.original,
        events: fixture.io.events,
    });
}
const result = {
    runs,
    syntheticOnly: true,
    windowsAdvanceVirtualTime: true,
    presentationBoundsFromGeneratedRows: [2, 3],
    syntheticPSSRounds: 6,
    nativeExecutionReady: false,
    performanceQualified: false,
    memoryComparisonAdmitted: false,
    phoneAccess: false,
};
fs.writeFileSync(
    ROOT + '/qualification-local.json',
    JSON.stringify(result, null, 2) + '\n',
    { flag: 'wx' }
);
console.log(
    JSON.stringify({ localRuns: runs.length, nativeExecutionReady: false })
);
