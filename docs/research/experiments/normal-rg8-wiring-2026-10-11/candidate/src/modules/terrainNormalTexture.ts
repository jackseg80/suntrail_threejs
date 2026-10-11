import * as THREE from 'three';
import type { TileWorkerResponse } from '../types/worker';
/** A transferred response may serve several tiles; never detach or clear it here. */
export function createTerrainNormalTexture(
    data: TileWorkerResponse,
): THREE.Texture | null {
    let texture: THREE.Texture;
    if (data.normalPixels) {
        const { data: buffer, width, height } = data.normalPixels;
        if (
            !(buffer instanceof ArrayBuffer) ||
            !Number.isInteger(width) ||
            !Number.isInteger(height) ||
            width <= 0 ||
            height <= 0 ||
            buffer.byteLength !== width * height * 2
        )
            throw new Error('Invalid compact normal payload');
        texture = new THREE.DataTexture(
            new Uint8Array(buffer),
            width,
            height,
            THREE.RGFormat,
            THREE.UnsignedByteType,
        );
        texture.magFilter = THREE.LinearFilter;
        texture.unpackAlignment = 1;
    } else if (data.normalBitmap) {
        texture = new THREE.Texture(data.normalBitmap);
    } else return null;
    texture.flipY = false;
    texture.generateMipmaps = false;
    texture.minFilter = THREE.LinearFilter;
    texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.needsUpdate = true;
    return texture;
}
