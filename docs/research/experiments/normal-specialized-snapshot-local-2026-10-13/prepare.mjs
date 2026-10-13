import fs from 'node:fs';
import assert from 'node:assert/strict';
const base = 'outputs/progressive-terrain/',
    root = base + 'normal-specialized-snapshot-local-2026-10-13';
const old = fs.readFileSync(
    base + 'normal-cache-capture-local-2026-10-13/snapshot.mjs',
    'utf8'
);
let s = old;
const a = s.indexOf('    function measure(label, fn) {'),
    b = s.indexOf('    function tiles(values) {');
assert(a > 0 && b > a);
s =
    s.slice(0, a) +
    `    function stamp() {
        const at = now();
        if (!Number.isFinite(at) || at < previous)
            throw Error('Invalid snapshot phase clock');
        phases[phase] = at - previous;
        previous = at;
    }
` +
    s.slice(b);
const first = s.indexOf("        const cache = measure('cache', input.cache),"),
    last = s.indexOf('        result.observerMs = previous - started;');
assert(first > 0 && last > first);
s =
    s.slice(0, first) +
    `        const cacheReader = input.cache;
        const cache = cacheReader();
        stamp();
        phase = 'active';
        const active = tiles(input.active.values());
        stamp();
        phase = 'fading';
        const fading = tiles(input.fading.values());
        stamp();
        const queueReader = input.queue;
        phase = 'queue';
        const queue = queueReader();
        stamp();
        const workerReader = input.workers;
        phase = 'workers';
        const workers = workerReader();
        stamp();
        const prefetchReader = input.prefetch;
        phase = 'prefetch';
        const prefetch = prefetchReader();
        stamp();
        const state = input.state;
        phase = 'metadata';
        const result = {
            schema: 2, atMs: started, cache, active, fading, queue, workers, prefetch,
            processing: state.isProcessingTiles,
            profile: {
                mode2D: state.IS_2D_MODE, preset: state.PERFORMANCE_PRESET,
                source: state.MAP_SOURCE, resolution: state.RESOLUTION,
                range: state.RANGE, relief: state.RELIEF_EXAGGERATION,
                shadows: state.SHADOWS, zoom: state.ZOOM,
            },
            origin: { ...state.originTile },
        };
        stamp();
` +
    s.slice(last);
fs.writeFileSync(root + '/snapshot.mjs', s, { flag: 'wx' });
fs.copyFileSync(
    base + 'normal-capture-local-2026-10-13/capture.mjs',
    root + '/capture.mjs',
    fs.constants.COPYFILE_EXCL
);
console.log('Local specialized snapshot created; cache traversal unchanged.');
