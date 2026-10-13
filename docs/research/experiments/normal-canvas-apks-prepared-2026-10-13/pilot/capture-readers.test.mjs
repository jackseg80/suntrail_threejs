import test from 'node:test';
import assert from 'node:assert/strict';
import { createCaptureReaders } from './capture-readers.mjs';
import { raw } from './fixture.mjs';
function setup(value = raw(), custom = {}) {
    let t = 0;
    const records = [];
    const io = createCaptureReaders({
        evaluate: async () => value,
        record: (name, receipt) => records.push({ name, receipt }),
        now: () => t++,
        ...custom,
    });
    return { io, records };
}
test('residence converts schema 2 to 1 and records raw capture plus separate transfer/host costs', async () => {
    const f = setup(),
        s = await f.io.residence(),
        r = f.records[0].receipt;
    assert.equal(s.schema, 1);
    assert.equal(r.raw.schema, 2);
    assert.equal(r.remoteRoundTripHostMs, 1);
    assert.equal(r.jsonSizeHostMs, 1);
    assert.equal(r.hostDecodeMs, 1);
    assert(r.transportBytes > 100);
    assert.equal(r.nativeSerializationCostQualified, false);
    assert.equal(s.observerMs, 1);
});
test('raw reader leaves canonicalization to shared-deadline collector and records no decoded cost', async () => {
    const f = setup(),
        s = await f.io.raw(),
        r = f.records[0].receipt;
    assert.equal(s.schema, 2);
    assert.equal(r.decoded, false);
    assert.equal(r.hostDecodeMs, null);
});
test('fingerprint converts both complete raw states before existing host content gate', async () => {
    const value = {
        schema: 1,
        complete: true,
        performanceWindow: false,
        nativeQualified: false,
        before: raw(),
        after: raw(2),
        entries: [],
    };
    const f = setup(value),
        s = await f.io.fingerprint();
    assert.equal(s.before.schema, 1);
    assert.equal(s.after.schema, 1);
    assert.equal(f.records[0].receipt.raw.before.schema, 2);
});
test('legacy snapshot and costly capture abort and retain failed evidence once', async () => {
    for (const value of [
        { ...raw(), schema: 1 },
        { ...raw(), observerMs: 5.1 },
    ]) {
        const f = setup(value);
        await assert.rejects(f.io.residence(), /transport/);
        assert.equal(f.records.length, 1);
        assert.equal(f.records[0].receipt.decoded, false);
        assert.equal(f.records[0].receipt.raw.observerMs, value.observerMs);
    }
});
test('payload and monotonic clock bounds fail closed with evidence', async () => {
    const large = { ...raw(), extra: 'x'.repeat(4 * 1024 * 1024) },
        f = setup(large);
    await assert.rejects(f.io.raw(), /4MiB/);
    assert.equal(f.records.length, 1);
    let t = 4;
    const c = setup(raw(), { now: () => t-- });
    await assert.rejects(c.io.residence(), /clock/);
});
test('transport and evidence failures are both preserved', async () => {
    const f = setup(raw(), {
        evaluate: async () => {
            throw Error('remote broken');
        },
        record: () => {
            throw Error('record broken');
        },
    });
    await assert.rejects(
        f.io.raw(),
        (e) => e instanceof AggregateError && e.errors.length === 2
    );
});
