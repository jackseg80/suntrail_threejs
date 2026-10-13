import test from 'node:test';
import assert from 'node:assert/strict';
import { instrumentedSnapshot as old } from '../normal-capture-local-2026-10-13/snapshot.mjs';
import { instrumentedSnapshot as next } from './snapshot.mjs';
import { cacheManifest } from '../normal-capture-local-2026-10-13/capture.mjs';
import { corpus } from '../normal-manifest-local-2026-10-12/corpus.mjs';
function input(count = 65) {
    const c = corpus(count);
    return {
        cache: () => cacheManifest(c.map.entries(), c.pinned),
        active: new Map([
            [
                't',
                {
                    key: 't',
                    cacheKey: [...c.map.keys()][0],
                    status: 'loaded',
                    zoom: 14,
                },
            ],
        ]),
        fading: new Map(),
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
        state: {
            IS_2D_MODE: true,
            isProcessingTiles: false,
            PERFORMANCE_PRESET: 'balanced',
            MAP_SOURCE: 'offline',
            RESOLUTION: 128,
            RANGE: 5,
            RELIEF_EXAGGERATION: 1,
            SHADOWS: true,
            ZOOM: 14,
            originTile: { x: 1, y: 1, z: 14 },
        },
    };
}
test('successful snapshot is byte-for-byte unchanged and clock/read counts remain identical', () => {
    for (const count of [1, 65, 120, 512]) {
        const values = [];
        for (const fn of [old, next]) {
            let reads = 0;
            values.push({
                snapshot: fn(input(count), () => ++reads / 10),
                reads,
            });
        }
        assert.deepEqual(values[0], values[1]);
        assert.equal(values[1].reads, 8);
    }
});
test('5ms stop reports only O(1) complete-cache counts without admitting the sample', () => {
    for (const count of [65, 120, 512]) {
        let reads = 0;
        assert.throws(
            () => next(input(count), () => reads++),
            (e) => {
                assert.equal(e.details.code, 'RESIDENCE_BUDGET');
                assert.equal(e.details.elapsedMs, 7);
                assert.equal(e.details.budgetMs, 5);
                assert.equal(e.details.cacheEntryCount, count);
                assert.equal(e.details.activeCount, 1);
                assert.equal(e.details.fadingCount, 0);
                assert.equal(e.details.completeSnapshotAdmitted, false);
                assert.equal(Object.keys(e.details.phases).length, 7);
                assert(!JSON.stringify(e.details).includes('entries'));
                return true;
            }
        );
        assert.equal(reads, 8);
    }
});
test('reader failures keep their original cause and do not invent successful cache counts', () => {
    const i = input();
    i.cache = () => {
        throw Error('Cache access failed');
    };
    assert.throws(
        () => next(i, () => 1),
        (e) => {
            assert.equal(e.details.code, 'RESIDENCE_READER');
            assert.equal(e.details.phase, 'cache');
            assert.equal(e.details.cacheEntryCount, undefined);
            assert.match(e.message, /Cache access failed/);
            return true;
        }
    );
});
