/* global window */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { root, main, save, hash } from './assembly.mjs';
import { plugins as fixturePlugins } from '../normal-rg8-shadows-local-2026-10-12/overlay.mjs';
import { plugin as poolPlugin } from '../normal-sampler-pool-local-2026-10-11/prepare.mjs';
const attempt = process.argv[2];
assert(/^built-probe-v[1-9]\d*$/.test(attempt ?? ''));
const dir = root + '/' + attempt;
assert(!fs.existsSync(dir));
fs.mkdirSync(dir);
const source =
    main + '/outputs/progressive-terrain/normal-rg8-shadows-local-2026-10-12';
for (const file of [
    'fixture.mjs',
    'boundaries.mjs',
    'fixture-state.mjs',
    'fixture-loader.mjs',
    'fixture.html',
])
    fs.copyFileSync(
        source + '/' + file,
        dir + '/' + file,
        fs.constants.COPYFILE_EXCL
    );
const manifest = JSON.parse(
    fs.readFileSync(root + '/candidate/web-manifest.json')
);
const three = manifest.find((p) => /^assets\/three-[^/]+\.js$/.test(p.file));
const worker = manifest.find((p) =>
    /^assets\/tileWorker-[^/]+\.js$/.test(p.file)
);
assert(three && worker);
let bootstrap = fs.readFileSync(source + '/bootstrap.mjs', 'utf8');
assert(bootstrap.includes('super(...args);'));
bootstrap = bootstrap.replace(
    'super(...args);',
    'super(' +
        JSON.stringify('/@fs/' + root + '/candidate/dist/' + worker.file) +
        ', args[1]);'
);
fs.writeFileSync(dir + '/bootstrap.mjs', bootstrap, { flag: 'wx' });
const required = [
    'WebGLRenderer',
    'Scene',
    'Mesh',
    'Material',
    'MeshStandardMaterial',
    'MeshBasicMaterial',
    'MeshDepthMaterial',
    'Texture',
    'DataTexture',
    'DirectionalLight',
];
const adapter = `import * as reference from '/@fs/${main}/node_modules/three/build/three.module.js';
import * as built from '/@fs/${root}/candidate/dist/${three.file}';
const assembled={...reference};const mapping={};
for(const [name,value] of Object.entries(reference)){
 if(typeof value!=='function')continue;
 const code=Function.prototype.toString.call(value);
 const flag=code.match(/this\\.(is\\w+)\\s*=\\s*true/)?.[1];
 const type=code.match(/this\\.type\\s*=\\s*['"]([^'"]+)['"]/)?.[1];
 const prototypeFlag=Object.keys(value.prototype??{}).find(p=>p.startsWith('is')&&value.prototype[p]===true);
 const candidates=Object.entries(built).filter(([,candidate])=>{
  if(typeof candidate!=='function')return false;
  const text=Function.prototype.toString.call(candidate);
  if(flag&&text.includes('this.'+flag+'='))return true;
  if(type&&(text.includes('this.type="'+type+'"')||text.includes("this.type='"+type+"'")))return true;
  return !!prototypeFlag&&candidate.prototype?.[prototypeFlag]===true;
 });
 if(candidates.length===1){assembled[name]=candidates[0][1];mapping[name]=candidates[0][0];}
}
if(!mapping.OrthographicCamera&&mapping.DirectionalLight){assembled.OrthographicCamera=new assembled.DirectionalLight().shadow.camera.constructor;mapping.OrthographicCamera='DirectionalLight.shadow.camera.constructor';}
const required=${JSON.stringify(required)};
for(const name of required)if(!mapping[name])throw new Error('Built class not uniquely identified: '+name);
window.builtClassMapping=mapping;
${Object.keys(THREE)
    .map((name) => 'export const ' + name + '=assembled.' + name + ';')
    .join('\n')}
`;
fs.writeFileSync(dir + '/three-adapter.mjs', adapter, { flag: 'wx' });
const stubs = [
    'state',
    'vegetation',
    'poi',
    'buildings',
    'hydrology',
    'terrain',
    'networkMonitor',
    'config',
    'tileLoader',
];
const basePlugins = fixturePlugins({ rg: true, guarded: false }, []);
// Redirect only the existing fixture boundaries to this exact copied fixture.
const boundary = basePlugins[0];
const originalResolve = boundary.resolveId;
boundary.resolveId = function (id, importer) {
    const resolved = originalResolve.call(this, id, importer);
    return typeof resolved === 'string' && resolved.startsWith(source + '/')
        ? resolved.replace(source + '/', dir + '/')
        : resolved;
};
assert.equal(stubs.length, 9);
const server = await createServer({
    root: dir,
    configFile: false,
    publicDir: false,
    cacheDir: dir + '/cache',
    optimizeDeps: { noDiscovery: true, exclude: ['three'] },
    resolve: { alias: { three: dir + '/three-adapter.mjs' } },
    plugins: [poolPlugin(), ...basePlugins],
    worker: {
        plugins: () => [
            poolPlugin(),
            ...fixturePlugins({ rg: true, guarded: false }, []),
        ],
    },
    server: { host: '127.0.0.1', port: 0, fs: { allow: [main] } },
});
let browser;
try {
    await server.listen();
    const base = 'http://127.0.0.1:' + server.httpServer.address().port;
    browser = await chromium.launch({
        headless: true,
        args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
    });
    const page = await browser.newPage(),
        errors = [],
        external = [],
        consoleErrors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
        if (m.type() === 'error') consoleErrors.push(m.text());
    });
    await page.route('**/*', (route) => {
        if (
            !route
                .request()
                .url()
                .startsWith(base + '/')
        ) {
            external.push(route.request().url());
            return route.abort();
        }
        return route.continue();
    });
    await page.goto(base + '/fixture.html');
    await page.waitForFunction(() => typeof window.runCycle === 'function');
    await page.evaluate(() => {
        window.extendedShadowGuard = true;
        window.observeShaderOwners();
    });
    const row = await page.evaluate(() =>
        window.runCycle({ cycle: 1, rg: true, guarded: true, recover: true })
    );
    const frameSHA256 = hash(Buffer.from(row.pixels));
    delete row.pixels;
    delete row.depthPixels;
    const gold = JSON.parse(
        fs.readFileSync(source + '/shadows-v5/candidate-cycle-1.json')
    );
    assert.equal(frameSHA256, gold.frameSHA256);
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('HeapProfiler.collectGarbage');
    const weak = await page.evaluate(() => window.weakSnapshot());
    assert.equal(weak['normal-buffer'].alive, 0);
    const final = await page.evaluate(() => window.finishChain());
    assert(final.checks.every((c) => c.passed));
    assert(final.shadowTeardown.every((e) => e.error === 0));
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
    assert.deepEqual(consoleErrors, []);
    save('built-probe.json', {
        checks: final.checks,
        shadowTeardown: final.shadowTeardown,
        row,
        frameSHA256,
        weak,
        requiredClasses: required,
        mapping: await page.evaluate(() => window.builtClassMapping),
        three,
        worker,
        errors,
        consoleErrors,
        external,
        nativeQualified: false,
    });
    console.log(
        JSON.stringify({
            checks: final.checks.length,
            exactFrame: true,
            normalRetainedBytes: 0,
            deleteErrors: 0,
            minifiedRendererAndWorker: true,
        })
    );
} catch (error) {
    fs.writeFileSync(
        dir + '/failure.json',
        JSON.stringify(
            { message: error.message, stack: error.stack },
            null,
            2
        ) + '\n',
        { flag: 'wx' }
    );
    throw error;
} finally {
    await browser?.close();
    await server.close();
}
