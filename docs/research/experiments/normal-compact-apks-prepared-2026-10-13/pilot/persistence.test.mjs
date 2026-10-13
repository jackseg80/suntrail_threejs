import test from 'node:test';
import assert from 'node:assert/strict';
import { createNativeIO } from './native.mjs';
async function setup({ coverageFails = false, recordFails = false } = {}) {
    const events = [],
        stable = {
            samples: [],
            fullObservations: 3,
            captures: [{ canonicalizationHostMs: 1, decoded: true }],
        },
        cover = {
            admitted: !coverageFails,
            ratio: coverageFails ? 0.8 : 1,
            elapsedMs: 1,
        };
    globalThis.localStorage = {};
    globalThis.window = {
        __normalDiagnostic: {
            state: {
                originTile: { x: 1, y: 1, z: 14 },
                simDate: null,
                isSunAnimating: false,
            },
        },
        __normalFixedView: { apply() {}, stop() {} },
        __residencyDiagnostic: {
            clock: { cancel: () => ({ cancelled: false }) },
        },
    };
    const page = {
        waitForFunction: async () => {},
        evaluate: async (fn, arg) => {
            if (typeof fn === 'function' && fn.name === 'startFixedView')
                return;
            return fn(arg);
        },
    };
    const io = await createNativeIO(
        {
            guard() {},
            connect: async () => ({ page }),
            close: async () => {},
            record(name, value) {
                events.push({ name, value });
                if (recordFails && name.endsWith('-3d-residence'))
                    throw Error('Persistence failed');
            },
        },
        {
            enter3D: async () => ({ ok: true }),
            settle3D: async () => stable,
            coverage: async () => {
                events.push('coverage');
                return cover;
            },
            fingerprint: async () => {
                events.push('fingerprint');
                throw Error('Content failure');
            },
        }
    );
    await io.captureSettings();
    return { io, events, stable, cover };
}
test('actual adapter persists residence and coverage before a failed fingerprint', async () => {
    const f = await setup();
    await assert.rejects(f.io.prepare3D(), /Content failure/);
    const rows = f.events.filter((e) => typeof e === 'object');
    assert(
        rows.some(
            (r) => r.name.endsWith('-3d-residence') && r.value === f.stable
        )
    );
    assert(
        rows.some(
            (r) =>
                r.name.endsWith('-coverage-before-content') &&
                r.value === f.cover
        )
    );
    assert(
        f.events.findIndex((e) => e?.name?.endsWith('-3d-residence')) <
            f.events.indexOf('coverage')
    );
    assert(
        f.events.findIndex((e) =>
            e?.name?.endsWith('-coverage-before-content')
        ) < f.events.indexOf('fingerprint')
    );
    await f.io.close();
});
test('rejected coverage is recorded and prevents fingerprint', async () => {
    const f = await setup({ coverageFails: true });
    await assert.rejects(f.io.prepare3D(), /coverage failed/);
    assert(f.events.some((e) => e?.name?.endsWith('-coverage-before-content')));
    assert(!f.events.includes('fingerprint'));
    await f.io.close();
});
test('failure to persist residence aborts before coverage and fingerprint', async () => {
    const f = await setup({ recordFails: true });
    await assert.rejects(f.io.prepare3D(), /Persistence failed/);
    assert(!f.events.includes('coverage'));
    assert(!f.events.includes('fingerprint'));
    await f.io.close();
});
