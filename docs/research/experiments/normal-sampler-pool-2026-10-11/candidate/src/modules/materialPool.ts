import * as THREE from 'three';
import { state } from './state';

/**
 * Interface pour les uniforms du shader de terrain.
 */
export interface TerrainUniforms {
    uElevationMap: { value: THREE.Texture | null };
    uNormalMap: { value: THREE.Texture | null };
    uOverlayMap: { value: THREE.Texture | null };
    uExaggeration: { value: number };
    uShowSlopes: { value: number };
    uShowHydrology: { value: number };
    uTime: { value: number };
    uTileSize: { value: number };
    uElevOffset: { value: THREE.Vector2 };
    uElevScale: { value: number };
    uColorOffset: { value: THREE.Vector2 };
    uColorScale: { value: number };
    uHasOverlay: { value: boolean };
}

/**
 * Renvoie la taille max du pool selon le preset de performance (v5.62.0).
 * Plus de matériaux en Ultra (plus de tuiles visibles), moins en Eco.
 */
function getMaxPoolSize(): number {
    switch (state.PERFORMANCE_PRESET) {
        case 'ultra':
            return 24;
        case 'performance':
            return 18;
        case 'balanced':
            return 12;
        default:
            return 6; // eco
    }
}

/**
 * Pool de matériaux pour optimiser les performances (v5.6.4).
 * Réutilise les matériaux Three.js pour éviter les micro-saccades de compilation de shaders.
 */

const terrainSamplerNames = [
    'uElevationMap',
    'uNormalMap',
    'uOverlayMap',
    'uWaterMask',
] as const;
type SamplerSlots = Partial<
    Record<
        (typeof terrainSamplerNames)[number],
        THREE.IUniform<THREE.Texture | null>
    >
>;

class MaterialPool {
    // One slot per terrain sampler and material, independent of shader generations.
    // Weak keys do not keep disposed materials alive; no historical shader list is kept.
    private samplerSlots = new WeakMap<THREE.Material, SamplerSlots>();

    private bindSamplers(
        material: THREE.Material,
        onCompile: THREE.Material['onBeforeCompile']
    ): void {
        const slots = this.samplerSlots.get(material) ?? {};
        this.samplerSlots.set(material, slots);
        const wrapped: THREE.Material['onBeforeCompile'] = function (
            this: THREE.Material,
            shader,
            renderer
        ) {
            onCompile.call(this, shader, renderer);
            for (const name of terrainSamplerNames) {
                const incoming = shader.uniforms[name];
                if (!incoming) continue;
                const slot = slots[name] ?? incoming;
                slot.value = incoming.value;
                slots[name] = slot;
                shader.uniforms[name] = slot;
            }
        };
        // Three's default program key uses this string. Preserve each callback's key
        // instead of giving all wrapped terrain/depth callbacks the same program key.
        wrapped.toString = () => onCompile.toString();
        material.onBeforeCompile = wrapped;
    }

    private clearSamplers(material: THREE.Material): void {
        const slots = this.samplerSlots.get(material);
        const current = material.userData.shader?.uniforms;
        for (const name of terrainSamplerNames) {
            if (slots?.[name]) slots[name].value = null;
            // Also handle an attached shader that did not run this pool's callback.
            if (current?.[name]) current[name].value = null;
        }
    }

    private standardPool: THREE.MeshStandardMaterial[] = [];
    private basicPool: THREE.MeshBasicMaterial[] = [];
    private depthPool: THREE.MeshDepthMaterial[] = [];

    /**
     * Acquiert un matériau depuis le pool ou en crée un nouveau.
     */
    acquire(is2D: boolean, onCompile: (shader: any) => void): THREE.Material {
        if (is2D) {
            const mat =
                this.basicPool.pop() ||
                new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 });
            this.bindSamplers(mat, onCompile);
            return mat;
        } else {
            const mat =
                this.standardPool.pop() ||
                new THREE.MeshStandardMaterial({
                    roughness: 1.0,
                    metalness: 0.0,
                    transparent: true,
                    opacity: 0,
                });
            this.bindSamplers(mat, onCompile);
            return mat;
        }
    }

    /**
     * Acquiert un matériau de profondeur depuis le pool.
     */
    acquireDepth(onCompile: (shader: any) => void): THREE.MeshDepthMaterial {
        const mat =
            this.depthPool.pop() ||
            new THREE.MeshDepthMaterial({
                depthPacking: THREE.RGBADepthPacking,
                alphaTest: 0.5,
            });
        this.bindSamplers(mat, onCompile);
        return mat;
    }

    /**
     * Relâche un matériau dans le pool après usage.
     */
    release(material: THREE.Material): void {
        if (!material) return;

        // Reset des textures pour libérer les références du cache
        if (
            material instanceof THREE.MeshStandardMaterial ||
            material instanceof THREE.MeshBasicMaterial
        ) {
            this.clearSamplers(material);
            material.map = null;
            material.opacity = 0;
            material.transparent = true;

            // Nettoyage des uniforms personnalisés via userData
            if (
                (material as any).userData &&
                (material as any).userData.shader
            ) {
                const shader = (material as any).userData.shader;
                if (shader.uniforms) {
                    if (shader.uniforms.uElevationMap)
                        shader.uniforms.uElevationMap.value = null;
                    if (shader.uniforms.uNormalMap)
                        shader.uniforms.uNormalMap.value = null;
                    if (shader.uniforms.uOverlayMap)
                        shader.uniforms.uOverlayMap.value = null;
                }
            }

            if (material instanceof THREE.MeshStandardMaterial) {
                if (this.standardPool.length < getMaxPoolSize())
                    this.standardPool.push(material);
                else material.dispose();
            } else {
                if (this.basicPool.length < getMaxPoolSize())
                    this.basicPool.push(material);
                else material.dispose();
            }
        } else if (material instanceof THREE.MeshDepthMaterial) {
            this.clearSamplers(material);
            if (
                (material as any).userData &&
                (material as any).userData.shader
            ) {
                const shader = (material as any).userData.shader;
                if (shader.uniforms && shader.uniforms.uElevationMap)
                    shader.uniforms.uElevationMap.value = null;
            }
            if (this.depthPool.length < getMaxPoolSize())
                this.depthPool.push(material);
            else material.dispose();
        }
    }

    /**
     * Vide le pool et détruit physiquement les matériaux.
     */
    disposeAll(): void {
        [...this.standardPool, ...this.basicPool, ...this.depthPool].forEach(
            (m) => {
                this.clearSamplers(m);
                m.dispose();
            }
        );
        this.standardPool = [];
        this.basicPool = [];
        this.depthPool = [];
    }
}

export const materialPool = new MaterialPool();
