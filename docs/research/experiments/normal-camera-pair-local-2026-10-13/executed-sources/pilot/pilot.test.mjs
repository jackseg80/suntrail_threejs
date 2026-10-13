import test from 'node:test';
import assert from 'node:assert/strict';
import { runPilot, AUTHORIZATION } from './pilot.mjs';
import { complete2D, complete3D } from './content-fixture.mjs';
async function fixture(failing = []) {
    const calls = [];
    const three = await complete3D();
    let variant;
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
            'match2D',
            'prepare3D',
            'matchPrepared',
            'startTrace',
            'measure',
            'verifyAfter',
            'finishTrace',
            'matchCompleted',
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
                if (name === 'install') variant = args[0];
                if (name === 'admit2D') return complete2D();
                if (name === 'prepare3D' || name === 'verifyAfter') {
                    const v = structuredClone(three);
                    if (variant === 'candidate') {
                        v.scene.normal.bitmapTextures = 0;
                        v.scene.normal.rgTextures = 1;
                    }
                    return v;
                }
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
    return { io, calls, names: () => calls.map((c) => c.name) };
}
test('authorization absent or wrong: no operation', async () => {
    for (const token of [
        undefined,
        '--authorized-measurement-admission',
        '--authorized-normal-compact-witness-pilot',
        '--authorized-reference-3d-compact-content',
        'ok',
    ]) {
        const f = await fixture();
        await assert.rejects(runPilot(f.io, token), /authorization/);
        assert.deepEqual(f.calls, []);
    }
});

for (const stage of ['prepare3D', 'verifyAfter'])
    for (const variant of ['reference', 'candidate']) {
        test(
            'camera mismatch ' + stage + ' ' + variant + ' stops and restores',
            async () => {
                const f = await fixture();
                let installed;
                const install = f.io.install;
                f.io.install = async (v) => {
                    installed = v;
                    return install(v);
                };
                const original = f.io[stage];
                f.io[stage] = async (...args) => {
                    const value = await original(...args);
                    if (installed === variant) value.scene.pose.target[0]++;
                    return value;
                };
                const r = await runPilot(f.io, AUTHORIZATION);
                assert(!r.completed);
                assert.equal(r.failures.length, 1);
                assert.equal(
                    r.failures[0].phase,
                    variant +
                        (stage === 'prepare3D'
                            ? ':3d-controls'
                            : ':post-controls')
                );
                const windows = f.names().filter((n) => n === 'measure').length;
                assert.equal(
                    windows,
                    (variant === 'candidate' ? 1 : 0) +
                        (stage === 'verifyAfter' ? 1 : 0)
                );
                assert.equal(
                    f.names().filter((n) => n === 'restore').length,
                    1
                );
            }
        );
    }
