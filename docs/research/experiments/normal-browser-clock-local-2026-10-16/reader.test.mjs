import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BrowserClockReader, Evidence, validateRequest } from './reader.mjs';
import { fixture, expected } from './fixture.mjs';
import { collectAnchors } from '../normal-window-local-2026-10-12/collector.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
async function run(action) {
    const server = await fixture(),
        dir = fs.mkdtempSync(path.join(root, 'test-'));
    const evidence = new Evidence(path.join(dir, 'evidence'));
    const reader = new BrowserClockReader({
        endpoint: server.endpoint,
        expected,
        evidence,
    });
    try {
        await action({ server, evidence, reader });
    } finally {
        reader.close();
        await server.close();
        const resolved = path.resolve(dir);
        assert(
            resolved.startsWith(root + path.sep) &&
                path.basename(resolved).startsWith('test-')
        );
        fs.rmSync(resolved, { recursive: true });
    }
}

test('exact context and monotonic sample, raw evidence, one host identity', async () => {
    await run(async ({ reader, server, evidence }) => {
        await reader.open();
        assert.equal((await reader.read()).nowMs, 100);
        server.state.nowMs = 101;
        assert.equal((await reader.read()).nowMs, 101);
        const receipt = JSON.parse(
            fs.readFileSync(path.join(evidence.folder, 'read-2-receipt.json'))
        );
        assert.equal(receipt.hostClockId, reader.host.hostClockId);
        assert.equal(receipt.physicalClockBoundsQualified, false);
        assert.equal(receipt.nativeExecutionReady, false);
        assert(BigInt(receipt.endNs) >= BigInt(receipt.startNs));
        assert(
            fs
                .readdirSync(evidence.folder)
                .some((f) => f.endsWith('-receive.json'))
        );
    });
});

test('old anchor collector consumes the reader without changing host clocks', async () => {
    await run(async ({ reader }) => {
        await reader.open();
        const rows = [];
        for (const phase of ['before', 'after'])
            rows.push(
                ...(await collectAnchors({
                    phase,
                    hostClockId: reader.host.hostClockId,
                    epoch: expected.epoch,
                    bootId: 'synthetic-boot',
                    io: {
                        hostNowNs: reader.host.hostNowNs,
                        readBrowser: () => reader.read(),
                        readBoot: async () => ({
                            bootId: 'synthetic-boot',
                            raw: '1.00 2.00',
                        }),
                    },
                }))
            );
        assert.equal(rows.length, 8);
        assert(rows.every((r) => r.hostClockId === reader.host.hostClockId));
    });
});

test('target endpoints and document identities refused before connection', () => {
    const endpoint = 'ws://127.0.0.1:32100/devtools/page/fixture-target';
    for (const bad of [
        'ws://example.com:32100/devtools/page/x',
        'ws://localhost:32100/devtools/page/x',
        'ws://127.0.0.1:32100/devtools/browser/x',
        endpoint + '?x=1',
    ])
        assert.throws(() => validateRequest(bad, expected));
    for (const url of [
        'https://example.com/?mode=test',
        'http://127.0.0.1/',
        expected.url + '#x',
    ])
        assert.throws(() => validateRequest(endpoint, { ...expected, url }));
    assert.throws(() => validateRequest(endpoint, { ...expected, epoch: '' }));
});

test('wrong default context rejected before any evaluation', async () => {
    await run(async ({ reader, server }) => {
        server.state.uniqueId = 'another-context';
        await assert.rejects(reader.open(), /context unavailable/);
        assert.equal(server.state.evaluates, 0);
    });
});

test('navigation URL and epoch drift, backward samples and bad types stop without retry', async () => {
    for (const behavior of [
        'url',
        'epoch',
        'backward',
        'extra',
        'wrong-domain',
        'wrong-type',
    ]) {
        await run(async ({ reader, server }) => {
            await reader.open();
            await reader.read();
            if (behavior === 'url') server.state.url += '&different=1';
            else if (behavior === 'epoch') server.state.epoch = 'new';
            else if (behavior === 'backward') server.state.nowMs = 99;
            else server.state.behavior = behavior;
            await assert.rejects(reader.read());
            const count = server.state.evaluates;
            await assert.rejects(reader.read());
            assert.equal(server.state.evaluates, count);
        });
    }
});

