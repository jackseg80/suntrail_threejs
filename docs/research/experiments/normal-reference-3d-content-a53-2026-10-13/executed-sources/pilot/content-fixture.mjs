import { raw } from './fixture.mjs';
import { cacheManifest } from '../../normal-capture-local-2026-10-13/capture.mjs';
import {
    decodeSnapshot,
    decodeFingerprint,
} from '../../normal-capture-local-2026-10-13/decode.mjs';
import { fingerprintResidence } from '../../normal-compact-witness-local-2026-10-13/content.mjs';
export function complete2D() {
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
export async function complete3D(imageOverride) {
    const texture = {
        image: imageOverride ?? {
            width: 2,
            height: 2,
            data: new Uint8Array(16).fill(42),
        },
        isDataTexture: !imageOverride,
        format: 1023,
        type: 1009,
        flipY: false,
        colorSpace: '',
        premultiplyAlpha: false,
        unpackAlignment: 1,
    };
    const cache = new Map([
        ['k', { elev: texture, color: texture, overlay: null, normal: null }],
    ]);
    const snapshot = (t = 1) => ({
        ...raw(t),
        profile: { ...raw(t).profile, mode2D: false },
        cache: cacheManifest(cache.entries(), new Set(['k'])),
    });
    const samples = [1, 501, 1001].map((t) => decodeSnapshot(snapshot(t)));
    const fingerprint = decodeFingerprint(
        await fingerprintResidence(
            () => cache.entries(),
            () => snapshot(),
            {
                reader: {
                    close() {},
                    read() {
                        if (!imageOverride)
                            throw Error('Unexpected raster read');
                        return new Uint8Array(16).fill(42);
                    },
                },
            }
        )
    );
    const pose = {
        position: [0, 19000, 9000],
        target: [0, 1500, 0],
        origin: { x: 1, y: 1, z: 14 },
    };
    return {
        transition: { ok: true },
        pose,
        samples,
        fingerprint,
        settle: {
            samples,
            fullObservations: 3,
            elapsedMs: 1001,
            maxFullMs: 1,
            captures: [1, 501, 1001].map((t) => ({
                raw: snapshot(t),
                decoded: true,
                canonicalizationHostMs: 0.1,
            })),
        },
        coverage: {
            method: 'full-viewport-displaced-terrain-mask',
            width: 432,
            height: 960,
            totalPixels: 414720,
            validPixels: 414720,
            invalidPixels: 0,
            uncoveredPixels: 0,
            ratio: 1,
            admitted: true,
            elapsedMs: 10,
            actualDrawingBuffer: true,
            performanceWindow: false,
            nativeQualified: false,
        },
        scene: {
            normal: { bitmapTextures: 1, rgTextures: 0 },
            origin: pose.origin,
            pose,
            profile: { mode2D: false },
            dimensions: [432, 960],
            observation: {
                rejected: 0,
                submissions: 1,
                sceneHookObserved: true,
            },
        },
    };
}
