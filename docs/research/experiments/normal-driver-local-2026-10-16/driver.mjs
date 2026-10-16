// Local reference orchestration only. No device adapter or consumed runner is imported.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import {
    makePlan,
    requireEffectiveProfile,
} from '../normal-settings-local-2026-10-16/profile.mjs';
import {
    applyPreparedProfile,
    restoreOriginalProfile,
} from '../normal-settings-local-2026-10-16/storage.mjs';
import { requireComplete2D } from '../normal-camera-pair-local-2026-10-13/pilot/residence.mjs';
import { requireComplete3D } from '../normal-camera-pair-local-2026-10-13/pilot/content-gate.mjs';
import { admitResidencePair } from '../normal-residency-local-2026-10-12/residency.mjs';
import { admitContentPair } from '../normal-compact-witness-local-2026-10-13/content.mjs';
import {
    collectAnchors,
    readWindowMarker,
    assembleWindow,
} from '../normal-window-local-2026-10-12/collector.mjs';

export const ROOT = path.dirname(fileURLToPath(import.meta.url));
const hash = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex');
export const NATIVE_READINESS = Object.freeze({
    nativeEntryPointImplemented: false,
    initialCaptureCostAdmitted: false,
    physicalClockBoundsQualified: false,
    instrumentationCostQualified: false,
    completePackAndTargetAttributionQualified: false,
    nativeBackupRestoreQualified: false,
    candidateComparisonAdmitted: false,
});
const LIMITS = Object.freeze({
    preflight: 1000,
    settings: 1000,
    profile: 1000,
    residence2D: 1000,
    prepared3D: 1000,
    traceStart: 1000,
    anchorsBefore: 1000,
    gapBefore: 1000,
    begin: 250,
    window: 35000,
    end: 250,
    gapAfter: 1000,
    anchorsAfter: 1000,
    traceFinish: 1000,
    verify: 1000,
    analysis: 5000,
    memory: 5000,
    cancel: 1000,
    quiescence: 1000,
    unload: 1000,
    restore: 1000,
    close: 1000,
    protected: 1000,
});
function errorRecord(error, depth = 0) {
    if (depth > 5) return { truncated: true };
    return {
        name: error?.name ?? 'Error',
        message: String(error?.message ?? error),
        ...(error?.cause ? { cause: errorRecord(error.cause, depth + 1) } : {}),
        ...(error?.errors
            ? { errors: error.errors.map((e) => errorRecord(e, depth + 1)) }
            : {}),
    };
}
class Journal {
    constructor(folder) {
        fs.mkdirSync(folder);
        this.folder = folder;
        this.index = 0;
        this.bytes = 0;
    }
    write(label, value) {
        if (!/^[a-zA-Z0-9-]+$/.test(label) || ++this.index > 160)
            throw Error('Journal name/count limit');
        const bytes = Buffer.from(JSON.stringify(value, null, 2) + '\n');
        if (
            bytes.length > 4 * 1024 * 1024 ||
            this.bytes + bytes.length > 16 * 1024 * 1024
        )
            throw Error('Journal byte limit');
        const file = path.join(
            this.folder,
            `${String(this.index).padStart(3, '0')}-${label}.json`
        );
        const fd = fs.openSync(file, 'wx');
        try {
            fs.writeFileSync(fd, bytes);
            fs.fsyncSync(fd);
        } finally {
            fs.closeSync(fd);
        }
        this.bytes += bytes.length;
    }
}
function requireProfile(samples, plan, mode2D) {
    const keys = {
        preset: 'PERFORMANCE_PRESET',
        source: 'MAP_SOURCE',
        resolution: 'RESOLUTION',
        range: 'RANGE',
        shadows: 'SHADOWS',
        zoom: 'ZOOM',
    };
    for (const sample of samples) {
        assert.equal(sample.profile.mode2D, mode2D);
        for (const [key, expected] of Object.entries(keys))
            assert.equal(
                sample.profile[key],
                plan.expected[expected],
                'Terrain/profile mismatch: ' + key
            );
    }
}
function requireAnchors(rows, hostClockId) {
    assert.equal(rows.length, 4);
    for (const row of rows) {
        assert.equal(row.hostClockId, hostClockId);
        assert(
            BigInt(row.hostEndNs) - BigInt(row.hostStartNs) <= 250000000n,
            'Anchor exceeded 250ms'
        );
    }
}
export function verifySources() {
    for (const p of JSON.parse(
        fs.readFileSync(path.join(ROOT, 'source-pins.json'))
    ))
        assert.equal(
            hash(fs.readFileSync(path.resolve(ROOT, p.file))),
            p.sha256,
            'Changed source: ' + p.file
        );
}

