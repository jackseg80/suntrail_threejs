import { cacheManifest } from '../../normal-capture-local-2026-10-13/capture.mjs';
export function raw(t = 1) {
    const tex = { image: { width: 2, height: 2 }, format: 1023, type: 1009 };
    return {
        schema: 2,
        atMs: t,
        observerMs: 1,
        profile: {
            mode2D: true,
            preset: 'balanced',
            source: 'offline',
            resolution: 64,
            range: 5,
            relief: 1,
            shadows: true,
            zoom: 14,
        },
        origin: { x: 1, y: 1, z: 14 },
        processing: false,
        cache: cacheManifest(
            [['k', { elev: tex, color: tex, overlay: null, normal: null }]],
            new Set(['k'])
        ),
        active: [{ key: 'k', cacheKey: 'k', status: 'loaded', zoom: 14 }],
        fading: [],
        prefetch: [],
        queue: {
            loadKeys: [],
            buildKeys: [],
            loading: 0,
            processingLoad: false,
            processingBuild: false,
        },
        workers: {
            tasks: 0,
            pending: 0,
            inFlight: 0,
            dispatched: 0,
            busyWorkers: 0,
        },
    };
}
