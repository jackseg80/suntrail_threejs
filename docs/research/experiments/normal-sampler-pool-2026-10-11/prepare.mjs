import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { format } from 'prettier';
export const main = 'D:/Python/suntrail_threejs';
export const root = path
    .dirname(fileURLToPath(import.meta.url))
    .replaceAll('\\', '/');
export const file = 'src/modules/materialPool.ts';
export const hash = (bytes) =>
    crypto.createHash('sha256').update(bytes).digest('hex');
const extension = `
const terrainSamplerNames = [
    'uElevationMap', 'uNormalMap', 'uOverlayMap', 'uWaterMask',
] as const;
type SamplerSlots = Partial<Record<(typeof terrainSamplerNames)[number], THREE.IUniform<THREE.Texture | null>>>;
`;
const methods = `
    // One slot per terrain sampler and material, independent of shader generations.
    // Weak keys do not keep disposed materials alive; no historical shader list is kept.
    private samplerSlots = new WeakMap<THREE.Material, SamplerSlots>();

    private bindSamplers(material: THREE.Material, onCompile: THREE.Material['onBeforeCompile']): void {
        const slots = this.samplerSlots.get(material) ?? {};
        this.samplerSlots.set(material, slots);
        const wrapped: THREE.Material['onBeforeCompile'] = function(this: THREE.Material, shader, renderer) {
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
`;
function replace(source, needle, replacement, count = 1) {
    assert.equal(source.split(needle).length - 1, count, needle);
    return source.replaceAll(needle, replacement);
}
export function candidateEntries() {
    const pin = JSON.parse(fs.readFileSync(root + '/source-manifest.json'));
    assert.equal(hash(fs.readFileSync(main + '/' + file)), pin.originalSHA256);
    const source = fs.readFileSync(root + '/candidate/' + file, 'utf8');
    assert.equal(hash(source), pin.candidateSHA256);
    return new Map([[file, source]]);
}
export function plugin(served = []) {
    const source = candidateEntries().get(file),
        target = main + '/' + file;
    return {
        name: 'isolated-bounded-terrain-samplers',
        enforce: 'pre',
        load(id) {
            if (id.replaceAll('\\', '/').split('?')[0] === target) {
                served.push({ id, sha256: hash(source) });
                return source;
            }
        },
    };
}
if (process.argv[1]?.replaceAll('\\', '/') === root + '/prepare.mjs') {
    assert(!fs.existsSync(root + '/candidate'));
    const original = fs.readFileSync(main + '/' + file, 'utf8');
    let source = replace(
        original,
        'class MaterialPool {',
        extension + '\nclass MaterialPool {' + methods
    );
    source = replace(
        source,
        'mat.onBeforeCompile = onCompile;',
        'this.bindSamplers(mat, onCompile);',
        3
    );
    source = replace(
        source,
        'material.map = null;',
        'this.clearSamplers(material);\n            material.map = null;'
    );
    source = replace(
        source,
        '} else if (material instanceof THREE.MeshDepthMaterial) {',
        '} else if (material instanceof THREE.MeshDepthMaterial) {\n            this.clearSamplers(material);'
    );
    source = replace(
        source,
        '(m) => m.dispose()',
        '(m) => { this.clearSamplers(m); m.dispose(); }'
    );
    source = await format(source, {
        parser: 'typescript',
        tabWidth: 4,
        singleQuote: true,
    });
    fs.mkdirSync(path.dirname(root + '/candidate/' + file), {
        recursive: true,
    });
    fs.writeFileSync(root + '/candidate/' + file, source, { flag: 'wx' });
    fs.writeFileSync(
        root + '/source-manifest.json',
        JSON.stringify(
            {
                file,
                originalSHA256: hash(original),
                candidateSHA256: hash(source),
            },
            null,
            2
        ) + '\n',
        { flag: 'wx' }
    );
    console.log('One materialPool candidate created; main source unchanged.');
}
