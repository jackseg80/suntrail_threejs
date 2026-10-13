import test from 'node:test';
import assert from 'node:assert/strict';
import { runPilot, AUTHORIZATION } from './pilot.mjs';
import { requireComplete3D } from './content-gate.mjs';
import { complete2D, complete3D } from './content-fixture.mjs';
async function fixture(failing = []) {
    const calls = [],
        three = await complete3D();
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
            'prepare3D',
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
                if (name === 'admit2D') return complete2D();
                if (name === 'prepare3D') return three;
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
        'startTrace',
        'measure',
        'finishTrace',
        'matchPrepared',
    ])
        io[name] = () => {
            throw Error('Unexpected ' + name);
        };
    return { io, calls, three, names: () => calls.map((c) => c.name) };
}
test('old 2D and full-pair authorizations do not launch this new diagnostic', async () => {
    for (const token of [
        undefined,
        'ok',
        '--authorized-cache-counts-reference-2d',
        '--authorized-normal-compact-witness-pilot',
    ]) {
        const f = await fixture();
        await assert.rejects(runPilot(f.io, token), /authorization/);
        assert.deepEqual(f.calls, []);
    }
});
test('one reference install, admitted 2D then 3D/content and exact restoration', async () => {
    const f = await fixture(),
        r = await runPilot(f.io, AUTHORIZATION);
    assert(r.completed);
    assert.equal(r.threeDStarted, true);
    assert.equal(r.contentFingerprintAdmitted, true);
    assert.deepEqual(
        f.calls.filter((c) => c.name === 'install').map((c) => c.args),
        [['reference']]
    );
    assert(f.names().indexOf('admit2D') < f.names().indexOf('prepare3D'));
    assert.deepEqual(f.names().slice(-6), [
        'cancelClock',
        'unpin',
        'close',
        'drainTrace',
        'restore',
        'record',
    ]);
    for (const k of [
        'candidateInstalled',
        'newTrace',
        'performanceQualified',
        'methodAdmission',
        'memoryComparisonAdmitted',
        'dataClear',
    ])
        assert.equal(r[k], false);
});
test('backup failure prevents install and unsafe disk restoration', async () => {
    const f = await fixture(['prepare']),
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
    'prepare3D',
])
    test(stage + ' failure stops and restores once', async () => {
        const f = await fixture([stage]),
            r = await runPilot(f.io, AUTHORIZATION);
        assert(!r.completed);
        assert.equal(r.failures.length, 1);
        assert.equal(f.names().filter((n) => n === 'restore').length, 1);
        assert(f.names().filter((n) => n === 'install').length <= 1);
        if (stage === 'admit2D') assert(!f.names().includes('prepare3D'));
        assert.equal(r.contentFingerprintAdmitted, false);
    });
