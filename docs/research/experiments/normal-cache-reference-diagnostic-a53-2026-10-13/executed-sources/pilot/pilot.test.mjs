import test from 'node:test';
import assert from 'node:assert/strict';
import { runPilot, AUTHORIZATION, requireComplete2D } from './pilot.mjs';
import { raw } from './fixture.mjs';
import { decodeSnapshot } from '../../normal-capture-local-2026-10-13/decode.mjs';
function complete() {
    return {
        samples: [1, 501, 1001].map((t) => decodeSnapshot(raw(t))),
        fullObservations: 3,
        elapsedMs: 1001,
        maxFullMs: 1,
        captures: [1, 2, 3].map(() => ({
            decoded: true,
            canonicalizationHostMs: 0.1,
        })),
    };
}
function fixture(failing = []) {
    const calls = [];
    const io = Object.fromEntries(
        [
            'prepare',
            'captureSettings',
            'detach',
            'guard',
            'restoreBaseline',
            'install',
            'open',
            'admit2D',
            'cancelClock',
            'unpin',
            'close',
            'drainTrace',
            'restore',
            'verifyPreparation',
            'record',
        ].map((name) => [
            name,
            async (...args) => {
                calls.push({ name, args });
                if (failing.includes(name)) throw Error('Injected ' + name);
                if (name === 'admit2D') return complete();
                if (name === 'restore')
                    return {
                        completed: true,
                        failures: [],
                        verification: {
                            packagesExact: true,
                            settingsExact: true,
                            dataFilesExact: true,
                            forwardsExact: true,
                            workspacesExact: true,
                            diagnosticStopped: true,
                        },
                    };
                return { name, args };
            },
        ])
    );
    for (const name of [
        'prepare3D',
        'startTrace',
        'measure',
        'finishTrace',
        'matchPrepared',
    ])
        io[name] = () => {
            throw Error('Unexpected ' + name);
        };
    return { io, calls, names: () => calls.map((c) => c.name) };
}
test('new explicit authorization required before any operation', async () => {
    for (const token of [
        undefined,
        'ok',
        '--authorized-normal-compact-witness-pilot',
    ]) {
        const f = fixture();
        await assert.rejects(runPilot(f.io, token), /authorization/);
        assert.deepEqual(f.calls, []);
    }
});
test('reference only, one complete 2D collection, restoration last', async () => {
    const f = fixture(),
        r = await runPilot(f.io, AUTHORIZATION);
    assert(r.completed);
    assert.deepEqual(
        f.calls.filter((c) => c.name === 'install').map((c) => c.args),
        [['reference']]
    );
    assert.equal(f.names().filter((n) => n === 'admit2D').length, 1);
    assert.deepEqual(f.names().slice(-6), [
        'cancelClock',
        'unpin',
        'close',
        'drainTrace',
        'restore',
        'record',
    ]);
    for (const name of [
        'candidateInstalled',
        'threeDReached',
        'newTrace',
        'contentFingerprintReached',
        'performanceQualified',
        'memoryComparisonAdmitted',
        'methodAdmission',
        'dataClear',
    ])
        assert.equal(r[name], false);
});
test('incomplete backup prevents install or disk restoration', async () => {
    const f = fixture(['prepare']),
        r = await runPilot(f.io, AUTHORIZATION);
    assert(!r.completed);
    assert(!f.names().includes('install'));
    assert(!f.names().includes('restore'));
    assert(f.names().includes('verifyPreparation'));
});
for (const stage of [
    'captureSettings',
    'restoreBaseline',
    'install',
    'open',
    'admit2D',
])
    test(stage + ' failure restores exactly once without retry', async () => {
        const f = fixture([stage]),
            r = await runPilot(f.io, AUTHORIZATION);
        assert(!r.completed);
        assert.equal(r.failures.length, 1);
        assert.equal(f.names().filter((n) => n === 'restore').length, 1);
        assert(f.names().filter((n) => n === 'install').length <= 1);
        assert(!f.names().includes('prepare3D'));
    });
test('independent cleanup preserves all failures and still restores', async () => {
    const f = fixture([
            'admit2D',
            'cancelClock',
            'unpin',
            'close',
            'drainTrace',
        ]),
        r = await runPilot(f.io, AUTHORIZATION);
    assert.equal(r.failures.length, 5);
    assert(f.names().includes('restore'));
    assert.equal(f.names().filter((n) => n === 'admit2D').length, 1);
});
test('partial or failed restoration cannot complete diagnostic', async () => {
    for (const change of [
        (r) => (r.completed = false),
        (r) => (r.verification.settingsExact = false),
        (r) => delete r.verification.diagnosticStopped,
    ]) {
        const f = fixture(),
            original = f.io.restore;
        f.io.restore = async () => {
            const r = await original();
            change(r);
            return r;
        };
        const r = await runPilot(f.io, AUTHORIZATION);
        assert(!r.completed);
        assert(r.failures.some((e) => e.phase === 'restoration'));
    }
});
test('failed evidence write never prevents restoration', async () => {
    const f = fixture(['record']),
        r = await runPilot(f.io, AUTHORIZATION);
    assert(!r.completed);
    assert(f.names().indexOf('restore') < f.names().indexOf('record'));
    assert.equal(r.failures.at(-1).phase, 'record');
});
test('incomplete, expensive, 3D or invalid canonical observations rejected', () => {
    const mutations = [
        (r) => (r.fullObservations = 2),
        (r) => r.samples.pop(),
        (r) => (r.samples[0].profile.mode2D = false),
        (r) => (r.samples[0].observerMs = 5.01),
        (r) => (r.elapsedMs = 60000),
        (r) => (r.maxFullMs = 5.01),
        (r) => (r.captures[0].decoded = false),
        (r) => (r.captures[0].canonicalizationHostMs = -1),
        (r) => r.samples[1].cache.lru.reverse(),
        (r) => r.samples[0].workers.pending++,
    ];
    mutations[8] = (r) => (r.samples[1].cache.entries[0].key = 'different');
    for (const mutate of mutations) {
        const r = complete();
        mutate(r);
        assert.throws(() => requireComplete2D(r));
    }
    assert(requireComplete2D(complete()).residenceMatched);
});
test('natural extra observations during stabilization keep the existing collection contract', () => {
    const value = complete();
    value.fullObservations = 4;
    value.captures.push({ decoded: true, canonicalizationHostMs: 0.1 });
    assert(requireComplete2D(value).residenceMatched);
});
