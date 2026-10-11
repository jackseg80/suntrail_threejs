import * as THREE from 'three';
import { normalTexture } from './tile-factory.mjs';
import { terrainNormalPixels } from '/@fs/D:/Python/suntrail_threejs/src/workers/terrainNormals.ts';
import { terrainNormalShaderChunk } from '/@fs/D:/Python/suntrail_threejs/src/modules/terrain/normalEncoding.ts';
import {
    addToCache,
    retainCachedTileData,
    releaseCachedTileData,
    disposeAllCachedTiles,
    getTileCacheStats,
} from '/@fs/D:/Python/suntrail_threejs/src/modules/tileCache.ts';

const canvas = document.createElement('canvas');
document.body.appendChild(canvas);
const gl = canvas.getContext('webgl2');
if (!gl) throw new Error('WebGL2 required');
const calls = [],
    checks = [],
    ids = new WeakMap();
window.auditPartial = { calls, checks };
let next = 0;
const id = (texture) => {
    if (!texture) return null;
    if (!ids.has(texture)) ids.set(texture, ++next);
    return ids.get(texture);
};
for (const method of new URLSearchParams(location.search).has('control')
    ? []
    : ['texStorage2D', 'texSubImage2D', 'deleteTexture', 'generateMipmap']) {
    const original = gl[method].bind(gl);
    gl[method] = (...args) => {
        calls.push({
            method,
            texture: id(
                method === 'deleteTexture'
                    ? args[0]
                    : gl.getParameter(gl.TEXTURE_BINDING_2D)
            ),
            args: args.map((a) =>
                typeof a === 'number'
                    ? a
                    : a instanceof ImageBitmap
                      ? {
                            kind: 'ImageBitmap',
                            width: a.width,
                            height: a.height,
                        }
                      : null
            ),
        });
        return original(...args);
    };
}
const renderer = new THREE.WebGLRenderer({
    canvas,
    context: gl,
    antialias: false,
});
renderer.setSize(5, 3, false);
const info = () => renderer.info.memory.textures;
const check = (label, condition, detail = null) => {
    checks.push({ label, passed: !!condition, detail });
    if (!condition) throw new Error(label + ': ' + JSON.stringify(detail));
};
const uploads = () => calls.filter((c) => c.method === 'texSubImage2D').length;
const allocations = () =>
    calls.filter((c) => c.method === 'texStorage2D').length;
const bitmap = (pixels, w, h) => {
    const surface = new OffscreenCanvas(w, h);
    surface.getContext('2d').putImageData(new ImageData(pixels, w, h), 0, 0);
    return surface.transferToImageBitmap();
};
const rawRead = (texture, w, h, decode = false, compact = true) => {
    renderer.setSize(w, h, false);
    const scene = new THREE.Scene();
    const material = new THREE.ShaderMaterial({
        uniforms: {
            map: { value: texture },
            compact: { value: compact ? 1 : 0 },
        },
        vertexShader:
            'varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
        fragmentShader:
            'uniform sampler2D map; uniform float compact; varying vec2 vUv; ' +
            terrainNormalShaderChunk +
            (decode
                ? 'void main(){gl_FragColor=vec4(decodeTerrainNormal(texture2D(map,vUv).rgb,compact)*.5+.5,1.);}'
                : 'void main(){gl_FragColor=texture2D(map,vUv);}'),
        depthTest: false,
        depthWrite: false,
    });
    const geometry = new THREE.PlaneGeometry(2, 2);
    scene.add(new THREE.Mesh(geometry, material));
    renderer.render(scene, new THREE.Camera());
    const out = new Uint8Array(w * h * 4);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, out);
    geometry.dispose();
    material.dispose();
    return out;
};

