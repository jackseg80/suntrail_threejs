import fs from 'node:fs';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import http from 'node:http';
import { build } from 'esbuild';
import { chromium } from 'playwright';
import { plugins as previous } from '../normal-rg8-android-prepared-2026-10-12/assembly.mjs';
import { plugins as guards } from '../normal-rg8-android-guards-prepared-2026-10-12/assembly.mjs';
import { main, root, plugin } from './assembly.mjs';
import { admitContentPair } from './content.mjs';
const results = [],
    hash = (b) => crypto.createHash('sha256').update(b).digest('hex');
for (const variant of ['reference', 'candidate']) {
    const previousPlugins =
            variant === 'candidate' ? guards() : previous('reference'),
        served = [];
    const compiled = await build({
        entryPoints: [root + '/fixture.mjs'],
        write: false,
        bundle: true,
        format: 'esm',
        platform: 'browser',
        minify: true,
        plugins: [
            {
                name: 'real-cache-with-isolated-boundaries',
                setup(b) {
                    b.onLoad({ filter: /\.[cm]?[jt]s$/ }, async (args) => {
                        const file = args.path.replaceAll('\\', '/');
                        if (file === main + '/src/modules/state.ts')
                            return {
                                contents: `export const state={PERFORMANCE_PRESET:'balanced',MAP_SOURCE:'swisstopo',RESOLUTION:64,RANGE:5,ZOOM:14,IS_2D_MODE:false,isProcessingTiles:false,RELIEF_EXAGGERATION:2,SHADOWS:true,originTile:{x:8557,y:5786,z:14}};`,
                                loader: 'ts',
                            };
                        if (file === main + '/src/modules/utils.ts')
                            return {
                                contents:
                                    'export const isMobileDevice=()=>true;',
                                loader: 'ts',
                            };
                        if (
                            file === main + '/src/modules/tileCache.ts' ||
                            file ===
                                main +
                                    '/node_modules/three/build/three.module.js'
                        ) {
                            let code = fs.readFileSync(file, 'utf8');
                            for (const p of [...previousPlugins, plugin()])
                                if (typeof p.transform === 'function') {
                                    const out = await p.transform(code, file);
                                    if (out !== undefined)
                                        code =
                                            typeof out === 'string'
                                                ? out
                                                : out.code;
                                }
                            served.push({
                                file: file.slice(main.length + 1),
                                sha256: hash(code),
                            });
                            return {
                                contents: code,
                                loader: file.endsWith('.ts') ? 'ts' : 'js',
                            };
                        }
                    });
                },
            },
        ],
    });
    const source = compiled.outputFiles[0].contents;
    fs.mkdirSync(root + '/built', { recursive: true });
    fs.writeFileSync(root + '/built/' + variant + '.mjs', source);
    fs.writeFileSync(
        root + '/built-' + variant + '-manifest.json',
        JSON.stringify(
            {
                served,
                bundleSHA256: hash(source),
                bytes: source.length,
                stateAndDeviceBoundaryStubbed: true,
                cacheImplementationReal: true,
                workersAndSceneNotLoaded: true,
            },
            null,
            2
        ) + '\n'
    );
    const server = http.createServer((req, res) => {
        if (req.url.startsWith('/fixture.mjs')) {
            res.setHeader('Content-Type', 'text/javascript');
            res.end(source);
        } else if (req.url.startsWith('/?') || req.url === '/') {
            res.setHeader('Content-Type', 'text/html');
            res.end(
                '<!doctype html><script type="module" src="/fixture.mjs"></script>'
            );
        } else {
            res.writeHead(404);
            res.end();
        }
    });
    let browser;
    const errors = [];
    try {
        await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
        const base = 'http://127.0.0.1:' + server.address().port;
        browser = await chromium.launch({ headless: true, timeout: 20000 });
        const page = await browser.newPage();
        page.on('pageerror', (e) => errors.push(e.message));
        await page.route('**/*', (r) =>
            r.request().url().startsWith(base) ? r.continue() : r.abort()
        );
        await page.goto(base + '/?mode=test&variant=' + variant, {
            timeout: 10000,
        });
        await page.waitForFunction(() => window.contentProbe, {
            timeout: 20000,
        });
        const result = await page.evaluate(() => window.contentProbe);
        fs.writeFileSync(
            root + '/browser-' + variant + '.json',
            JSON.stringify({ ...result, errors }, null, 2) + '\n'
        );
        assert(result.completed, result.error);
        assert(result.checks.every((c) => c.passed));
        assert.deepEqual(errors, []);
        results.push(result);
        console.log(
            JSON.stringify({
                variant,
                checks: result.checks.length,
                elapsedMs: result.fingerprint.elapsedMs,
                hashedResources: result.fingerprint.hashedResources,
            })
        );
    } finally {
        await browser?.close();
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    }
}
const pair = admitContentPair(
    results[0].fingerprint,
    results[1].fingerprint,
    results[0].samples,
    results[1].samples
);
fs.writeFileSync(
    root + '/browser-pair.json',
    JSON.stringify(pair, null, 2) + '\n'
);
assert(pair.contentMatched, JSON.stringify(pair));
console.log(
    'Browser pair: exact base raster and resident height content matched.'
);
