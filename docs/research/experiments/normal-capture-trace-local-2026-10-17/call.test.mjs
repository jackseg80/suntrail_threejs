import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { captureMarked } from './call.mjs';
import { combinedFailure } from './failures.mjs';
function fixture({
    snapshotFailure = false,
    markerFailure = false,
    bridgeMissing = false,
} = {}) {
    let calls = 0;
    const entries = [],
        budget = Object.assign(Error('Budget exceeded'), {
            details: { code: 'RESIDENCE_BUDGET', elapsedMs: 5.6, budgetMs: 5 },
        });
    const context = {
        performance: {
            getEntriesByName: (name) => entries.filter((e) => e.name === name),
            mark(name) {
                if (markerFailure && name.endsWith('-end'))
                    throw Error('End marker failed');
                entries.push({
                    name,
                    startTime: entries.length,
                    entryType: 'mark',
                });
            },
        },
    };
    if (!bridgeMissing)
        context.__residencyDiagnostic = {
            view: { revision: 'camera-scratch-checks-v1' },
            snapshot() {
                calls++;
                if (snapshotFailure) throw budget;
                return { observerMs: 0.2, schema: 2 };
            },
        };
    vm.createContext(context);
    vm.runInContext('globalThis.capture=' + captureMarked.toString(), context);
    return { capture: context.capture, entries, count: () => calls, budget };
}
test('success invokes original snapshot exactly once and preserves two marks', () => {
    const f = fixture(),
        r = f.capture('suntrail-capture-local-unit');
    assert.equal(f.count(), 1);
    assert.equal(r.value.schema, 2);
    assert.equal(r.failure, null);
    assert.equal(r.markerFailure, null);
    assert.equal(r.markerEntries.length, 2);
    assert.equal(r.nativeCostAdmitted, false);
});
test('the original 5.6ms failure is retained, never retried or admitted', () => {
    const f = fixture({ snapshotFailure: true }),
        r = f.capture('suntrail-capture-local-unit');
    assert.equal(f.count(), 1);
    assert.equal(r.value, null);
    assert.equal(r.failure.details, f.budget.details);
    assert.equal(r.internalElapsedMs, 5.6);
    assert.equal(r.markerEntries.length, 2);
});
test('end marker failure does not erase snapshot failure', () => {
    const f = fixture({ snapshotFailure: true, markerFailure: true }),
        r = f.capture('suntrail-capture-local-unit');
    assert.equal(f.count(), 1);
    assert.equal(r.failure.details.code, 'RESIDENCE_BUDGET');
    assert.match(r.markerFailure.message, /End marker/);
    assert.equal(r.markerEntries.length, 1);
});
test('unsafe labels, reused labels and missing bridge never trigger another snapshot', () => {
    const f = fixture();
    assert.throws(() => f.capture('invalid label'));
    assert.equal(f.count(), 0);
    f.capture('suntrail-capture-local-unit');
    assert.throws(
        () => f.capture('suntrail-capture-local-unit'),
        /already used/
    );
    assert.equal(f.count(), 1);
    const absent = fixture({ bridgeMissing: true });
    assert.throws(
        () => absent.capture('suntrail-capture-local-unit'),
        /bridge/
    );
    assert.equal(absent.count(), 0);
    assert.equal(absent.entries.length, 0);
});
test('primary and cleanup errors retain all original objects', () => {
    const primary = Error('primary'),
        cleanup = Error('cleanup');
    assert.equal(combinedFailure(null, []), null);
    assert.equal(combinedFailure(primary, []), primary);
    assert.equal(combinedFailure(null, [cleanup]), cleanup);
    const both = combinedFailure(primary, [cleanup]);
    assert.deepEqual(both.errors, [primary, cleanup]);
    assert.equal(both.cause, primary);
});
