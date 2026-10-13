// Diagnostic only. Existing installed Apache-2.0 implementation; no new package.
import { Sha256Js } from '@smithy/core/checksum';
export function syncSHA256(view) {
    if (!ArrayBuffer.isView(view) || view.byteLength > 4 * 1024 * 1024)
        throw Error('Synchronous SHA resource bound exceeded');
    const bytes = new Uint8Array(view.buffer, view.byteOffset, view.byteLength),
        hash = new Sha256Js();
    hash.update(bytes);
    return hash.digestSync();
}
export function hashBytes(hex) {
    if (!/^[a-f0-9]{64}$/.test(hex)) throw Error('Invalid SHA witness');
    return Uint8Array.from({ length: 32 }, (_, i) =>
        Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16)
    );
}