window.audit = async () => {
    const debug = gl.getExtension('WEBGL_debug_renderer_info');
    const environment = {
        revision: THREE.REVISION,
        version: gl.getParameter(gl.VERSION),
        renderer: debug
            ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)
            : gl.getParameter(gl.RENDERER),
    };
    const observations = [];
    Object.assign(window.auditPartial, { environment, observations });
    for (const compact of [true, false])
        for (const [w, h] of [
            [5, 3],
            [256, 256],
            [512, 512],
        ]) {
            const before = info(),
                start = calls.length;
            const pixels = terrainNormalPixels(
                new Uint8ClampedArray(w * h * 4),
                w,
                h,
                10,
                compact,
                (x, y) => x * x * 0.1 + y * 0.8
            );
            const image = bitmap(pixels, w, h),
                texture = normalTexture(image);
            const n = uploads();
            renderer.initTexture(texture);
            const fresh = calls.slice(start),
                storage = fresh.filter((c) => c.method === 'texStorage2D');
            check(
                `RGBA8 physical ${compact}/${w}x${h}`,
                storage.length === 1 &&
                    storage[0].args[1] === 1 &&
                    storage[0].args[2] === gl.RGBA8 &&
                    storage[0].args[3] === w &&
                    storage[0].args[4] === h,
                storage
            );
            check(
                `single bitmap upload ${compact}/${w}`,
                uploads() === n + 1 &&
                    fresh.find((c) => c.method === 'texSubImage2D').args[6]
                        ?.kind === 'ImageBitmap',
                fresh
            );
            check(
                `no mipmaps ${compact}/${w}`,
                !fresh.some((c) => c.method === 'generateMipmap')
            );
            const a = allocations();
            renderer.initTexture(texture);
            renderer.initTexture(texture);
            check(
                `repeat init reuses ${compact}/${w}`,
                allocations() === a &&
                    uploads() === n + 1 &&
                    info() === before + 1
            );
            if (w === 5) {
                const read = rawRead(texture, w, h);
                check(
                    `bitmap RGBA orientation exact ${compact}`,
                    read.every((v, i) => v === pixels[i]),
                    { actual: [...read], expected: [...pixels] }
                );
                const decoded = rawRead(texture, w, h, true, compact);
                let maxError = 0;
                for (let i = 0; i < pixels.length; i += 4) {
                    const x = (pixels[i] / 255) * 2 - 1,
                        b = (pixels[i + 1] / 255) * 2 - 1,
                        c = (pixels[i + 2] / 255) * 2 - 1;
                    const components = compact
                        ? [x, Math.sqrt(Math.max(0, 1 - x * x - b * b)), b]
                        : [x, b, c];
                    const length = Math.hypot(...components);
                    for (let k = 0; k < 3; k++)
                        maxError = Math.max(
                            maxError,
                            Math.abs(
                                decoded[i + k] -
                                    Math.round(
                                        ((components[k] / length) * 0.5 + 0.5) *
                                            255
                                    )
                            )
                        );
                }
                check(
                    `actual shader normal decoder ${compact}`,
                    maxError <= 1,
                    { maxError, toleranceRGBA8Readback: 1 }
                );
            }
            texture.dispose();
            check(
                `dispose GPU retains bitmap ${compact}/${w}`,
                info() === before && image.width === w && image.height === h
            );
            observations.push({
                compact,
                w,
                h,
                typedNormalBytes: pixels.byteLength,
                declaredGpuTexelBytes: w * h * 4,
                storage,
                bitmapStillOpen: true,
            });
            image.close();
        }
    // Actual cache owners + two live tile owners sharing the exact texture object.
    const pixels = terrainNormalPixels(
        new Uint8ClampedArray(60),
        5,
        3,
        10,
        true,
        (x, y) => x * 4 - y * 3
    );
    const image = bitmap(pixels, 5, 3),
        texture = normalTexture(image),
        dummyElev = new THREE.Texture(),
        dummyColor = new THREE.Texture();
    const refs = { elev: null, color: null, overlay: null, normal: texture };
    const baseline = info();
    renderer.initTexture(texture);
    addToCache('audit-owner-1', dummyElev, null, dummyColor, null, texture);
    addToCache('audit-owner-2', dummyElev, null, dummyColor, null, texture);
    retainCachedTileData(refs);
    retainCachedTileData(refs);
    check(
        'cache unique textures shared across entries',
        getTileCacheStats().cachedTextures === 3
    );
    disposeAllCachedTiles();
    check(
        'cache eviction preserves active normal GPU',
        info() === baseline + 1
    );
    releaseCachedTileData(refs);
    check('first live owner release preserves GPU', info() === baseline + 1);
    releaseCachedTileData(refs);
    check(
        'last owner release disposes GPU but not bitmap',
        info() === baseline && image.width === 5
    );
    const priorUploads = uploads(),
        priorAllocations = allocations();
    renderer.initTexture(texture);
    check(
        'disposed normal can reupload retained bitmap',
        uploads() === priorUploads + 1 &&
            allocations() === priorAllocations + 1 &&
            info() === baseline + 1
    );
    check(
        'reuploaded bitmap unchanged',
        rawRead(texture, 5, 3).every((v, i) => v === pixels[i])
    );
    const cycles = [];
    window.auditPartial.cycles = cycles;
    for (let i = 0; i < 5; i++) {
        const b = bitmap(pixels, 5, 3),
            t = normalTexture(b),
            n = info();
        renderer.initTexture(t);
        check('cycle allocation ' + i, info() === n + 1);
        t.dispose();
        check('cycle disposal ' + i, info() === n && b.width === 5);
        b.close();
        cycles.push({ cycle: i, before: n, after: info() });
    }
    check(
        'WebGL no error before deliberate loss',
        gl.getError() === gl.NO_ERROR
    );
    // Force actual browser context loss; renderer's own recovery, no application scene timers.
    const extension = gl.getExtension('WEBGL_lose_context');
    check('context loss extension available', !!extension);
    const lost = new Promise((resolve) =>
        canvas.addEventListener(
            'webglcontextlost',
            (event) => {
                event.preventDefault();
                resolve();
            },
            { once: true }
        )
    );
    extension.loseContext();
    await lost;
    const lossError = gl.getError();
    check(
        'deliberate context loss error only',
        lossError === gl.CONTEXT_LOST_WEBGL,
        { lossError }
    );
    const restored = new Promise((resolve) =>
        canvas.addEventListener('webglcontextrestored', resolve, { once: true })
    );
    await new Promise((resolve) => setTimeout(resolve, 100));
    extension.restoreContext();
    await restored;
    const restoreEventError = gl.getError();
    check('context restore event no error', restoreEventError === gl.NO_ERROR, {
        restoreEventError,
    });
    const beforeRestoreUpload = uploads(),
        beforeRestoreAllocation = allocations();
    const restoredRead = rawRead(texture, 5, 3);
    const restoreReadError = gl.getError();
    check('context restore read no error', restoreReadError === gl.NO_ERROR, {
        restoreReadError,
    });
    check(
        'context restore uploads once from retained bitmap',
        uploads() === beforeRestoreUpload + 1 &&
            allocations() === beforeRestoreAllocation + 1
    );
    check(
        'context restore pixels exact',
        restoredRead.every((v, i) => v === pixels[i])
    );
    texture.dispose();
    image.close();
    const releaseError = gl.getError();
    check('post restore release no error', releaseError === gl.NO_ERROR, {
        releaseError,
    });
    check('post-restore normal GPU released', info() === 0);
    const finalError = gl.getError();
    check('WebGL no error after restore', finalError === gl.NO_ERROR, {
        finalError,
    });
    renderer.dispose();
    return {
        environment,
        checks,
        observations,
        cycles,
        calls,
        limits: [
            'Synthetic local SwiftShader reference only; no RG candidate, Android, PSS or FPS measurement.',
            'GPU format is API declared storage; driver padding and ImageBitmap native backing bytes are unknown.',
            'Cache probe uses real cache functions with synthetic owners; not complete Tile loading/navigation.',
            'Renderer context restore tested; application reload timeout and native WebView recovery unqualified.',
            'Closed test-owned bitmaps only after all owners; product bitmaps never closed.',
        ],
    };
};

