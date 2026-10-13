import { performance } from 'node:perf_hooks';
import crypto from 'node:crypto';
import { cacheManifest as old } from '../normal-residency-local-2026-10-12/residency.mjs';
import { cacheManifest as compact } from './capture.mjs';
import { decodeCache, decodeSnapshot } from './decode.mjs';
import { corpus } from '../normal-manifest-local-2026-10-12/corpus.mjs';
import { instrumentedSnapshot as oldSnapshot } from '../normal-readiness-local-2026-10-12/runtime.mjs';
import { instrumentedSnapshot as compactSnapshot } from './snapshot.mjs';
const variant = process.argv[2],
    count = Number(process.argv[3]),
    seed = Number(process.argv[4]),
    scope = process.argv[5];
if (
    !['old', 'compact'].includes(variant) ||
    !['cache', 'snapshot'].includes(scope) ||
    ![65, 105, 160].includes(count) ||
    !Number.isSafeInteger(seed)
)
    throw Error('Bounded benchmark case required');
const c = corpus(count, false, seed),
    reader = variant === 'old' ? old : compact;
const activeCount = count === 65 ? 45 : 60,
    keys = [...c.map.keys()];
const input = {
    cache: () => reader(c.map.entries(), c.pinned),
    active: new Map(
        Array.from({ length: activeCount }, (_, i) => [
            't' + i,
            { key: 't' + i, cacheKey: keys[i], status: 'loaded', zoom: 14 },
        ])
    ),
    fading: new Map(),
    state: {
        IS_2D_MODE: true,
        PERFORMANCE_PRESET: 'balanced',
        MAP_SOURCE: 'offline',
        RESOLUTION: 128,
        RANGE: 4,
        RELIEF_EXAGGERATION: 1,
        SHADOWS: true,
        ZOOM: 14,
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
const fn =
    scope === 'cache'
        ? () => reader(c.map.entries(), c.pinned)
        : () => (variant === 'old' ? oldSnapshot : compactSnapshot)(input);
const start = performance.now(),
    first = fn(),
    firstMs = performance.now() - start;
const timings = [];
let checksum = 0;
for (let i = 0; i < 100; i++) {
    const at = performance.now(),
        result = fn();
    timings.push(performance.now() - at);
    checksum += (scope === 'cache' ? result.entries : result.cache.entries)
        .length;
}
timings.sort((a, b) => a - b);
const hostStart = performance.now();
const canonical =
    variant === 'old'
        ? first
        : scope === 'cache'
          ? decodeCache(first)
          : decodeSnapshot(first);
const hostDecodeMs = performance.now() - hostStart;
let hashable = canonical;
if (scope === 'snapshot') {
    const { atMs, observerMs, ...shape } = canonical;
    void atMs;
    void observerMs;
    hashable = shape;
}
console.log(
    JSON.stringify({
        variant,
        scope,
        count,
        seed,
        firstMs,
        hostDecodeMs,
        transportBytes: Buffer.byteLength(JSON.stringify(first)),
        warmP50Ms: timings[50],
        warmP95Ms: timings[95],
        checksum,
        outputSHA256: crypto
            .createHash('sha256')
            .update(JSON.stringify(hashable))
            .digest('hex'),
        iterations: 100,
        scene: 'Synthetic metadata/plain JS images; Node desktop; no device, no renderer',
    })
);