test('missing response times out and closes the owned connection', async () => {
    await run(async ({ reader, server, evidence }) => {
        await reader.open();
        server.state.behavior = 'hang';
        await assert.rejects(reader.read(), /deadline/);
        assert.equal(reader.state, 'failed');
        assert(
            fs.existsSync(path.join(evidence.folder, 'read-1-refusal.json'))
        );
        await assert.rejects(reader.read());
    });
});

test('oversize, binary, unknown id, destroyed context, CDP and evaluation errors refused', async () => {
    for (const behavior of [
        'oversize',
        'binary',
        'unknown-id',
        'destroy',
        'error',
        'exception',
    ]) {
        await run(async ({ reader, server }) => {
            await reader.open();
            server.state.behavior = behavior;
            await assert.rejects(reader.read());
            assert.equal(reader.state, 'failed');
        });
    }
});

test('sink failure stops all further sends and preserves both errors', async () => {
    await run(async ({ reader, evidence, server }) => {
        await reader.open();
        evidence.write = () => {
            throw new Error('synthetic disk failure');
        };
        await assert.rejects(reader.read(), AggregateError);
        assert.equal(reader.state, 'failed');
        assert.equal(server.state.evaluates, 0);
    });
});

test('receipt failure latches the reader after sample validation', async () => {
    await run(async ({ reader, evidence }) => {
        await reader.open();
        const save = evidence.write.bind(evidence);
        evidence.write = (name, value) => {
            if (name.endsWith('-receipt.json'))
                throw new Error('synthetic receipt failure');
            return save(name, value);
        };
        await assert.rejects(reader.read(), /receipt failure/);
        assert.equal(reader.state, 'failed');
    });
});

test('arbitrary CDP commands and concurrent reads are refused', async () => {
    await run(async ({ reader, server }) => {
        await reader.open();
        await assert.rejects(
            reader.request('Page.navigate', { url: expected.url })
        );
        assert.equal(server.state.evaluates, 0);
    });
    await run(async ({ reader }) => {
        await reader.open();
        const result = await Promise.allSettled([reader.read(), reader.read()]);
        assert(result.every((r) => r.status === 'rejected'));
        assert.equal(reader.state, 'failed');
    });
});

test('slow synchronous receipt persistence cannot admit a sample after the budget', async () => {
    await run(async ({ reader, evidence }) => {
        await reader.open();
        const write = evidence.write.bind(evidence);
        evidence.write = (name, value) => {
            if (name.endsWith('-receipt.json'))
                Atomics.wait(
                    new Int32Array(new SharedArrayBuffer(4)),
                    0,
                    0,
                    260
                );
            return write(name, value);
        };
        await assert.rejects(reader.read(), /persistence exceeded/);
        assert.equal(reader.state, 'failed');
        assert(
            fs.existsSync(
                path.join(evidence.folder, 'read-1-post-refusal.json')
            )
        );
    });
});

test('existing evidence and byte overflow cannot overwrite original files', () => {
    const dir = fs.mkdtempSync(path.join(root, 'test-'));
    try {
        const store = new Evidence(path.join(dir, 'evidence'));
        store.write('kept.json', { original: true });
        assert.throws(() => store.write('kept.json', { replacement: true }));
        assert.deepEqual(
            JSON.parse(fs.readFileSync(path.join(store.folder, 'kept.json'))),
            { original: true }
        );
        assert.throws(() => new Evidence(store.folder));
        const overflow = new Evidence(path.join(dir, 'overflow'));
        assert.throws(() => overflow.write('large.json', 'x'.repeat(32769)));
    } finally {
        assert(path.resolve(dir).startsWith(root + path.sep));
        fs.rmSync(dir, { recursive: true });
    }
});
