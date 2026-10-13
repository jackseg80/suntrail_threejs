// Pure orchestration: no device, process, filesystem or timer access on import.
import assert from 'node:assert/strict';
import { requireComplete2D } from './residence.mjs';
import { requireComplete3D } from './content-gate.mjs';
export const AUTHORIZATION = '--authorized-normal-camera-pair-pilot';
export async function runPilot(io, authorization) {
    if (authorization !== AUTHORIZATION)
        throw new Error('Separate pilot authorization required');
    const failures = [],
        results = [];
    let backupsReady = false,
        phase = 'prepare',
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
        for (const variant of ['reference', 'candidate']) {
            phase = variant + ':baseline';
            await io.guard();
            await io.restoreBaseline();
            // An install may partially succeed before throwing. finally still restores.
            phase = variant + ':install';
            await io.install(variant);
            phase = variant + ':open';
            await io.open(variant);
            phase = variant + ':2d-residence';
            const twoD = await io.admit2D(variant);
            requireComplete2D(twoD);
            if (results.length) await io.match2D(results[0].twoD, twoD);
            phase = variant + ':3d-controls';
            const prepared = await io.prepare3D(variant);
            requireComplete3D(prepared, variant);
            // Reject a mismatched candidate before its measurement window.
            if (results.length)
                await io.matchPrepared(results[0].prepared, prepared);
            phase = variant + ':trace';
            await io.startTrace(variant);
            phase = variant + ':window';
            const window = await io.measure(30000);
            phase = variant + ':post-controls';
            const after = await io.verifyAfter(prepared);
            requireComplete3D(
                { ...after, pose: prepared.pose, settle: prepared.settle },
                variant
            );
            phase = variant + ':trace-analysis';
            const trace = await io.finishTrace(window);
            results.push({ variant, twoD, prepared, window, after, trace });
            phase = variant + ':detach';
            await io.detach();
            await io.guard();
        }
        phase = 'pair-admission';
        await io.matchCompleted(results);
    } catch (e) {
        failures.push({ phase, error: String(e.stack ?? e) });
    } finally {
        // Clock is nested around the fixed-view hook: unwrap in reverse order.
        // Each cleanup runs even when a preceding cleanup failed.
        await attempt('cleanup:clock', () => io.cancelClock());
        await attempt('cleanup:fixed-view', () => io.unpin());
        await attempt('cleanup:connection', () => io.close());
        await attempt('cleanup:trace', () => io.drainTrace());
        if (backupsReady)
            restoration = await attempt('restoration', async () => {
                const value = await io.restore();
                assert(value.completed && value.failures.length === 0);
                const keys = [
                    'packagesExact',
                    'settingsExact',
                    'dataFilesExact',
                    'forwardsExact',
                    'workspacesExact',
                    'diagnosticStopped',
                ];
                assert.deepEqual(
                    Object.keys(value.verification).sort(),
                    keys.sort()
                );
                assert(keys.every((k) => value.verification[k] === true));
                return value;
            });
        else
            restoration = await attempt('preparation-preservation', () =>
                io.verifyPreparation()
            );
    }
    const report = {
        completed: failures.length === 0 && results.length === 2,
        backupsReady,
        results,
        restoration,
        failures,
        pilotAdmissionOnly: true,
        scope: 'camera-checked-compact-pair',
        cameraGateRevision: 'requested-fields-and-submitted-pose-v1',
        residenceTransportSchema: 2,
        canonicalizationLocation: 'host',
        phoneBudgetScope: 'synchronous-raw-capture',
        nativeTransferCostQualified: false,
        performanceQualified: false,
        nativeAlignmentQualified: false,
        memoryComparisonAdmitted: false,
        presentedFramesCounted: false,
        dataClear: false,
    };
    // Evidence failure must never prevent restoration, which is already complete.
    await attempt('record', () => io.record(report));
    report.completed &&= failures.length === 0;
    return report;
}