// Independent reference control: no wrapped GL methods and no cache owners.
window.restoreControl = async () => {
    if (!new URLSearchParams(location.search).has('control'))
        throw new Error('Uninstrumented page required');
    const pixels = terrainNormalPixels(
        new Uint8ClampedArray(60),
        5,
        3,
        10,
        true,
        (x, y) => x * 4 - y * 3
    );
    const image = bitmap(pixels, 5, 3),
        texture = normalTexture(image);
    renderer.initTexture(texture);
    const before = {
        error: gl.getError(),
        textures: info(),
        disposeListeners: texture._listeners.dispose.length,
    };
    const ext = gl.getExtension('WEBGL_lose_context');
    const lost = new Promise((resolve) =>
        canvas.addEventListener(
            'webglcontextlost',
            (event) => {
                event.preventDefault();
                resolve();
            },
            { once: true }
        )
    );
    ext.loseContext();
    await lost;
    const expectedLossError = gl.getError();
    const restored = new Promise((resolve) =>
        canvas.addEventListener('webglcontextrestored', resolve, { once: true })
    );
    await new Promise((resolve) => setTimeout(resolve, 100));
    ext.restoreContext();
    await restored;
    const eventError = gl.getError();
    renderer.initTexture(texture);
    const afterRestore = {
        error: gl.getError(),
        textures: info(),
        disposeListeners: texture._listeners.dispose.length,
    };
    texture.dispose();
    const afterDispose = {
        error: gl.getError(),
        textures: info(),
        bitmapWidth: image.width,
    };
    image.close();
    renderer.dispose();
    return {
        before,
        expectedLossError,
        eventError,
        afterRestore,
        afterDispose,
        glMethodsWrapped: false,
        normalTextureExactExtractedSource: true,
    };
};
