import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { chromium } from 'playwright';
const root = path.dirname(fileURLToPath(import.meta.url));
const main = 'D:/Python/suntrail_threejs';
const attempt = process.argv[2];
assert(
    /^audit-v[1-9]\d*$/.test(attempt ?? ''),
    'New explicit attempt required'
);
const dir = root + '/' + attempt;
assert(!fs.existsSync(dir), 'Preserve consumed attempts');
fs.mkdirSync(dir);
const write = (file, value) =>
    fs.writeFileSync(dir + '/' + file, JSON.stringify(value, null, 2) + '\n', {
        flag: 'wx',
    });
const hash = (file) =>
    crypto
        .createHash('sha256')
        .update(fs.readFileSync(main + '/' + file))
        .digest('hex');
const files = [
    'src/modules/terrain/Tile.ts',
    'src/modules/terrain/normalEncoding.ts',
    'src/workers/terrainNormals.ts',
    'src/workers/tileWorker.ts',
    'src/modules/workerManager.ts',
    'src/modules/tileCache.ts',
    'src/modules/boundedCache.ts',
    'src/modules/tileResponseMerge.ts',
    'src/modules/scene.ts',
    'node_modules/three/package.json',
    'node_modules/three/src/textures/Texture.js',
    'node_modules/three/src/renderers/webgl/WebGLTextures.js',
    'node_modules/three/src/renderers/WebGLRenderer.js',
    'node_modules/three/src/core/EventDispatcher.js',
    'node_modules/three/build/three.module.js',
    'node_modules/three/build/three.core.js',
];
const source = fs.readFileSync(main + '/' + files[0], 'utf8');
const block = source.match(
    /            if \(data.normalBitmap\) \{[\s\S]*?\n            \}/
)?.[0];
assert(block && block.includes('this.normalTex.needsUpdate = true;'));
const generated =
    'import * as THREE from "three";\nexport function normalTexture(normalBitmap){const data={normalBitmap};const holder={};(function(){\n' +
    block +
    '\n}).call(holder);return holder.normalTex;}\n';
const factory = root + '/tile-factory.mjs';
if (fs.existsSync(factory))
    assert.equal(fs.readFileSync(factory, 'utf8'), generated);
else fs.writeFileSync(factory, generated, { flag: 'wx' });
for (const file of [
    'fixture.html',
    'fixture.mjs',
    'run.mjs',
    'tile-factory.mjs',
])
    fs.copyFileSync(
        root + '/' + file,
        dir + '/' + file,
        fs.constants.COPYFILE_EXCL
    );
write('preflight.json', {
    at: new Date().toISOString(),
    sourceHead: execFileSync('git', ['rev-parse', 'HEAD'], {
        cwd: main,
        encoding: 'utf8',
        windowsHide: true,
    }).trim(),
    installedThree: JSON.parse(
        fs.readFileSync(main + '/node_modules/three/package.json')
    ).version,
    inputs: files.map((file) => ({ file, sha256: hash(file) })),
    normalTextureExactSourceBlock: block,
    normalFactorySHA256: hash(path.relative(main, factory)),
});
const server = await createServer({
    root,
    configFile: false,
    publicDir: false,
    cacheDir: root + '/browser-cache',
    optimizeDeps: { noDiscovery: true, include: ['three'] },
    server: { host: '127.0.0.1', port: 0, fs: { allow: [main] } },
});
let browser;
let page;
const errors = [],
    external = [];
try {
    await server.listen();
    const base = 'http://127.0.0.1:' + server.httpServer.address().port;
    browser = await chromium.launch({
        headless: true,
        args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
    });
    page = await browser.newPage();
    page.on('pageerror', (e) =>
        errors.push({ kind: 'page', message: e.message })
    );
    page.on('console', (m) => {
        if (m.type() === 'error')
            errors.push({ kind: 'console', message: m.text() });
    });
    await page.route('**/*', (route) => {
        const url = route.request().url();
        if (!url.startsWith(base + '/') && !url.startsWith('data:')) {
            external.push(url);
            return route.abort();
        }
        return route.continue();
    });
    await page.goto(base + '/fixture.html');
    await page.waitForFunction(() => typeof window.audit === 'function');
    const result = await page.evaluate(() =>
        Promise.race([
            window.audit(),
            new Promise((_, reject) =>
                setTimeout(
                    () => reject(new Error('Audit wall budget 30 seconds')),
                    30000
                )
            ),
        ])
    );
    write('results.json', result);
    assert(result.checks.every((c) => c.passed));
    assert.equal(errors.length, 0);
    assert.equal(external.length, 0);
    write('receipt.json', {
        at: new Date().toISOString(),
        passed: true,
        checks: result.checks.length,
        errors,
        external,
    });
    console.log(
        JSON.stringify({
            attempt,
            checks: result.checks.length,
            environment: result.environment,
            passed: true,
        })
    );
} catch (e) {
    if (page)
        write(
            'partial.json',
            await page.evaluate(() => window.auditPartial ?? null)
        );
    write('failure.json', {
        at: new Date().toISOString(),
        message: e.message,
        errors,
        external,
    });
    throw e;
} finally {
    await browser?.close();
    await server.close();
}
