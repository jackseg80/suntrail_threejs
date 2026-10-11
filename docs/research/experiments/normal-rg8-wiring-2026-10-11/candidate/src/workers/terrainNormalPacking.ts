/** Keep the existing computed normal bytes; change their transport layout only. */
export function packTerrainNormalRG(
    rgba: Uint8ClampedArray,
    width: number,
    height: number,
): Uint8Array<ArrayBuffer> {
    if (
        !Number.isInteger(width) ||
        !Number.isInteger(height) ||
        width <= 0 ||
        height <= 0 ||
        rgba.byteLength !== width * height * 4
    )
        throw new Error('Invalid compact normal raster');
    const pixels = new Uint8Array(width * height * 2);
    for (let i = 0, j = 0; i < rgba.length; i += 4, j += 2) {
        pixels[j] = rgba[i];
        pixels[j + 1] = rgba[i + 1];
    }
    return pixels;
}
