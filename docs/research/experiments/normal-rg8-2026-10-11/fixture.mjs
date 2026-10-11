import * as THREE from 'three';
import { normalTexture } from '../normal-texture-audit-local-2026-10-11/tile-factory.mjs';
import { terrainNormalShaderChunk } from '/@fs/D:/Python/suntrail_threejs/src/modules/terrain/normalEncoding.ts';
import {
    addToCache,
    retainCachedTileData,
    releaseCachedTileData,
    disposeAllCachedTiles,
    getTileCacheStats,
} from '/@fs/D:/Python/suntrail_threejs/src/modules/tileCache.ts';
import { fixtures, normals } from './bank.mjs';
import { packRG } from './payload.mjs';
const worker = new Worker(new URL('./worker.mjs', import.meta.url), {
    type: 'module',
});
let nextId = 0;
const request = (fixture, compact, candidate) =>
    new Promise((resolve, reject) => {
        const id = ++nextId;
        let payload, proof;
        const listener = ({ data }) => {
            if (data.id !== id) return;
            if (data.kind === 'payload') payload = data;
            else proof = data;
            if (payload && proof) {
                worker.removeEventListener('message', listener);
                clearTimeout(timer);
                resolve({ payload, proof });
            }
        };
        const timer = setTimeout(() => {
            worker.removeEventListener('message', listener);
            reject(new Error('Worker payload budget'));
        }, 10000);
        worker.addEventListener('message', listener);
        worker.postMessage({ id, fixture, compact, candidate });
    });