test('failed 3D gate does not admit returned partial data', async () => {
    const f = await fixture();
    f.three.fingerprint.complete = false;
    const r = await runPilot(f.io, AUTHORIZATION);
    assert(!r.completed);
    assert.equal(r.prepared, undefined);
    assert.equal(r.contentFingerprintAdmitted, false);
    assert(f.names().includes('restore'));
});
test('independent cleanup preserves every error and restores', async () => {
    const f = await fixture([
            'prepare3D',
            'cancelClock',
            'unpin',
            'close',
            'drainTrace',
        ]),
        r = await runPilot(f.io, AUTHORIZATION);
    assert.equal(r.failures.length, 5);
    assert(f.names().includes('restore'));
    assert.equal(f.names().filter((n) => n === 'prepare3D').length, 1);
});
test('inexact restoration and evidence failure cannot complete diagnostic', async () => {
    for (const stage of ['record', 'restore']) {
        const f = await fixture([stage]),
            r = await runPilot(f.io, AUTHORIZATION);
        assert(!r.completed);
        assert(f.names().includes('restore'));
    }
    const f = await fixture(),
        original = f.io.restore;
    f.io.restore = async () => {
        const r = await original();
        r.verification.settingsExact = false;
        return r;
    };
    assert.equal((await runPilot(f.io, AUTHORIZATION)).completed, false);
});
test('complete reference content validates without claiming native performance', async () => {
    const r = requireComplete3D(await complete3D());
    assert(r.contentMatched && r.residenceMatched && r.coverageAdmitted);
    assert.equal(r.methodAdmission, false);
    assert.equal(r.performanceQualified, false);
});
test('coverage, camera, shared residence and reference format changes fail closed', async () => {
    for (const mutate of [
        (v) => (v.coverage.ratio = 0.94),
        (v) => (v.coverage.elapsedMs = 1500.01),
        (v) => (v.coverage.actualDrawingBuffer = false),
        (v) => v.coverage.validPixels--,
        (v) => (v.coverage.uncoveredPixels = 1),
        (v) => (v.scene.pose = { changed: true }),
        (v) => (v.scene.profile.mode2D = true),
        (v) => (v.scene.normal.rgTextures = 1),
        (v) => (v.scene.observation.rejected = 1),
        (v) => (v.samples[1].workers.pending = 1),
        (v) => (v.settle.maxFullMs = 5.01),
    ]) {
        const value = await complete3D();
        mutate(value);
        assert.throws(() => requireComplete3D(value));
    }
});
test('old/partial hashes, owner classes and mutations are never admitted', async () => {
    for (const mutate of [
        (v) => delete v.fingerprint.mutableWitnessRepresentation,
        (v) => (v.fingerprint.complete = false),
        (v) => (v.fingerprint.entries = []),
        (v) => (v.fingerprint.entries[0].elev.sha256 = 'bad'),
        (v) => (v.fingerprint.rasterOwners[0].kind = 'html-canvas'),
        (v) => v.fingerprint.after.profile.zoom++,
        (v) => (v.fingerprint.nativeQualified = true),
    ]) {
        const value = await complete3D();
        mutate(value);
        assert.throws(() => requireComplete3D(value));
    }
});
test('compact counters, 384MiB, 4MiB and 30s remain bounded', async () => {
    for (const mutate of [
        (v) => (v.fingerprint.hashedBytes = 384 * 1024 * 1024 + 1),
        (v) => (v.fingerprint.mutableWitnessBytes = 4 * 1024 * 1024 + 1),
        (v) => (v.fingerprint.mutableCanvasRechecks = 481),
        (v) => (v.fingerprint.mutableVerificationBytes = 384 * 1024 * 1024 + 1),
        (v) => (v.fingerprint.mutableSyncHashMs = -1),
        (v) => (v.fingerprint.elapsedMs = 30001),
        (v) => (v.fingerprint.hashedResources = 641),
    ]) {
        const value = await complete3D();
        mutate(value);
        assert.throws(() => requireComplete3D(value));
    }
});
test('real compact helper counters for a simulated mutable canvas pass the host gate', async () => {
    const previous = globalThis.HTMLCanvasElement;
    class Canvas {
        width = 2;
        height = 2;
    }
    globalThis.HTMLCanvasElement = Canvas;
    try {
        const value = await complete3D(new Canvas());
        assert(requireComplete3D(value).contentMatched);
        assert.equal(value.fingerprint.mutableCanvasRechecks, 1);
        assert.equal(value.fingerprint.mutableWitnessBytes, 32);
        assert.equal(value.fingerprint.mutableVerificationBytes, 16);
        assert.equal(value.fingerprint.hashedBytes, 32);
        for (const mutate of [
            (f) => (f.mutableWitnessBytes = 0),
            (f) => (f.mutableCanvasRechecks = 0),
            (f) => (f.mutableVerificationBytes = 17),
        ]) {
            const copy = structuredClone(value);
            mutate(copy.fingerprint);
            assert.throws(() => requireComplete3D(copy));
        }
    } finally {
        if (previous === undefined) delete globalThis.HTMLCanvasElement;
        else globalThis.HTMLCanvasElement = previous;
    }
});
