// Diagnostic-only. Supported resident owners are explicit, never duck typed.
export function rasterKind(image) {
    if (typeof ImageBitmap !== 'undefined' && image instanceof ImageBitmap)
        return 'image-bitmap';
    if (
        typeof HTMLCanvasElement !== 'undefined' &&
        image instanceof HTMLCanvasElement
    )
        return 'html-canvas';
    if (
        typeof OffscreenCanvas !== 'undefined' &&
        image instanceof OffscreenCanvas
    )
        return 'offscreen-canvas';
    throw Error(
        'Unsupported resident image owner: ' +
            Object.prototype.toString.call(image).slice(0, 128)
    );
}
export function mutableRaster(image) {
    return rasterKind(image) !== 'image-bitmap';
}
export function bitmapReader() {
    let canvas, context;
    return {
        read(image) {
            rasterKind(image);
            const { width, height } = image;
            if (
                !Number.isSafeInteger(width) ||
                width <= 0 ||
                !Number.isSafeInteger(height) ||
                height <= 0 ||
                width * height * 4 > 4 * 1024 * 1024
            )
                throw Error('Content image dimension bound exceeded');
            if (!canvas) {
                canvas =
                    typeof OffscreenCanvas !== 'undefined'
                        ? new OffscreenCanvas(1, 1)
                        : document.createElement('canvas');
                context = canvas.getContext('2d', {
                    willReadFrequently: true,
                    colorSpace: 'srgb',
                    alpha: true,
                });
                if (!context) throw Error('No detached pixel reader');
            }
            canvas.width = width;
            canvas.height = height;
            context.clearRect(0, 0, width, height);
            context.drawImage(image, 0, 0);
            return context.getImageData(0, 0, width, height).data;
        },
        close() {
            if (canvas) canvas.width = canvas.height = 1;
            context = null;
            canvas = null;
        },
    };
}
