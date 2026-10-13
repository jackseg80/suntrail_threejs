import test from 'node:test';
import assert from 'node:assert/strict';
import { createCaptureReaders } from './capture-readers.mjs';
import { instrumentedSnapshot } from './snapshot.mjs';
import { input } from './fixture.mjs';
import { corpus } from '../normal-manifest-local-2026-10-12/corpus.mjs';
const setup = (raw) => {
    const records = [];
    let time = 0;
    globalThis.window = { __residencyDiagnostic: { snapshot: () => raw } };
    const reader = createCaptureReaders({
        evaluate: async (fn) => fn(),
        record: async (name, value) => records.push({ name, value }),
        now: () => time++,
    });
    return { reader, records };
};
test('actual inert host reader reconstructs dense CPU snapshot and preserves raw receipt', async () => {
    const raw = instrumentedSnapshot(input(corpus(65), 'dense'), () => 1),
        { reader, records } = setup(raw);
    try {
        const value = await reader.residence();
        assert.equal(value.schema, 1);
        assert.equal(value.cache.entries.length, 65);
        assert.equal(records.length, 1);
        assert.equal(records[0].value.raw.schema, 3);
        assert.equal(records[0].value.decoded, true);
        assert.equal(records[0].value.nativeSerializationCostQualified, false);
    } finally {
        delete globalThis.window;
    }
});
test('4MiB host transport guard rejects over budget before any partial admission', async () => {
    for (const extra of [0, 1]) {
        const raw = instrumentedSnapshot(input(corpus(1), 'dense'), () => 1),
            initial = Buffer.byteLength(JSON.stringify(raw));
        raw.profile.source += 'x'.repeat(4 * 1024 * 1024 - initial + extra);
        const { reader, records } = setup(raw);
        try {
            if (extra) await assert.rejects(reader.residence(), /4MiB bound/);
            else assert.equal((await reader.residence()).schema, 1);
            assert.equal(records.length, 1);
            assert.equal(
                records[0].value.transportBytes,
                4 * 1024 * 1024 + extra
            );
            assert.equal(records[0].value.decoded, extra === 0);
        } finally {
            delete globalThis.window;
        }
    }
});
test('legacy CPU snapshot is rejected by this reader and malformed tags never canonicalize', async () => {
    for (const alter of [
        (raw) => (raw.schema = 2),
        (raw) => (raw.cache.entries[3] = 8),
    ]) {
        const raw = instrumentedSnapshot(input(corpus(1), 'dense'), () => 1);
        alter(raw);
        const { reader, records } = setup(raw);
        try {
            await assert.rejects(reader.residence());
            assert.equal(records[0].value.decoded, false);
            assert(records[0].value.failure);
        } finally {
            delete globalThis.window;
        }
    }
});
