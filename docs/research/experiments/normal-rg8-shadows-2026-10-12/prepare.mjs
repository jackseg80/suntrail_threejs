import fs from 'node:fs';
import assert from 'node:assert/strict';
import { format } from 'prettier';
const main = 'D:/Python/suntrail_threejs',
    root =
        main +
        '/outputs/progressive-terrain/normal-rg8-shadows-local-2026-10-12';
const prior =
    main + '/outputs/progressive-terrain/normal-sampler-pool-local-2026-10-11';
for (const name of [
    'overlay.mjs',
    'bootstrap.mjs',
    'boundaries.mjs',
    'fixture-loader.mjs',
    'fixture-state.mjs',
    'fixture.html',
])
    fs.copyFileSync(
        prior + '/' + name,
        root + '/' + name,
        fs.constants.COPYFILE_EXCL
    );
let fixture = fs.readFileSync(prior + '/fixture.mjs', 'utf8');
function replace(needle, value) {
    assert.equal(fixture.split(needle).length - 1, 1, needle);
    fixture = fixture.replace(needle, value);
}
replace(
    'const extent = 40075016.686 / 2 ** 14;',
    `const extent = 40075016.686 / 2 ** 14;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFShadowMap;
light.castShadow=true;
light.shadow.mapSize.set(512,512);
Object.assign(light.shadow.camera,{left:-extent,right:extent,top:extent,bottom:-extent,near:1,far:10000});
light.shadow.camera.updateProjectionMatrix();
light.shadow.bias=-0.0001;
const occluder=new THREE.Mesh(new THREE.BoxGeometry(extent*.16,300,extent*.16),new THREE.MeshStandardMaterial({color:0xcccccc}));
occluder.position.set(0,260,0);occluder.castShadow=true;state.scene.add(occluder);
`
);
replace(
    'const depthFrame = renderDepth();',
    `const initialShadowFrame=render();
    check('actual shadow target and depth texture allocated', !!light.shadow.map?.depthTexture);
    for(const tile of [a,b,warm]) check('actual depth callback compiled by ShadowMap',!!tile.mesh.customDepthMaterial.userData.shader?.uniforms.uElevationMap.value);
    light.castShadow=false;renderer.shadowMap.enabled=false;
    const withoutShadow=render();
    light.castShadow=true;renderer.shadowMap.enabled=true;
    const depthFrame=render();
    let shadowChangedPixels=0;
    for(let i=0;i<depthFrame.length;i+=4) if(depthFrame[i]!==withoutShadow[i]||depthFrame[i+1]!==withoutShadow[i+1]||depthFrame[i+2]!==withoutShadow[i+2])shadowChangedPixels++;
    check('actual visible shadow changes more than 50 pixels',shadowChangedPixels>50,{shadowChangedPixels});
    check('shadow toggle returns exact pixels',equal(initialShadowFrame,depthFrame));`
);
replace('auxiliaryTextureCount === 1', 'auxiliaryTextureCount === 3');
replace(
    "'one shared renderer auxiliary resource'",
    "'renderer auxiliary DFG plus shadow color/depth'"
);
replace('equal(depthFrame, renderDepth())', 'equal(depthFrame, render())');
replace(
    '        depthPixels: [...depthFrame],',
    '        depthPixels: [...depthFrame],\n        shadowChangedPixels,'
);
replace(
    '    materialPool.disposeAll();\n    disposeAllGeometries();\n    renderer.dispose();',
    `    materialPool.disposeAll();
    disposeAllGeometries();
    occluder.geometry.dispose();occluder.material.dispose();state.scene.remove(occluder);
    light.shadow.dispose();
    check('shadow target disposal has no GL error',gl.getError()===0);
    check('shadow target textures released',renderer.info.memory.textures===1);
    renderer.dispose();`
);
const start = fixture.indexOf('function renderDepth() {'),
    end = fixture.indexOf('async function blobRaster', start);
assert(start > 0 && end > start);
fixture = fixture.slice(0, start) + fixture.slice(end);
fixture = await format(fixture, {
    parser: 'babel',
    tabWidth: 4,
    singleQuote: true,
    trailingComma: 'es5',
});
fs.writeFileSync(root + '/fixture.mjs', fixture, { flag: 'wx' });
console.log('Small full PCF shadow fixture prepared.');