test('candidate must use RG format before its window', async () => {
    const f = await fixture(),
        original = f.io.prepare3D;
    f.io.prepare3D = async (v) => {
        const x = await original(v);
        if (v === 'candidate') {
            x.scene.normal.bitmapTextures = 1;
            x.scene.normal.rgTextures = 0;
        }
        return x;
    };
    const r = await runPilot(f.io, AUTHORIZATION);
    assert(!r.completed);
    assert.equal(r.failures[0].phase, 'candidate:3d-controls');
    assert.equal(f.names().filter((n) => n === 'measure').length, 1);
});
test('inexact or missing restoration checks cannot complete the pair', async () => {
    for (const mutate of [
        (v) => (v.verification.settingsExact = false),
        (v) => delete v.verification.dataFilesExact,
        (v) => (v.verification.extra = true),
        (v) => (v.completed = false),
        (v) => v.failures.push('not restored'),
    ]) {
        const f = await fixture(),
            original = f.io.restore;
        f.io.restore = async () => {
            const v = await original();
            mutate(v);
            return v;
        };
        const r = await runPilot(f.io, AUTHORIZATION);
        assert(!r.completed);
        assert(r.failures.some((v) => v.phase === 'restoration'));
    }
});
test('two ordered windows, matching before candidate window, restore last', async () => {
    const f = await fixture(),
        result = await runPilot(f.io, AUTHORIZATION);
    assert.equal(result.completed, true);
    assert.deepEqual(
        f.calls.filter((c) => c.name === 'install').map((c) => c.args[0]),
        ['reference', 'candidate']
    );
    assert.deepEqual(
        f.calls.filter((c) => c.name === 'measure').map((c) => c.args),
        [[30000], [30000]]
    );
    const match = f.names().indexOf('matchPrepared');
    assert(match < f.names().lastIndexOf('startTrace'));
    assert.deepEqual(f.names().slice(-6), [
        'cancelClock',
        'unpin',
        'close',
        'drainTrace',
        'restore',
        'record',
    ]);
    for (const k of [
        'performanceQualified',
        'nativeAlignmentQualified',
        'memoryComparisonAdmitted',
        'presentedFramesCounted',
        'dataClear',
    ])
        assert.equal(result[k], false);
});
test('incomplete backups: no launch/install or unsafe disk restoration', async () => {
    const f = await fixture(['prepare']),
        result = await runPilot(f.io, AUTHORIZATION);
    assert.equal(result.completed, false);
    for (const name of ['captureSettings', 'install', 'restore', 'measure'])
        assert(!f.names().includes(name));
    assert(f.names().includes('verifyPreparation'));
});
for (const stage of [
    'captureSettings',
    'install',
    'open',
    'admit2D',
    'prepare3D',
    'startTrace',
    'measure',
    'verifyAfter',
    'finishTrace',
]) {
    test(stage + ' failure: stop, retain error, restore once', async () => {
        const f = await fixture([stage]),
            result = await runPilot(f.io, AUTHORIZATION);
        assert.equal(result.completed, false);
        assert.equal(
            result.failures[0].phase.split(':').at(-1),
            {
                captureSettings: 'incoming-settings',
                admit2D: '2d-residence',
                prepare3D: '3d-controls',
                startTrace: 'trace',
                measure: 'window',
                verifyAfter: 'post-controls',
                finishTrace: 'trace-analysis',
            }[stage] ?? stage
        );
        assert.equal(f.names().filter((n) => n === 'restore').length, 1);
        assert(f.names().includes('cancelClock'));
        assert(f.names().includes('drainTrace'));
        assert(f.calls.filter((c) => c.name === 'install').length <= 1);
    });
}
for (const stage of ['match2D', 'matchPrepared']) {
    test(stage + ' rejects candidate before its trace/window', async () => {
        const f = await fixture([stage]),
            result = await runPilot(f.io, AUTHORIZATION);
        assert.equal(result.completed, false);
        assert.equal(f.names().filter((n) => n === 'measure').length, 1);
        assert.equal(f.names().filter((n) => n === 'startTrace').length, 1);
        assert.equal(result.results.length, 1);
        assert(f.names().includes('restore'));
    });
}
test('all cleanup errors: continue, preserve every failure, never claim restored', async () => {
    const names = ['cancelClock', 'unpin', 'close', 'drainTrace', 'restore'];
    const f = await fixture(names),
        result = await runPilot(f.io, AUTHORIZATION);
    assert.equal(result.completed, false);
    assert.equal(result.restoration, undefined);
    assert.deepEqual(
        result.failures.map((v) => v.phase),
        [
            'cleanup:clock',
            'cleanup:fixed-view',
            'cleanup:connection',
            'cleanup:trace',
            'restoration',
        ]
    );
    assert(f.names().includes('record'));
});
test('evidence write failure occurs after restoration and is retained in return', async () => {
    const f = await fixture(['record']),
        result = await runPilot(f.io, AUTHORIZATION);
    assert.equal(result.completed, false);
    assert(f.names().indexOf('restore') < f.names().indexOf('record'));
    assert.equal(result.failures.at(-1).phase, 'record');
});
