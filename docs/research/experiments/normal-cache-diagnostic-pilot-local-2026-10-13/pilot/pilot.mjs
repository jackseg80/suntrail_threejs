import assert from 'node:assert/strict';
import { admitResidencePair } from '../../normal-residency-local-2026-10-12/residency.mjs';
export const AUTHORIZATION = '--authorized-cache-counts-reference-2d';
export function requireComplete2D(value) {
    assert(
        Number.isSafeInteger(value.fullObservations) &&
            value.fullObservations >= 3 &&
            value.fullObservations <= 110
    );
    assert.equal(value.samples.length, 3);
    assert.equal(value.captures.length, value.fullObservations);
    assert(
        Number.isFinite(value.elapsedMs) &&
            value.elapsedMs >= 0 &&
            value.elapsedMs < 60000
    );
    assert(
        Number.isFinite(value.maxFullMs) &&
            value.maxFullMs >= 0 &&
            value.maxFullMs <= 5
    );
    assert(value.samples.every((s) => s.profile.mode2D === true));
    assert(
        value.captures.every(
            (c) =>
                c.decoded &&
                Number.isFinite(c.canonicalizationHostMs) &&
                c.canonicalizationHostMs >= 0
        )
    );
    const admitted = admitResidencePair(value.samples, value.samples);
    assert(admitted.residenceMatched, JSON.stringify(admitted));
    return admitted;
}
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
        completed: failures.length === 0 && !!result,
        backupsReady,
        result,
        restoration,
        failures,
        scope: 'reference-only-2d-cache-counts',
        candidateInstalled: false,
        threeDReached: false,
        contentFingerprintReached: false,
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
