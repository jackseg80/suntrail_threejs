import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { parseFailureTelemetry } from './failure-telemetry.mjs';
import { createCaptureReaders } from './capture-readers.mjs';
import { instrumentedSnapshot } from '../../normal-cache-capture-local-2026-10-13/snapshot.mjs';
import { raw } from './fixture.mjs';
const details = () => ({
    code: 'RESIDENCE_BUDGET',
    phase: 'total',
    elapsedMs: 6.2,
    phases: {
        cache: 5.2,
        active: 0.4,
        fading: 0.1,
        queue: 0.1,
        workers: 0.1,
        prefetch: 0,
        metadata: 0.3,
    },
    budgetMs: 5,
    cacheEntryCount: 65,
    activeCount: 45,
    fadingCount: 0,
    completeSnapshotAdmitted: false,
});
const message = (d) =>
    'page.evaluate: Error: RESIDENCE_BUDGET ' +
    JSON.stringify(d) +
    '\n at ignored stack';
test('bounded new error parsed with counts and refusal retained', () => {
    const d = details(),
        r = parseFailureTelemetry(message(d));
    assert.deepEqual(r, {
        kind: 'budget-telemetry',
        details: d,
        complete: true,
    });
});
test('actual historical A53 error remains legacy; no cache count invented', () => {
    const file = new URL(
        '../../normal-compact-apks-prepared-2026-10-13/pilot/run-1/reference-raw-snapshot-1.json',
        import.meta.url
    );
    const recorded = JSON.parse(fs.readFileSync(file, 'utf8')),
        r = parseFailureTelemetry(recorded.failure);
    assert.equal(r.kind, 'legacy-budget');
    assert.equal(r.complete, false);
    assert.equal(r.details.cacheEntryCount, undefined);
    assert(r.details.elapsedMs > 5);
});
test('malformed, oversize and other errors cannot become telemetry', () => {
    assert.equal(parseFailureTelemetry('connection closed').kind, 'other');
    for (const text of [
        'RESIDENCE_BUDGET {bad}',
        'RESIDENCE_BUDGET ' + 'x'.repeat(4097),
        'RESIDENCE_BUDGET null',
        'RESIDENCE_BUDGET []',
    ])
        assert.equal(parseFailureTelemetry(text).kind, 'invalid-budget');
});
test('invalid cost, extra payload and partial counts fail closed', () => {
    for (const mutate of [
        (d) => (d.budgetMs = 6),
        (d) => (d.elapsedMs = 5),
        (d) => (d.phase = 'cache'),
        (d) => (d.phases.cache = -1),
        (d) => delete d.phases.queue,
        (d) => (d.phases.extra = 1),
        (d) => (d.extra = {}),
        (d) => delete d.activeCount,
        (d) => (d.cacheEntryCount = 513),
        (d) => (d.activeCount = 129),
        (d) => (d.fadingCount = 1.5),
        (d) => (d.completeSnapshotAdmitted = true),
    ]) {
        const d = details();
        mutate(d);
        const r = parseFailureTelemetry(message(d));
        assert.equal(r.kind, 'invalid-budget');
        assert.equal(r.details, null);
    }
});
test('actual snapshot error passes through raw reader without losing failure or inventing transfer costs', async () => {
    const r = raw(),
        events = [],
        i = {
            cache: () => r.cache,
            active: new Map(r.active.map((t) => [t.key, t])),
            fading: new Map(),
            queue: () => r.queue,
            workers: () => r.workers,
            prefetch: () => r.prefetch,
            state: {},
        };
    let clock = 0;
    const io = createCaptureReaders({
        evaluate: async () => instrumentedSnapshot(i, () => clock++),
        record: (name, value) => events.push({ name, value }),
        now: () => 1,
    });
    await assert.rejects(io.raw(), /RESIDENCE_BUDGET/);
    assert.equal(events.length, 1);
    const receipt = events[0].value;
    assert.equal(receipt.raw, null);
    assert.equal(receipt.decoded, false);
    assert.equal(receipt.transportBytes, null);
    assert.equal(receipt.failureTelemetry.kind, 'budget-telemetry');
    assert.equal(receipt.failureTelemetry.details.cacheEntryCount, 1);
    assert.equal(clock, 8);
});
test('successful raw receipt remains byte-for-byte unchanged', async () => {
    const records = [];
    let clock = 0;
    const io = createCaptureReaders({
        evaluate: async () => raw(),
        record: (n, v) => records.push(v),
        now: () => clock++,
    });
    await io.raw();
    assert.equal(records[0].failureTelemetry, undefined);
    assert.equal(records[0].failure, undefined);
    assert.equal(records[0].raw.schema, 2);
});
test('parser remains diagnostic evidence and cannot swallow a recording failure', async () => {
    const error = Error(message(details()));
    const io = createCaptureReaders({
        evaluate: async () => {
            throw error;
        },
        record: () => {
            throw Error('Disk failure');
        },
        now: () => 1,
    });
    await assert.rejects(
        io.raw(),
        (e) =>
            e instanceof AggregateError &&
            e.errors[0] === error &&
            e.errors.length === 2
    );
});
