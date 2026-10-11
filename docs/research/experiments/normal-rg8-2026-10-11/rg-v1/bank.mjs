import { terrainNormalPixels } from '/@fs/D:/Python/suntrail_threejs/src/workers/terrainNormals.ts';
import { resampleParentElevation } from '/@fs/D:/Python/suntrail_threejs/src/modules/elevationParentTile.ts';
export const fixtures = [
    { name: 'flat-odd', w: 5, h: 3, shape: 'flat' },
    { name: 'ramp-odd', w: 7, h: 5, shape: 'ramp' },
    { name: 'steep-odd', w: 5, h: 7, shape: 'steep' },
    { name: 'rugged-odd', w: 17, h: 11, shape: 'rugged' },
    { name: 'terrain-256', w: 256, h: 256, shape: 'rugged' },
    { name: 'terrain-512', w: 512, h: 512, shape: 'rugged' },
    {
        name: 'parent-z13-edge',
        w: 32,
        h: 32,
        shape: 'rugged',
        z: 13,
        x: 1,
        y: 1,
    },
    {
        name: 'parent-z14-inner',
        w: 32,
        h: 32,
        shape: 'ramp',
        z: 14,
        x: 1,
        y: 1,
    },
    {
        name: 'parent-z14-invalid',
        w: 32,
        h: 32,
        shape: 'rugged',
        z: 14,
        x: 0,
        y: 0,
        invalid: true,
    },
];
export function normals(fixture, compact) {
    const { w, h, shape } = fixture,
        source = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
            const altitude =
                shape === 'flat'
                    ? 100
                    : shape === 'ramp'
                      ? 100 + x * 2 - y * 3
                      : shape === 'steep'
                        ? 100 + x * 400 - y * 500
                        : 100 +
                          80 * Math.sin(x * 0.31) * Math.cos(y * 0.27) +
                          x * 0.1 -
                          y * 0.2;
            const encoded = Math.round((altitude + 10000) * 10),
                i = (y * w + x) * 4;
            source.set(
                [
                    encoded >> 16,
                    (encoded >> 8) & 255,
                    encoded & 255,
                    fixture.invalid && x === 2 && y === 2 ? 0 : 255,
                ],
                i
            );
        }
    const raster = fixture.z
        ? resampleParentElevation(
              source,
              w,
              h,
              fixture.z,
              fixture.x,
              fixture.y,
              12
          )
        : null;
    const spacing = fixture.z ? 16 / 2 ** (fixture.z - 12) : 16;
    return terrainNormalPixels(
        raster?.pixels ?? source,
        w,
        h,
        spacing,
        compact,
        raster?.sampleHeight
    );
}
