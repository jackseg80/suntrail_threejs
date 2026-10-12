/* global window */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { chromium } from 'playwright';
import {
    plugins as fixturePlugins,
    root as source,
    main,
} from '../normal-rg8-shadows-local-2026-10-12/overlay.mjs';
import { plugin as poolPlugin } from '../normal-sampler-pool-local-2026-10-11/prepare.mjs';
const root = path
        .dirname(new URL(import.meta.url).pathname.slice(1))
        .replaceAll('\\', '/'),
    label = process.argv[2] ?? 'coverage-v1',
    dir = root + '/' + label;
assert(/^coverage-v[1-9]\d*$/.test(label));
assert(!fs.existsSync(dir));
fs.mkdirSync(dir);
const built =
    main +
    '/outputs/progressive-terrain/normal-rg8-android-guards-prepared-2026-10-12/built-probe-v2';
for (const file of [
    'bootstrap.mjs',
    'three-adapter.mjs',
    'boundaries.mjs',
    'fixture-state.mjs',
    'fixture-loader.mjs',
    'fixture.html',
])
    fs.copyFileSync(
        built + '/' + file,
        dir + '/' + file,
        fs.constants.COPYFILE_EXCL
    );
let fixture = fs.readFileSync(built + '/fixture.mjs', 'utf8');
const anchor = 'const depthFrame = render();';
assert.equal(fixture.split(anchor).length, 2);
fixture = fixture.replace(
    anchor,
    anchor +
        '\nawait window.coverageProbe({renderer,camera,scene:state.scene,shadow:light.shadow.map,tiles:[a,b,warm]});'
);
fs.writeFileSync(dir + '/fixture.mjs', fixture);
fs.copyFileSync(root + '/coverage.mjs', dir + '/coverage.mjs');
let bootstrap = fs.readFileSync(dir + '/bootstrap.mjs', 'utf8');
bootstrap =
    "import {measureCoverage} from './coverage.mjs';\n" +
    bootstrap +
    `\nwindow.coverageResults=[];
window.coverageProbe=async ({renderer,camera,scene,shadow,tiles})=>{
 const testCamera=camera.clone(),tile=tiles[0],radius=tile.tileSizeMeters*.2;
 testCamera.left=-radius;testCamera.right=radius;testCamera.top=radius;testCamera.bottom=-radius;testCamera.up.set(0,0,-1);testCamera.position.set(tile.worldX,5000,tile.worldZ);testCamera.lookAt(tile.worldX,0,tile.worldZ);testCamera.updateProjectionMatrix();testCamera.updateMatrixWorld();
 const original=tiles.map(t=>({t,shader:t.mesh.material.userData.shader,fallback:t.usesFallbackColor})),before={textures:renderer.info.memory.textures,render:{...renderer.info.render},target:renderer.getRenderTarget(),clear:renderer.getClearColor(shadow.texture.isTexture?tiles[0].mesh.material.color.clone():null).toArray(),alpha:renderer.getClearAlpha(),shadow:renderer.shadowMap.enabled};
 const run=(name,expected,changes)=>{try{changes?.();const r=measureCoverage({renderer,camera:testCamera,scene,shadow,tiles});window.coverageResults.push({name,expected,...r});if(r.admitted!==expected)throw Error('Coverage gate mismatch '+name);if(renderer.info.memory.textures!==before.textures)throw Error('Coverage texture leak');if(tiles.some((t,i)=>t.mesh.material.userData.shader!==original[i].shader))throw Error('Original shader mutated');}finally{for(const o of original)o.t.usesFallbackColor=o.fallback;}};
 run('complete-real-Tile',true);
 run('fallback-is-not-coverage',false,()=>{for(const t of tiles)t.usesFallbackColor=true;});
 testCamera.left=-tile.tileSizeMeters*1.5;testCamera.right=tile.tileSizeMeters*1.5;testCamera.top=tile.tileSizeMeters*1.5;testCamera.bottom=-tile.tileSizeMeters*1.5;testCamera.updateProjectionMatrix();run('same-tile-count-larger-footprint',false);
 const empty=measureCoverage({renderer,camera:testCamera,scene,shadow,tiles:[]});window.coverageResults.push({name:'empty',...empty});if(empty.ratio!==0||empty.admitted)throw Error('Empty coverage credited');
 if(renderer.getRenderTarget()!==before.target||renderer.getClearAlpha()!==before.alpha||renderer.shadowMap.enabled!==before.shadow||renderer.info.render.frame!==before.render.frame+4||Object.keys(before.render).some(k=>k!=='frame'&&renderer.info.render[k]!==before.render[k])||JSON.stringify(renderer.getClearColor(tiles[0].mesh.material.color.clone()).toArray())!==JSON.stringify(before.clear))throw Error('Renderer state or monotonic counter not preserved');
};`;
fs.writeFileSync(dir + '/bootstrap.mjs', bootstrap);
const plugins = fixturePlugins({ rg: true, guarded: false }, []),
    resolve = plugins[0].resolveId;
plugins[0].resolveId = function (id, importer) {
    const value = resolve.call(this, id, importer);
    return typeof value === 'string' && value.startsWith(source + '/')
        ? value.replace(source + '/', dir + '/')
        : value;
};
const server = await createServer({
    root: dir,
    configFile: false,
    publicDir: false,
    cacheDir: dir + '/cache',
    optimizeDeps: { noDiscovery: true, exclude: ['three'] },
    resolve: { alias: { three: dir + '/three-adapter.mjs' } },
    plugins: [poolPlugin(), ...plugins],
    worker: {
        plugins: () => [
            poolPlugin(),
            ...fixturePlugins({ rg: true, guarded: false }, []),
        ],
    },
    server: { host: '127.0.0.1', port: 0, fs: { allow: [main] } },
});
let browser;
const errors = [];
try {
    await server.listen();
    const base = 'http://127.0.0.1:' + server.httpServer.address().port;
    browser = await chromium.launch({
        headless: true,
        args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
    });
    const page = await browser.newPage();
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route('**/*', (r) =>
        r
            .request()
            .url()
            .startsWith(base + '/')
            ? r.continue()
            : r.abort()
    );
    await page.goto(base + '/fixture.html');
    await page.waitForFunction(() => typeof window.runCycle === 'function');
    await page.evaluate(() => {
        window.extendedShadowGuard = true;
        window.observeShaderOwners();
    });
    await page.evaluate(() =>
        window.runCycle({ cycle: 1, rg: true, guarded: true, recover: false })
    );
    const result = await page.evaluate(() => ({
        coverage: window.coverageResults,
        checks: window.partial.checks,
    }));
    assert.equal(result.coverage.length, 4);
    assert(result.checks.every((c) => c.passed));
    assert.deepEqual(errors, []);
    fs.writeFileSync(
        root + '/' + label + '-result.json',
        JSON.stringify({ ...result, errors, nativeQualified: false }, null, 2) +
            '\n',
        { flag: 'wx' }
    );
    console.log(
        JSON.stringify({
            coverage: result.coverage,
            priorChainChecks: result.checks.length,
        })
    );
} catch (e) {
    fs.writeFileSync(
        root + '/' + label + '-failure.json',
        JSON.stringify({ error: String(e.stack ?? e), errors }, null, 2) + '\n',
        { flag: 'wx' }
    );
    throw e;
} finally {
    await browser?.close();
    await server.close();
}
