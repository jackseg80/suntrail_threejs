import assert from 'node:assert/strict';
import { requireComplete2D } from './residence.mjs';
export { requireComplete2D } from './residence.mjs';
import { requireComplete3D } from './content-gate.mjs';
export const AUTHORIZATION = '--authorized-reference-3d-compact-content';
export async function runPilot(io, authorization) {
    assert.equal(
        authorization,
        AUTHORIZATION,
        'Separate reference-only diagnostic authorization required'
    );
    const failures = [];
    let phase = 'prepare',
        backupsReady = false,
        result,
        prepared,
        threeDStarted = false,
        restoration;
    const attempt = async (name, fn) => {
        try {
            return await fn();
        } catch (e) {
            failures.push({ phase: name, error: String(e.stack ?? e) });
        }
    };
    try {
        await io.prepare();
        backupsReady = true;
        phase = 'incoming-settings';
        await io.captureSettings();
        await io.detach();
        phase = 'reference:baseline';
        await io.guard();
        await io.restoreBaseline();
        phase = 'reference:install';
        await io.install('reference');
        phase = 'reference:open';
        await io.open('reference');
        phase = 'reference:2d-capture';
        result = await io.admit2D('reference');
        requireComplete2D(result);
        phase = 'reference:3d-content';
        threeDStarted = true;
        const value = await io.prepare3D('reference');
        requireComplete3D(value);
        prepared = value;
        phase = 'reference:detach';
        await io.detach();
        await io.guard();
    } catch (e) {
        failures.push({ phase, error: String(e.stack ?? e) });
    } finally {
        for (const [name, fn] of [
            ['cleanup:clock', () => io.cancelClock()],
            ['cleanup:fixed-view', () => io.unpin()],
            ['cleanup:connection', () => io.close()],
            ['cleanup:trace', () => io.drainTrace()],
        ])
            await attempt(name, fn);
        if (backupsReady) {
            restoration = await attempt('restoration', async () => {
                const value = await io.restore();
                assert(value.completed && value.failures.length === 0);
                const expected = [
                    'packagesExact',
                    'settingsExact',
                    'dataFilesExact',
                    'forwardsExact',
                    'workspacesExact',
                    'diagnosticStopped',
                ];
                assert.deepEqual(
                    Object.keys(value.verification).sort(),
                    expected.sort()
                );
                assert(expected.every((k) => value.verification[k] === true));
                return value;
            });
        } else
            restoration = await attempt('preparation-preservation', () =>
                io.verifyPreparation()
            );
    }
    const report = {
        completed: failures.length === 0 && !!result && !!prepared,
        backupsReady,
        result,
        prepared,
        restoration,
        failures,
        scope: 'reference-only-3d-compact-content',
        candidateInstalled: false,
        threeDStarted,
        contentFingerprintAdmitted: !!prepared,
        newTrace: false,
        performanceQualified: false,
        nativeControlCostQualified: false,
        methodAdmission: false,
        memoryComparisonAdmitted: false,
        dataClear: false,
    };
    await attempt('record', () => io.record(report));
    report.completed &&= failures.length === 0;
    return report;
}
