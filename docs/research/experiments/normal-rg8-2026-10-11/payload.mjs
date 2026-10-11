/** Pack only the already calculated compact normal components, without recomputation. */
export function packRG(rgba, width, height) {
    if (
        !(rgba instanceof Uint8ClampedArray) ||
        !Number.isInteger(width) ||
        !Number.isInteger(height) ||
        width <= 0 ||
        height <= 0 ||
        rgba.length !== width * height * 4
    )
        throw new Error('Invalid RG normal payload');
    const out = new Uint8Array(width * height * 2);
    for (let i = 0, j = 0; i < rgba.length; i += 4, j += 2) {
        out[j] = rgba[i];
        out[j + 1] = rgba[i + 1];
    }
    return out;
}
