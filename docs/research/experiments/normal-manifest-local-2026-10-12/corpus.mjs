export function corpus(count = 105, rg = false, seed = 1) {
    let randomState = seed >>> 0;
    const random = (n) => {
        randomState = (Math.imul(randomState, 1664525) + 1013904223) >>> 0;
        return randomState % n;
    };
    const textures = Array.from({ length: 19 }, (_, i) => ({
        image:
            i % 3
                ? { width: 128, height: 128 }
                : {
                      width: 64,
                      height: 64,
                      data: new Uint8Array(rg ? 8192 : 16384),
                  },
        format: i % 3 ? 1023 : rg ? 1030 : 1023,
        type: 1009,
        isDataTexture: i % 3 === 0,
    }));
    const map = new Map(),
        pinned = new Set();
    for (let i = 0; i < count; i++) {
        const key = `14/${random(20000)}/${i}`;
        map.set(key, {
            elev: textures[random(textures.length)],
            color: textures[random(textures.length)],
            overlay: random(3) ? null : textures[random(textures.length)],
            normal: random(3) ? null : textures[random(textures.length)],
            pixelData: random(3) ? null : new Uint8Array(64 * 64 * 4),
        });
        if (i < Math.min(count, 60)) pinned.add(key);
    }
    return { map, pinned, textures };
}
