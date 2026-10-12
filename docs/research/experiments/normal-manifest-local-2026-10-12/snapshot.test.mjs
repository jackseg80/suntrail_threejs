import test from 'node:test';
import assert from 'node:assert/strict';
import { instrumentedSnapshot as previous } from '../normal-readiness-local-2026-10-12/runtime.mjs';
import { instrumentedSnapshot } from './snapshot.mjs';
import { cacheManifest } from './manifest.mjs';
import { corpus } from './corpus.mjs';
function input(count = 65, activeCount = 45) {
    const c = corpus(count),
        keys = [...c.map.keys()];
    return {
        cache: () => cacheManifest(c.map.entries(), c.pinned),
        active: new Map(
            Array.from({ length: activeCount }, (_, i) => [
                't' + i,
                {
                    key: 't' + i,
                    cacheKey: keys[i % keys.length],
                    status: 'loaded',
                    zoom: 14,
                },
            ])
        ),
        fading: new Map(),
        state: {
            IS_2D_MODE: true,
            isProcessingTiles: false,
            originTile: { x: 1, y: 2, z: 14 },
        },
        queue: () => ({
            loadKeys: [],
            buildKeys: [],
            loading: 0,
            processingLoad: false,
            processingBuild: false,
        }),
        workers: () => ({
            tasks: 0,
            pending: 0,
            inFlight: 0,
            dispatched: 0,
            busyWorkers: 0,
        }),
        prefetch: () => [],
    };
}
test('snapshot schema remains byte-identical for empty, single, 45,60,128 tile sets', () => {
    for (const n of [0, 1, 45, 60, 128]) {
        const i = input(160, n);
        assert.deepEqual(
            instrumentedSnapshot(i, () => 1),
            previous(i, () => 1)
        );
    }
});
test('seven phase durations and total over-budget error equal the previous measured helper', () => {
    const i = input();
    const errors = [];
    for (const fn of [previous, instrumentedSnapshot]) {
        let now = 0;
        try {
            fn(i, () => now++);
        } catch (e) {
            errors.push(e);
        }
    }
    assert.equal(errors.length, 2);
    assert.deepEqual(errors[0].details, errors[1].details);
    assert.equal(errors[1].details.elapsedMs, 7);
});
test('reader errors at each of the seven phases keep exact measured-prefix evidence', () => {
    for (const phase of [
        'cache',
        'active',
        'fading',
        'queue',
        'workers',
        'prefetch',
        'metadata',
    ]) {
        const i = input();
        const fail = () => {
            throw Error('controlled-reader-error');
        };
        if (['cache', 'queue', 'workers', 'prefetch'].includes(phase))
            i[phase] = fail;
        else if (phase === 'metadata')
            Object.defineProperty(i.state, 'IS_2D_MODE', { get: fail });
        else i[phase] = { values: fail };
        const errors = [];
        for (const fn of [previous, instrumentedSnapshot]) {
            let now = 0;
            try {
                fn(i, () => now++);
            } catch (e) {
                errors.push(e);
            }
        }
        assert.deepEqual(errors[0].details, errors[1].details);
        assert.equal(errors[1].details.phase, phase);
    }
});
test('active/fading bound and invalid monotonic clock still reject in the same phase', () => {
    for (const kind of ['active', 'fading']) {
        const i = input(160, 129);
        if (kind === 'fading') {
            i.fading = i.active;
            i.active = new Map();
        }
        for (const fn of [previous, instrumentedSnapshot])
            assert.throws(
                () => fn(i, () => 0),
                (e) =>
                    e.details.phase === kind && e.message.includes('tile bound')
            );
    }
    for (const sequence of [[NaN], [0, NaN], [0, -1]])
        for (const fn of [previous, instrumentedSnapshot]) {
            let idx = 0;
            assert.throws(
                () =>
                    fn(
                        input(),
                        () => sequence[Math.min(idx++, sequence.length - 1)]
                    ),
                (e) => e.details.code === 'RESIDENCE_READER'
            );
        }
});
