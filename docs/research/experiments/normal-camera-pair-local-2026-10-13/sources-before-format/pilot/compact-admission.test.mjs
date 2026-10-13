import test from 'node:test';
import assert from 'node:assert/strict';
import { createNativeIO } from './native.mjs';
import { raw } from './fixture.mjs';
import { cacheManifest } from '../../normal-capture-local-2026-10-13/capture.mjs';
import {
    decodeSnapshot,
    decodeFingerprint,
} from '../../normal-capture-local-2026-10-13/decode.mjs';
import { fingerprintResidence } from '../../normal-compact-witness-local-2026-10-13/content.mjs';
async function fixture() {
    const texture = {
        image: { width: 2, height: 2, data: new Uint8Array(16).fill(42) },
        isDataTexture: true,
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
        cache: cacheManifest(cache.entries(), new Set(['k'])),
    });
    const fingerprint = decodeFingerprint(
        await fingerprintResidence(
            () => cache.entries(),
            () => snapshot(),
            {
                reader: {
                    close() {},
                    read() {
                        throw Error('Unexpected raster read');
                    },
                },
            }
        )
    );
    const samples = [1, 501, 1001].map((t) => decodeSnapshot(snapshot(t)));
    return {
        fingerprint,
        samples,
        scene: {
            origin: { x: 1, y: 1, z: 14 },
            pose: {},
            profile: {},
            dimensions: [1080, 1920],
        },
    };
}
test('actual native adapter accepts compact content before any trace or window', async () => {
    const io = await createNativeIO({
        guard() {
            throw Error('Unexpected device call');
        },
    });
    const value = await fixture();
    assert.equal(value.fingerprint.mutableWitnessRepresentation, 'sha256-32');
    io.matchPrepared(value, structuredClone(value));
});
test('actual native adapter refuses a legacy witness despite otherwise identical content', async () => {
    const io = await createNativeIO({
        guard() {
            throw Error('Unexpected device call');
        },
    });
    const value = await fixture(),
        old = structuredClone(value);
    delete old.fingerprint.mutableWitnessRepresentation;
    assert.throws(
        () => io.matchPrepared(value, old),
        /candidate:invalid-witness-representation/
    );
});
