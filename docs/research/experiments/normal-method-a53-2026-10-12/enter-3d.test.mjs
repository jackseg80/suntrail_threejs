/* global window */
import test from 'node:test';
import assert from 'node:assert/strict';
import { enter3D } from './enter-3d.mjs';
globalThis.window = {};
function fixture(is2D) {
    const s = {
        IS_2D_MODE: is2D,
        isFlyingTo: false,
        isUserInteracting: false,
        ZOOM: 14,
        isProcessingTiles: false,
    };
    window.__normalDiagnostic = { state: s, activeTiles: new Map() };
    let clicks = 0;
    const rows = [];
    return {
        s,
        rows,
        get clicks() {
            return clicks;
        },
        page: {
            evaluate: (fn) => fn(),
            waitForFunction: (fn) => {
                if (!fn()) throw Error('Guard timeout');
            },
            locator: () => ({
                click: () => {
                    clicks++;
                    s.IS_2D_MODE = false;
                },
            }),
        },
        record: (name, value) => rows.push({ name, value }),
    };
}
test('2D enters 3D through the existing UI', async () => {
    const f = fixture(true);
    const r = await enter3D(f.page, f.record);
    assert.equal(f.clicks, 1);
    assert.equal(r.is2D, false);
    assert.equal(f.rows.at(-1).name, 'final-3d-guard');
});
test('already-3D view is never toggled back to 2D', async () => {
    const f = fixture(false);
    await enter3D(f.page, f.record);
    assert.equal(f.clicks, 0);
});
test('flying and gesture guards retain their actual failure state', async () => {
    for (const field of ['isFlyingTo', 'isUserInteracting']) {
        const f = fixture(true);
        f.s[field] = true;
        await assert.rejects(enter3D(f.page, f.record));
        assert.equal(f.clicks, 0);
        assert.equal(f.rows.at(-1).name, 'failed-3d-guard');
        assert(
            f.rows.at(-1).value[
                field === 'isFlyingTo' ? 'flying' : 'interacting'
            ]
        );
    }
});
test('both waits and the UI click share the original deadline', async () => {
    const f = fixture(true),
        timeouts = [];
    let n = 0;
    f.page.waitForFunction = (_fn, _args, options) =>
        timeouts.push(options.timeout);
    f.page.locator = () => ({
        click: (options) => {
            timeouts.push(options.timeout);
            f.s.IS_2D_MODE = false;
        },
    });
    await enter3D(f.page, f.record, () => [0, 1000, 2000, 3000, 4000][n++]);
    assert.deepEqual(timeouts, [29000, 28000, 27000]);
});