export async function runLocalDriver({
    mode,
    pass,
    runName,
    io,
    timeouts = {},
}) {
    // This check is before directory creation, source loading, or any injected operation.
    assert.equal(
        mode,
        'local-fixture',
        'No native execution entry point exists'
    );
    assert(
        ['reference-fluidity', 'reference-pss'].includes(pass),
        'Reference-only separate pass required'
    );
    assert.equal(io?.scope, 'owned-local-fixture');
    assert(
        /^[a-z][a-z0-9-]{0,55}$/.test(runName),
        'New local run name required'
    );
    for (const [key, value] of Object.entries(timeouts))
        assert(
            Object.hasOwn(LIMITS, key) &&
                Number.isInteger(value) &&
                value > 0 &&
                value <= LIMITS[key]
        );
    verifySources();
    const folder = path.join(ROOT, 'runs', runName);
    fs.mkdirSync(path.dirname(folder), { recursive: true });
    const journal = new Journal(folder),
        abort = new AbortController(),
        pending = new Set();
    const cleanupErrors = [],
        persistenceErrors = [],
        partialReads = [];
    let phaseName = 'preflight',
        primary = null,
        result = null,
        plan = null,
        profileAttempted = false;
    const journalSafe = (name, value, cleanup = false) => {
        try {
            journal.write(name, value);
        } catch (error) {
            persistenceErrors.push(error);
            if (!cleanup) throw error;
        }
    };
    async function phase(name, action, cleanup = false) {
        if (!cleanup && abort.signal.aborted)
            throw Error('Run already aborted');
        phaseName = name;
        const controller = cleanup ? new AbortController() : abort;
        journalSafe(name + '-begin', { phase: name, cleanup }, cleanup);
        const operation = Promise.resolve().then(() =>
            action(controller.signal)
        );
        pending.add(operation);
        operation.then(
            () => pending.delete(operation),
            () => pending.delete(operation)
        );
        let timer;
        try {
            const value = await Promise.race([
                operation,
                new Promise((_, reject) => {
                    timer = setTimeout(() => {
                        reject(Error('Phase deadline exceeded: ' + name));
                        controller.abort();
                    }, timeouts[name] ?? LIMITS[name]);
                }),
            ]);
            journalSafe(
                name + '-end',
                { phase: name, completed: true },
                cleanup
            );
            return value;
        } catch (error) {
            if (!cleanup) abort.abort();
            try {
                journalSafe(
                    name + '-failure',
                    {
                        phase: name,
                        error: errorRecord(error),
                        pendingOperations: pending.size,
                    },
                    cleanup
                );
            } catch (preservationError) {
                throw new AggregateError(
                    [error, preservationError],
                    'Phase and preservation failed',
                    // Both caught errors remain in .errors; the phase stays the primary cause.
                    // eslint-disable-next-line preserve-caught-error
                    { cause: error }
                );
            }
            throw error;
        } finally {
            clearTimeout(timer);
        }
    }
    async function anchors(name, phaseLabel) {
        const wrap = (kind, read) => async () => {
            const entry = {
                kind,
                hostClockId: io.host.hostClockId,
                startNs: io.host.hostNowNs().toString(),
                value: null,
                endNs: null,
            };
            partialReads.push(entry);
            let readError;
            try {
                entry.value = await read(abort.signal);
                return entry.value;
            } catch (error) {
                readError = error;
                throw error;
            } finally {
                entry.endNs = io.host.hostNowNs().toString();
                try {
                    journalSafe('clock-subcall', entry);
                } catch (preservationError) {
                    // A successful read must still fail if its evidence cannot be saved.
                    // A failed read retains both errors instead of losing the primary error.
                    /* eslint-disable no-unsafe-finally */
                    if (readError)
                        throw new AggregateError(
                            [readError, preservationError],
                            'Clock subcall and preservation failed',
                            { cause: preservationError }
                        );
                    throw preservationError;
                    /* eslint-enable no-unsafe-finally */
                }
            }
        };
        const rows = await phase(name, () =>
            collectAnchors({
                io: {
                    hostNowNs: io.host.hostNowNs,
                    readBrowser: wrap('browser', io.readBrowser),
                    readBoot: wrap('boot', io.readBoot),
                },
                phase: phaseLabel,
                hostClockId: io.host.hostClockId,
                epoch: io.identity.epoch,
                bootId: io.identity.bootId,
            })
        );
        requireAnchors(rows, io.host.hostClockId);
        journalSafe(name + '-anchors', rows);
        return rows;
    }
    try {
        const entry = await phase('preflight', (signal) =>
            io.preflight(signal)
        );
        assert(
            entry.diagnostic === true &&
                entry.unlocked === true &&
                entry.guidance === false &&
                entry.recording === false &&
                entry.thermalOK === true
        );
        const contract = JSON.parse(
            fs.readFileSync(
                path.resolve(
                    ROOT,
                    '../normal-settings-local-2026-10-16/profile-contract.json'
                )
            )
        );
        plan = makePlan(contract, io.storage.getItem(contract.storageKey));
        journalSafe('private-original-receipt', {
            originalPresent: plan.originalRaw !== null,
            originalSHA256: hash(Buffer.from(plan.originalRaw ?? '')),
            profileFields: Object.keys(plan.expected).length,
        });
        profileAttempted = true;
        await phase('settings', () => applyPreparedProfile(plan, io.storage));
        const profile = await phase('profile', (signal) =>
            io.effectiveProfile(plan, signal)
        );
        journalSafe(
            'profile-admission',
            requireEffectiveProfile(profile, plan)
        );
        const two = await phase('residence2D', (signal) =>
            io.residence2D(signal)
        );
        requireComplete2D(two);
        requireProfile(two.samples, plan, true);
        journalSafe('residence-2d', two);
        const before = await phase('prepared3D', (signal) =>
            io.prepare3D(signal)
        );
        requireComplete3D(before, 'reference');
        requireProfile(before.samples, plan, false);
        assert(
            two.elapsedMs + before.settle.elapsedMs < 60000,
            'Shared residence budget exceeded'
        );
        journalSafe('prepared-3d', before);
        if (pass === 'reference-pss') {
            const memory = await phase('memory', (signal) =>
                io.collectPSS(signal)
            );
            assert.equal(memory.nativeExecutionReady, false);
            assert.equal(memory.memoryComparisonAdmitted, false);
            assert.equal(memory.samplingCostQualified, false);
            assert.equal(memory.independentPSSAttributionQualified, false);
            assert(memory.result.rounds.length >= 6);
            result = {
                memory,
                traceStarted: false,
                fluidityWindowStarted: false,
            };
        } else {
            await phase('traceStart', (signal) => io.startTrace(signal));
            const collected = await anchors('anchorsBefore', 'before');
            await phase('gapBefore', (signal) => io.anchorGap(20, signal));
            const markerIO = {
                hostNowNs: io.host.hostNowNs,
                begin: () => io.begin(abort.signal),
                end: () => io.end(abort.signal),
            };
            const begin = await phase('begin', () =>
                readWindowMarker({ io: markerIO, action: 'begin' })
            );
            await phase('window', (signal) => io.waitWindow(30000, signal));
            const end = await phase('end', () =>
                readWindowMarker({ io: markerIO, action: 'end' })
            );
            const window = assembleWindow(begin, end, {
                hostClockId: io.host.hostClockId,
                bootId: io.identity.bootId,
            });
            assert.equal(window.epoch, io.identity.epoch);
            assert.equal(window.clock, 'performance.now');
            assert(
                [
                    window.startMs,
                    window.endMs,
                    window.firstSubmissionMs,
                    window.lastSubmissionMs,
                ].every(
                    (n) => typeof n === 'number' && Number.isFinite(n) && n >= 0
                )
            );
            assert(
                window.startMs <= window.firstSubmissionMs &&
                    window.firstSubmissionMs <= window.lastSubmissionMs &&
                    window.lastSubmissionMs <= window.endMs
            );
            assert(
                window.completed &&
                    window.faults === 0 &&
                    Number.isSafeInteger(window.submissionCount) &&
                    window.submissionCount > 0
            );
            assert(
                window.endMs - window.startMs >= 30000 &&
                    window.endMs - window.startMs <= 35000
            );
            await phase('gapAfter', (signal) => io.anchorGap(20, signal));
            collected.push(...(await anchors('anchorsAfter', 'after')));
            // Trace is closed before heavy post-controls; those controls are outside the measured window.
            const trace = await phase('traceFinish', (signal) =>
                io.finishTrace(signal)
            );
            assert(
                trace.stopped &&
                    trace.evidenceKind === 'synthetic-query-fixture'
            );
            const after = await phase('verify', (signal) =>
                io.verifyAfter(signal)
            );
            requireComplete3D(after, 'reference');
            requireProfile(after.samples, plan, false);
            assert(
                two.elapsedMs +
                    before.settle.elapsedMs +
                    after.settle.elapsedMs <
                    60000
            );
            assert(
                admitResidencePair(before.samples, after.samples)
                    .residenceMatched
            );
            assert(
                admitContentPair(
                    before.fingerprint,
                    after.fingerprint,
                    before.samples,
                    after.samples
                ).contentMatched
            );
            for (const field of ['pose', 'origin', 'profile', 'dimensions'])
                assert.deepEqual(
                    before.scene[field],
                    after.scene[field],
                    'Post-window scene mismatch: ' + field
                );
            const request = {
                anchors: collected,
                window,
                policy: {
                    browserPrecisionNs: '2000000',
                    maxRelativeDriftPpm: '100',
                },
            };
            journalSafe('measurement-input', request);
            const analysis = await phase('analysis', (signal) =>
                io.analyze(request, signal)
            );
            assert.equal(analysis.nativeExecutionReady, false);
            assert.equal(analysis.performanceQualified, false);
            assert.equal(analysis.memoryComparisonAdmitted, false);
            result = {
                request,
                analysis,
                postControlsOutsideTrace: true,
                memoryCollected: false,
            };
        }
    } catch (error) {
        primary = { phase: phaseName, error };
    } finally {
        abort.abort();
        const cleanup = async (name, action) => {
            try {
                return await phase(name, action, true);
            } catch (error) {
                cleanupErrors.push({ phase: name, error });
                return null;
            }
        };
        await cleanup('cancel', async (signal) => {
            const receipt = await io.cancel(signal);
            assert(
                receipt.windowHookRestored &&
                    receipt.viewHookRestored &&
                    receipt.traceStopped
            );
        });
        const outstanding = [...pending];
        const quiet = await cleanup('quiescence', async () => {
            await Promise.allSettled(outstanding);
            return outstanding.every((operation) => !pending.has(operation));
        });
        let unloaded = false;
        if (quiet)
            unloaded = await cleanup('unload', async (signal) => {
                const value = await io.unload(signal);
                assert(value.unloaded);
                return true;
            });
        if (quiet && unloaded && profileAttempted)
            await cleanup('restore', () => {
                const current = io.storage.getItem(plan.key);
                assert(
                    current === plan.preparedRaw ||
                        current === plan.originalRaw,
                    'Unknown settings value; refusing overwrite'
                );
                return restoreOriginalProfile(
                    { plan, expectedCurrent: current },
                    io.storage
                );
            });
        else if (profileAttempted)
            cleanupErrors.push({
                phase: 'restore',
                error: Error(
                    'Restore withheld: document/operations not quiescent'
                ),
            });
        await cleanup('close', async (signal) => {
            const receipt = await io.close(signal);
            assert.equal(receipt.closed, true);
        });
        await cleanup('protected', async (signal) => {
            const receipt = await io.verifyProtected(signal);
            assert.equal(receipt.unchanged, true);
        });
    }
    const completed =
        !primary &&
        cleanupErrors.length === 0 &&
        persistenceErrors.length === 0;
    const report = {
        schema: 1,
        status: completed ? 'local-reference-sequence-completed' : 'refused',
        pass,
        result: completed ? result : null,
        failure: primary
            ? { phase: primary.phase, error: errorRecord(primary.error) }
            : null,
        cleanupErrors: cleanupErrors.map((e) => ({
            phase: e.phase,
            error: errorRecord(e.error),
        })),
        persistenceErrors: persistenceErrors.map((e) => errorRecord(e)),
        cleanupCompleted: cleanupErrors.length === 0,
        pendingOperationsAtReturn: pending.size,
        partialReaderSubcallBrackets: partialReads,
        scope: 'Injected owned local fixtures; no native entry point',
        nativeExecutionReady: false,
        methodAdmitted: false,
        performanceQualified: false,
        memoryComparisonAdmitted: false,
        physicalClockBoundsQualified: false,
        phoneAccess: false,
    };
    journalSafe('outcome-provisional', report, true);
    if (persistenceErrors.length)
        throw new AggregateError(
            [
                ...new Set([
                    ...(primary ? [primary.error] : []),
                    ...cleanupErrors.map((e) => e.error),
                    ...persistenceErrors,
                ]),
            ],
            'Local driver failed and evidence preservation was incomplete'
        );
    return report;
}