window.runRG = async ({ guarded }) => {
    const checks = [],
        observations = [],
        calls = [],
        cycles = [];
    window.partial = { checks, observations, calls, cycles };
    const check = (label, condition, detail = null) => {
        checks.push({ label, passed: !!condition, detail });
        if (!condition) throw new Error(label + ': ' + JSON.stringify(detail));
    };
    const canvas = document.createElement('canvas');
    document.body.appendChild(canvas);
    const gl = canvas.getContext('webgl2');
    check('WebGL2 available', !!gl);
    const ids = new WeakMap();
    let nextHandle = 0;
    const handleId = (t) => {
        if (!t) return null;
        if (!ids.has(t)) ids.set(t, ++nextHandle);
        return ids.get(t);
    };
    for (const method of [
        'texStorage2D',
        'texSubImage2D',
        'deleteTexture',
        'generateMipmap',
    ]) {
        const original = gl[method].bind(gl);
        gl[method] = (...args) => {
            calls.push({
                method,
                handle: handleId(
                    method === 'deleteTexture'
                        ? args[0]
                        : gl.getParameter(gl.TEXTURE_BINDING_2D)
                ),
                args: args.map((a) =>
                    typeof a === 'number'
                        ? a
                        : a instanceof ImageBitmap
                          ? { kind: 'bitmap', w: a.width, h: a.height }
                          : ArrayBuffer.isView(a)
                            ? { kind: 'typed', bytes: a.byteLength }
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
    const debug = gl.getExtension('WEBGL_debug_renderer_info');
    const environment = {
        revision: THREE.REVISION,
        version: gl.getParameter(gl.VERSION),
        renderer: gl.getParameter(debug.UNMASKED_RENDERER_WEBGL),
    };
    const count = (method) => calls.filter((c) => c.method === method).length;
    const live = () => renderer.info.memory.textures;
    const error = (label) => {
        const actual = gl.getError();
        check(label, actual === 0, { actual });
    };
    const make = (payload) => {
        if (payload.format === 'RGBA') return normalTexture(payload.bitmap);
        const t = new THREE.DataTexture(
            payload.pixels,
            payload.w,
            payload.h,
            THREE.RGFormat,
            THREE.UnsignedByteType
        );
        t.flipY = false;
        t.generateMipmaps = false;
        t.minFilter = t.magFilter = THREE.LinearFilter;
        t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
        t.unpackAlignment = 1;
        t.needsUpdate = true;
        return t;
    };
    const read = (texture, w, h, compact, mode) => {
        renderer.setSize(w, h, false);
        const scene = new THREE.Scene();
        const chunk = terrainNormalShaderChunk;
        const vertex =
            mode === 'vertex'
                ? 'uniform sampler2D map; uniform float compact; varying vec3 n; ' +
                  chunk +
                  ' void main(){n=decodeTerrainNormal(texture2D(map,uv).rgb,compact);gl_Position=vec4(position.xy,0.,1.);}'
                : 'varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
        const fragment =
            mode === 'vertex'
                ? 'varying vec3 n; void main(){gl_FragColor=vec4(normalize(n)*.5+.5,1.);}'
                : 'uniform sampler2D map; uniform float compact; varying vec2 v; ' +
                  chunk +
                  (mode === 'raw'
                      ? 'void main(){gl_FragColor=texture2D(map,v);}'
                      : 'void main(){gl_FragColor=vec4(decodeTerrainNormal(texture2D(map,v).rgb,compact)*.5+.5,1.);}');
        const material = new THREE.ShaderMaterial({
            uniforms: {
                map: { value: texture },
                compact: { value: compact ? 1 : 0 },
            },
            vertexShader: vertex,
            fragmentShader: fragment,
            depthTest: false,
            depthWrite: false,
        });
        const geometry = new THREE.PlaneGeometry(
            2,
            2,
            mode === 'vertex' ? 7 : 1,
            mode === 'vertex' ? 5 : 1
        );
        scene.add(new THREE.Mesh(geometry, material));
        renderer.render(scene, new THREE.Camera());
        const out = new Uint8Array(w * h * 4);
        gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, out);
        geometry.dispose();
        material.dispose();
        return out;
    };
    for (const bad of [
        [new Uint8ClampedArray(4), 0, 1],
        [new Uint8Array(4), 1, 1],
        [new Uint8ClampedArray(3), 1, 1],
    ]) {
        let rejected = false;
        try {
            packRG(...bad);
        } catch {
            rejected = true;
        }
        check('invalid packing request rejected', rejected);
    }
    for (const compact of [true, false])
        for (const f of fixtures) {
            const expected = normals(f, compact);
            const a = await request(f, compact, false),
                c = await request(f, compact, true);
            check(
                'transferred ownership detached ' + f.name + '/' + compact,
                a.proof.senderDetached && c.proof.senderDetached
            );
            check(
                'candidate RG only when compact',
                c.payload.format === (compact ? 'RG' : 'RGBA')
            );
            if (compact) {
                check(
                    'RG transferred size',
                    c.payload.pixels.byteLength === f.w * f.h * 2
                );
                check(
                    'packed RG exact CPU bytes',
                    c.payload.pixels.every(
                        (v, i) =>
                            v === expected[Math.floor(i / 2) * 4 + (i % 2)]
                    )
                );
            }
            const ta = make(a.payload),
                tc = make(c.payload),
                baseline = live(),
                start = calls.length;
            renderer.initTexture(ta);
            renderer.initTexture(tc);
            error('uploads no GL error');
            const allocated = calls
                .slice(start)
                .filter((x) => x.method === 'texStorage2D');
            check(
                'physical two allocations',
                allocated.length === 2,
                allocated
            );
            check(
                'reference physical RGBA8',
                allocated[0].args[1] === 1 && allocated[0].args[2] === gl.RGBA8
            );
            check(
                'candidate physical format',
                allocated[1].args[1] === 1 &&
                    allocated[1].args[2] === (compact ? gl.RG8 : gl.RGBA8)
            );
            check(
                'dimensions preserved',
                allocated.every((x) => x.args[3] === f.w && x.args[4] === f.h)
            );
            if (compact)
                check(
                    'odd row safe alignment',
                    tc.unpackAlignment === 1 &&
                        tc.magFilter === THREE.LinearFilter &&
                        tc.minFilter === THREE.LinearFilter
                );
            const uploadsBefore = count('texSubImage2D'),
                allocBefore = count('texStorage2D');
            renderer.initTexture(ta);
            renderer.initTexture(tc);
            check(
                'repeat initializations no duplicate upload or allocation',
                uploadsBefore === count('texSubImage2D') &&
                    allocBefore === count('texStorage2D')
            );
            const rawA = read(ta, f.w, f.h, compact, 'raw'),
                rawC = read(tc, f.w, f.h, compact, 'raw');
            check(
                'reference RGBA pixels exact',
                rawA.every((v, i) => v === expected[i])
            );
            check(
                'candidate components/orientation exact',
                rawC.every(
                    (v, i) =>
                        v ===
                        (compact
                            ? i % 4 < 2
                                ? expected[i]
                                : i % 4 === 2
                                  ? 0
                                  : 255
                            : expected[i])
                )
            );
            let compared = 0;
            for (const [w, h] of [
                [f.w, f.h],
                [f.w + 2, f.h + 2],
                [13, 11],
            ])
                for (const mode of ['fragment', 'vertex']) {
                    const ra = read(ta, w, h, compact, mode),
                        rc = read(tc, w, h, compact, mode);
                    let mismatches = 0;
                    for (let i = 0; i < ra.length; i++)
                        if (ra[i] !== rc[i]) mismatches++;
                    compared += w * h;
                    check(
                        'decoded filtered ' + mode + ' ' + w + 'x' + h,
                        mismatches === 0,
                        { mismatches }
                    );
                }
            error('sampling no GL error');
            observations.push({
                fixture: f.name,
                w: f.w,
                h: f.h,
                compact,
                referenceFormat: 'RGBA8',
                candidateFormat: compact ? 'RG8' : 'RGBA8',
                referenceNominalGpuBytes: f.w * f.h * 4,
                candidateNominalGpuBytes: f.w * f.h * (compact ? 2 : 4),
                candidateRetainedArrayBytes: compact
                    ? c.payload.pixels.byteLength
                    : 0,
                normalComputedTransientRGBABytes: c.payload.computedRGBABytes,
                comparedDecodedPixels: compared,
                workerTransport: { reference: a.proof, candidate: c.proof },
                allocationCalls: allocated,
            });
            ta.dispose();
            tc.dispose();
            error('ordinary dispose no error');
            check('ordinary release returns GPU baseline', live() === baseline);
            a.payload.bitmap.close();
            if (c.payload.bitmap) c.payload.bitmap.close();
        }
    // Real cache lifetime + five recovery cycles on compact RG8 and its RGBA reference.
    const f = fixtures[1],
        expected = normals(f, true),
        a = await request(f, true, false),
        c = await request(f, true, true),
        ta = make(a.payload),
        tc = make(c.payload);
    renderer.initTexture(ta);
    renderer.initTexture(tc);
    const retained = c.payload.pixels;
    const refs = { elev: null, color: null, overlay: null, normal: tc },
        elev = new THREE.Texture(),
        color = new THREE.Texture();
    addToCache('rg-lifetime', elev, null, color, null, tc);
    retainCachedTileData(refs);
    retainCachedTileData(refs);
    check(
        'cache counts exact retained typed buffer',
        getTileCacheStats().estimatedTextureBytes === retained.byteLength
    );
    const ext = gl.getExtension('WEBGL_lose_context');
    for (let i = 0; i < 5; i++) {
        const lost = new Promise((resolve) =>
            canvas.addEventListener(
                'webglcontextlost',
                (e) => {
                    e.preventDefault();
                    resolve();
                },
                { once: true }
            )
        );
        ext.loseContext();
        await lost;
        check('expected lost error', gl.getError() === gl.CONTEXT_LOST_WEBGL);
        const restored = new Promise((resolve) =>
            canvas.addEventListener('webglcontextrestored', resolve, {
                once: true,
            })
        );
        await new Promise((resolve) => setTimeout(resolve, 100));
        ext.restoreContext();
        await restored;
        const n = count('texSubImage2D');
        renderer.initTexture(ta);
        renderer.initTexture(tc);
        check(
            'recovery one upload per normal texture',
            count('texSubImage2D') === n + 2 && live() === 2
        );
        const ra = read(ta, 13, 11, true, 'fragment'),
            rc = read(tc, 13, 11, true, 'fragment');
        check(
            'recovery decoded pixels exact',
            ra.every((v, j) => v === rc[j])
        );
        error('recovery no error');
        check(
            'RG buffer retained same object across recovery',
            tc.image.data === retained && retained.byteLength === f.w * f.h * 2
        );
        cycles.push({
            cycle: i + 1,
            textures: live(),
            candidateOwnedArrayBytes: retained.byteLength,
            pixelsIdentical: true,
        });
    }
    disposeAllCachedTiles();
    check('cache eviction leaves active RG GPU', live() === 2);
    releaseCachedTileData(refs);
    check('first owner release leaves RG GPU', live() === 2);
    releaseCachedTileData(refs);
    const candidateReleaseError = gl.getError();
    check(
        'RG last release error matches guard',
        candidateReleaseError === (guarded ? 0 : gl.INVALID_OPERATION),
        { candidateReleaseError }
    );
    check('last owner releases RG GPU', live() === 1);
    ta.dispose();
    const referenceReleaseError = gl.getError();
    check(
        'RGBA release error matches guard',
        referenceReleaseError === (guarded ? 0 : gl.INVALID_OPERATION),
        { referenceReleaseError }
    );
    check('all GPU normals released', live() === 0);
    check(
        'retained RG source remains exact and available',
        retained.every(
            (v, i) => v === expected[Math.floor(i / 2) * 4 + (i % 2)]
        ) && tc.image.data === retained
    );
    renderer.initTexture(tc);
    check('disposed RG reinitializes once', live() === 1);
    check(
        'fresh RG pixels exact',
        read(tc, f.w, f.h, true, 'raw').every(
            (v, i) => v === (i % 4 < 2 ? expected[i] : i % 4 === 2 ? 0 : 255)
        )
    );
    tc.dispose();
    error('fresh RG release no error');
    check('fresh release no GPU normal', live() === 0);
    a.payload.bitmap.close();
    renderer.dispose();
    worker.terminate();
    canvas.remove();
    return {
        environment,
        guarded,
        checks,
        observations,
        cycles,
        calls,
        candidateReleaseError,
        referenceReleaseError,
        limits: [
            'RGBA transient generation plus RG packing; not a direct two-channel compute algorithm',
            'Dedicated prototype worker, not current TileWorker integration',
            'Nominal GPU texel storage and retained typed bytes observed, not native PSS/padding/bitmap allocation',
            'Simple plane shader passes use real decoder, not a whole-scene Android test',
            'Guard axis separate from format axis; without guard both formats retain the baseline disposal error',
        ],
    };
};
