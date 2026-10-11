import { normals } from './bank.mjs';
import { packRG } from './payload.mjs';
self.onmessage = ({ data: { id, fixture, compact, candidate } }) => {
    const rgba = normals(fixture, compact),
        { w, h } = fixture;
    if (candidate && compact) {
        const pixels = packRG(rgba, w, h),
            before = pixels.byteLength;
        self.postMessage(
            {
                id,
                kind: 'payload',
                format: 'RG',
                pixels,
                w,
                h,
                computedRGBABytes: rgba.byteLength,
                transferredArrayBytes: before,
            },
            [pixels.buffer]
        );
        self.postMessage({
            id,
            kind: 'proof',
            senderDetached: pixels.byteLength === 0,
            transport: 'ArrayBuffer',
        });
    } else {
        const canvas = new OffscreenCanvas(w, h);
        canvas.getContext('2d').putImageData(new ImageData(rgba, w, h), 0, 0);
        const bitmap = canvas.transferToImageBitmap();
        self.postMessage(
            {
                id,
                kind: 'payload',
                format: 'RGBA',
                bitmap,
                w,
                h,
                computedRGBABytes: rgba.byteLength,
                transferredArrayBytes: 0,
            },
            [bitmap]
        );
        self.postMessage({
            id,
            kind: 'proof',
            senderDetached: bitmap.width === 0,
            transport: 'ImageBitmap',
        });
    }
};
