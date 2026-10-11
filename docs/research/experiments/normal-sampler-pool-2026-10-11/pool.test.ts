import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { materialPool } from 'D:/Python/suntrail_threejs/src/modules/materialPool';

vi.mock('D:/Python/suntrail_threejs/src/modules/state', () => ({
    state: { PERFORMANCE_PRESET: 'balanced' },
}));
const names = [
    'uElevationMap',
    'uNormalMap',
    'uOverlayMap',
    'uWaterMask',
] as const;
type Shader = Parameters<THREE.Material['onBeforeCompile']>[0];
const compile = (
    material: THREE.Material,
    renderer = {} as THREE.WebGLRenderer
) => {
    const shader = { uniforms: {} } as Shader;
    material.onBeforeCompile(shader, renderer);
    return shader;
};
const factories = [
    [
        'standard',
        (cb: (shader: Shader) => void) => materialPool.acquire(false, cb),
    ],
    ['basic', (cb: (shader: Shader) => void) => materialPool.acquire(true, cb)],
    ['depth', (cb: (shader: Shader) => void) => materialPool.acquireDepth(cb)],
] as const;
beforeEach(() => materialPool.disposeAll());

describe('bounded material sampler ownership candidate', () => {
    for (const [kind, acquire] of factories) {
        it(
            kind +
                ': shares at most four slots across 200 compilations and clears every generation',
            () => {
                const texture = new THREE.Texture();
                const mat = acquire((shader) => {
                    mat.userData.shader = shader;
                    for (const name of names)
                        shader.uniforms[name] = { value: texture };
                    shader.uniforms.otherValue = { value: 42 };
                });
                const shaders = Array.from({ length: 200 }, () => compile(mat));
                expect(
                    new Set(
                        shaders.flatMap((s) => names.map((n) => s.uniforms[n]))
                    ).size
                ).toBe(4);
                for (const s of shaders)
                    for (const name of names)
                        expect(s.uniforms[name].value).toBe(texture);
                const dispose = vi.spyOn(texture, 'dispose');
                materialPool.release(mat);
                for (const s of shaders) {
                    for (const name of names)
                        expect(s.uniforms[name].value).toBeNull();
                    expect(s.uniforms.otherValue.value).toBe(42);
                }
                expect(dispose).not.toHaveBeenCalled();
            }
        );
        it(
            kind +
                ': pooled reuse updates old shader slots without affecting another material',
            () => {
                const textureA = new THREE.Texture(),
                    textureB = new THREE.Texture();
                const cb = (texture: THREE.Texture) => (shader: Shader) => {
                    for (const name of names)
                        shader.uniforms[name] = { value: texture };
                };
                const a = acquire(cb(textureA)),
                    peer = acquire(cb(textureA));
                const first = compile(a),
                    other = compile(peer);
                materialPool.release(a);
                const reused = acquire(cb(textureB));
                expect(reused).toBe(a);
                const next = compile(reused);
                for (const name of names) {
                    expect(first.uniforms[name]).toBe(next.uniforms[name]);
                    expect(first.uniforms[name].value).toBe(textureB);
                    expect(other.uniforms[name].value).toBe(textureA);
                }
                materialPool.release(reused);
                for (const name of names)
                    expect(other.uniforms[name].value).toBe(textureA);
                materialPool.release(peer);
            }
        );
        it(kind + ': cleans before disposal when the pool is full', () => {
            const mats = Array.from({ length: 13 }, () =>
                acquire((shader) => {
                    for (const name of names)
                        shader.uniforms[name] = { value: new THREE.Texture() };
                })
            );
            const shaders = mats.map((m) => compile(m));
            const disposed = vi.spyOn(mats[12], 'dispose');
            for (const m of mats) materialPool.release(m);
            expect(disposed).toHaveBeenCalledOnce();
            for (const s of shaders)
                for (const name of names)
                    expect(s.uniforms[name].value).toBeNull();
        });
        it(
            kind + ': reuses compiled uniforms without a new compilation',
            () => {
                const firstTexture = new THREE.Texture(),
                    nextTexture = new THREE.Texture();
                const mat = acquire((shader) => {
                    mat.userData.shader = shader;
                    for (const name of names)
                        shader.uniforms[name] = { value: firstTexture };
                });
                const first = compile(mat),
                    current = compile(mat);
                materialPool.release(mat);
                const callback = vi.fn();
                const reused = acquire(callback);
                expect(reused).toBe(mat);
                // Tile updates the current compiled uniforms directly on a warm reuse.
                for (const name of names)
                    current.uniforms[name].value = nextTexture;
                for (const name of names)
                    expect(first.uniforms[name].value).toBe(nextTexture);
                expect(callback).not.toHaveBeenCalled();
                materialPool.release(reused);
                for (const name of names)
                    expect(first.uniforms[name].value).toBeNull();
            }
        );
    }
    it('preserves callback receiver, renderer, ordering and default/distinct/custom program keys', () => {
        const renderer = {} as THREE.WebGLRenderer;
        let receiver: unknown, argument: unknown;
        const callback = function (
            this: THREE.Material,
            shader: Shader,
            supplied?: THREE.WebGLRenderer
        ) {
            receiver = this;
            argument = supplied;
            shader.uniforms.uNormalMap = { value: new THREE.Texture() };
        };
        const a = materialPool.acquire(false, callback);
        expect(a.customProgramCacheKey()).toBe(callback.toString());
        compile(a, renderer);
        expect(receiver).toBe(a);
        expect(argument).toBe(renderer);
        const different = materialPool.acquire(false, (s) => {
            s.uniforms.test = { value: 1 };
        });
        expect(different.customProgramCacheKey()).not.toBe(
            a.customProgramCacheKey()
        );
        const custom = () => 'explicit-tile-key';
        a.customProgramCacheKey = custom;
        materialPool.release(a);
        const reused = materialPool.acquire(false, callback);
        expect(reused.customProgramCacheKey).toBe(custom);
        expect(reused.customProgramCacheKey()).toBe('explicit-tile-key');
        materialPool.release(reused);
        materialPool.release(different);
    });
    it('missing uniforms remain missing and manually attached current samplers also clear', () => {
        const m = materialPool.acquireDepth(() => {});
        expect(Object.keys(compile(m).uniforms)).toEqual([]);
        m.userData.shader = {
            uniforms: Object.fromEntries(
                names.map((n) => [n, { value: new THREE.Texture() }])
            ),
        };
        materialPool.release(m);
        for (const n of names)
            expect(m.userData.shader.uniforms[n].value).toBeNull();
    });
    it('disposeAll clears pooled bindings even if external code repopulated a released shader', () => {
        const m = materialPool.acquire(true, (shader) => {
            shader.uniforms.uWaterMask = { value: new THREE.Texture() };
        });
        const s = compile(m);
        materialPool.release(m);
        s.uniforms.uWaterMask.value = new THREE.Texture();
        materialPool.disposeAll();
        expect(s.uniforms.uWaterMask.value).toBeNull();
    });
});
