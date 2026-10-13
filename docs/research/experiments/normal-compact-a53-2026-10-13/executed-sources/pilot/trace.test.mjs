import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { EventEmitter } from 'node:events';
import { startFrameTrace } from './trace-capture.mjs';
const root = path.dirname(fileURLToPath(import.meta.url));
function fixture(options = {}) {
    const folder = fs.mkdtempSync(root + '/mock-trace-'),
        actions = [];
    let child;
    const io = {
        now: () => 0,
        exists: () => options.remoteExists ?? false,
        wait: () => new Promise((r) => setImmediate(r)),
        spawn: () => {
            actions.push('spawn');
            child = new EventEmitter();
            child.stdout = new EventEmitter();
            child.stderr = new EventEmitter();
            child.stdin = {
                end: () =>
                    setImmediate(() => {
                        if (options.spawnError)
                            child.emit(
                                'error',
                                Error('injected spawn failure')
                            );
                        else
                            child.stderr.emit(
                                'data',
                                Buffer.from(
                                    'Connected to the Perfetto traced service'
                                )
                            );
                    }),
            };
            child.kill = () => child.emit('close', 1, 'mock');
            return child;
        },
        pull: (_remote, local) => {
            actions.push('pull');
            if (options.pullError) throw Error('injected pull failure');
            fs.writeFileSync(local, Buffer.alloc(options.truncated ? 4 : 32));
        },
        remove: () => actions.push('remove'),
    };
    return {
        folder,
        actions,
        io,
        end: (code) => child.emit('close', code, null),
    };
}
test('new labels only; rejected labels/durations perform no I/O', async () => {
    for (const [label, durationMs] of [
        ['alignment-v1-a', 70000],
        ['../escape', 70000],
        ['normal-compact-witness-v1-reference', 30000],
    ]) {
        const f = fixture();
        await assert.rejects(startFrameTrace({ ...f, label, durationMs }));
        assert.deepEqual(f.actions, []);
    }
});
test('existing remote is never overwritten', async () => {
    const f = fixture({ remoteExists: true });
    await assert.rejects(
        startFrameTrace({
            ...f,
            label: 'normal-compact-witness-v1-reference',
            durationMs: 70000,
        })
    );
    assert.deepEqual(f.actions, []);
});
test('one successful capture finalizes once, preserving exact trace metadata', async () => {
    const f = fixture(),
        c = await startFrameTrace({
            ...f,
            label: 'normal-compact-witness-v1-candidate',
            durationMs: 70000,
        });
    f.end(0);
    const [a, b] = await Promise.all([c.finish(), c.finish()]);
    assert.deepEqual(a, b);
    assert.equal(a.bytes, 32);
    assert.deepEqual(f.actions, ['spawn', 'pull', 'remove']);
});
for (const option of ['spawnError', 'pullError', 'truncated']) {
    test(
        option + ' retains remote evidence, no deletion on failure',
        async () => {
            const f = fixture({ [option]: true });
            if (option === 'spawnError')
                await assert.rejects(
                    startFrameTrace({
                        ...f,
                        label: 'normal-compact-witness-v1-reference',
                        durationMs: 70000,
                    })
                );
            else {
                const c = await startFrameTrace({
                    ...f,
                    label: 'normal-compact-witness-v1-reference',
                    durationMs: 70000,
                });
                f.end(0);
                await assert.rejects(c.finish());
            }
            assert(!f.actions.includes('remove'));
            assert(
                fs.existsSync(
                    path.join(
                        f.folder,
                        'normal-compact-witness-v1-reference-capture.json'
                    )
                )
            );
        }
    );
}
