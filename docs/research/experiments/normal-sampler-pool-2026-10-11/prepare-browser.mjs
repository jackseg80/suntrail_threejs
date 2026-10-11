import fs from 'node:fs';
import assert from 'node:assert/strict';
import { format } from 'prettier';
import { root, main } from './prepare.mjs';
const previous =
    main + '/outputs/progressive-terrain/normal-rg8-chain-local-2026-10-11';
for (const name of [
    'overlay.mjs',
    'bootstrap.mjs',
    'boundaries.mjs',
    'fixture-loader.mjs',
    'fixture-state.mjs',
    'fixture.html',
])
    fs.copyFileSync(
        previous + '/' + name,
        root + '/' + name,
        fs.constants.COPYFILE_EXCL
    );
let fixture = fs.readFileSync(previous + '/fixture.mjs', 'utf8');
const replace = (needle, replacement) => {
    assert.equal(fixture.split(needle).length - 1, 1, needle);
    fixture = fixture.replace(needle, replacement);
};
replace('function render() {', 'function render(packedDepth = false) {');
replace(
    'output[i + 3] === 255 &&',
    '(packedDepth || output[i + 3] === 255) &&'
);
replace(
    'async function blobRaster',
    `function renderDepth() {
    const meshes = state.scene.children.filter(o => o.isMesh);
    const materials = meshes.map(m => m.material);
    const depthMaps = meshes.map(m => m.customDepthMaterial?.map);
    try {
        for (const mesh of meshes) {
            check('actual terrain depth material available', mesh.customDepthMaterial?.isMeshDepthMaterial);
            // WebGLShadowMap.getDepthMaterial copies the surface map for UV/alpha.
            // This direct pass isolates the custom depth shader without a shadow RT.
            mesh.customDepthMaterial.map = mesh.material.map;
            mesh.material = mesh.customDepthMaterial;
        }
        // Packed depth encodes data in alpha; check coverage independently of opacity.
        const pixels = render(true);
        for (const mesh of meshes) check('actual depth callback compiled', !!mesh.material.userData.shader?.uniforms.uElevationMap?.value);
        return pixels;
    } finally { meshes.forEach((m, i) => {m.customDepthMaterial.map = depthMaps[i]; m.material = materials[i];}); }
}
async function blobRaster`
);
replace(
    'const beforeFrame = render(),',
    'const depthFrame = renderDepth();\n    const beforeFrame = render(),'
);
replace(
    'const restoredFrame = render(),',
    "check('actual depth pixels survive restoration', equal(depthFrame, renderDepth()));\n    const restoredFrame = render(),"
);
replace(
    'pixels: [...beforeFrame],',
    'pixels: [...beforeFrame],\n        depthPixels: [...depthFrame],'
);
replace(
    `args[args.length - 1] = (shader) => {
                callback(shader);`,
    `args[args.length - 1] = function(shader, renderer) {
                callback.call(this, shader, renderer);`
);
replace(
    'material = original(...args);',
    'args[args.length - 1].toString = () => callback.toString();\n            material = original(...args);'
);
// The old fixture's cleanup hook is not available in this run: the actual virtual
// materialPool must do all cleanup. Retain weak diagnostic observations only.
const hook = fixture.indexOf('let historicalCleanupMs = 0;');
assert(hook > 0);
fixture = fixture.slice(0, hook);
fixture += `
window.boundedCollectionProbe = () => {
    let currentTexture = new THREE.Texture();
    const material = materialPool.acquire(true, shader => {
        shader.uniforms.uNormalMap = {value:currentTexture};
    });
    const generations = [];
    for (let i = 0; i < 200; i++) {
        const shader = {uniforms:{}};
        material.onBeforeCompile(shader, renderer);
        generations.push(new WeakRef(shader.uniforms));
    }
    materialPool.release(material);
    currentTexture = null;
    window.generationProbe = {generations:generations, material:new WeakRef(material)};
    return {generations:200};
};
window.generationCollectionSnapshot = () => ({
    collected: window.generationProbe.generations.filter(r => !r.deref()).length,
    retainedNormalSlots: window.generationProbe.generations.filter(r => r.deref()?.uNormalMap?.value).length,
});
window.runBasicCycles = async () => {
    state.IS_2D_MODE = true;
    const frames = [];
    let previous;
    for (let cycle = 1; cycle <= 2; cycle++) {
        configureFixture({elev:await blobRaster(512), color:await blobRaster(512,true)});
        const tile = new Tile(8192,8192,14,'basic-'+cycle);
        activeTiles.set(tile.key,tile);
        await tile.load(); await waitMeshes([tile]);
        const material = tile.mesh.material;
        check('actual 2D basic material', material.isMeshBasicMaterial);
        if (previous) check('actual 2D pool reuse', material === previous);
        frames.push([...render()]);
        tile.dispose(); activeTiles.delete(tile.key); disposeAllCachedTiles();
        check('actual 2D basic samplers released', ['uNormalMap','uElevationMap','uOverlayMap','uWaterMask'].every(n => !material.userData.shader.uniforms[n].value));
        previous = material;
    }
    state.IS_2D_MODE = false;
    return frames;
};
`;
fixture = await format(fixture, {
    parser: 'babel',
    tabWidth: 4,
    singleQuote: true,
});
fs.writeFileSync(root + '/fixture.mjs', fixture, { flag: 'wx' });
console.log(
    'Small fixture copied and extended; actual sources served virtually.'
);
