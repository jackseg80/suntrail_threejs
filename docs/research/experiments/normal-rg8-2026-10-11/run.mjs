/* global window */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { patchModule } from './patch.mjs';
const root = path.dirname(fileURLToPath(import.meta.url)),
    main = 'D:/Python/suntrail_threejs';
const attempt = process.argv[2];
assert(/^rg-v[1-9]\d*$/.test(attempt ?? ''));
const dir = root + '/' + attempt;
assert(!fs.existsSync(dir), 'Preserve consumed attempts');
fs.mkdirSync(dir);
const write = (file, value) =>
    fs.writeFileSync(dir + '/' + file, JSON.stringify(value, null, 2) + '\n', {
        flag: 'wx',
    });
const hash = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex');
const modulePath = main + '/node_modules/three/build/three.module.js',
    original = fs.readFileSync(modulePath, 'utf8');
const pins = [
    'src/modules/terrain/Tile.ts',
    'src/modules/terrain/normalEncoding.ts',
    'src/modules/elevationParentTile.ts',
    'src/workers/terrainNormals.ts',
    'src/workers/tileWorker.ts',
    'src/modules/tileCache.ts',
    'src/modules/boundedCache.ts',
    'node_modules/three/package.json',
    'node_modules/three/build/three.module.js',
    'node_modules/three/build/three.core.js',
    'node_modules/three/src/textures/DataTexture.js',
    'outputs/progressive-terrain/normal-texture-audit-local-2026-10-11/tile-factory.mjs',
    'outputs/progressive-terrain/normal-restore-disposal-local-2026-10-11/patch.mjs',
].map((file) => ({ file, sha256: hash(fs.readFileSync(main + '/' + file)) }));
for (const file of [
    'fixture.html',
    'fixture.mjs',
    'worker.mjs',
    'bank.mjs',
    'payload.mjs',
    'patch.mjs',
    'run.mjs',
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
    pins,
    originalThreeSHA256: hash(original),
    guardedThreeSHA256: hash(patchModule(original)),
    axes: [
        'normal format RGBA vs compact RG',
        'original deletion vs isolated deletion guard',
    ],
    productAndDependenciesUnchanged: true,
});
let browser, page;
const results = [],
    errors = [],
    external = [],
    transforms = [];
try {
    browser = await chromium.launch({
        headless: true,
        args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
    });
    for (const guarded of [false, true]) {
        const server = await createServer({
            root,
            configFile: false,
            publicDir: false,
            cacheDir: root + '/browser-cache-' + guarded,
            optimizeDeps: { noDiscovery: true, exclude: ['three'] },
            resolve: { alias: { three: modulePath } },
            plugins: [
                {
                    name: 'isolated-disposal-axis',
                    enforce: 'pre',
                    transform(code, id) {
                        if (id.replaceAll('\\', '/') === modulePath) {
                            assert.equal(hash(code), hash(original));
                            const served = guarded ? patchModule(code) : code;
                            transforms.push({
                                guarded,
                                servedSHA256: hash(served),
                            });
                            return served;
                        }
                    },
                },
            ],
            server: { host: '127.0.0.1', port: 0, fs: { allow: [main] } },
        });
        try {
            await server.listen();
            const base = 'http://127.0.0.1:' + server.httpServer.address().port;
            page = await browser.newPage();
            page.on('pageerror', (e) => errors.push(e.message));
            page.on('console', (m) => {
                if (m.type() === 'error') errors.push(m.text());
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
            await page.waitForFunction(
                () => typeof window.runRG === 'function'
            );
            const result = await page.evaluate(
                (guarded) =>
                    Promise.race([
                        window.runRG({ guarded }),
                        new Promise((_, reject) =>
                            setTimeout(
                                () =>
                                    reject(
                                        new Error('Axis wall budget 45 seconds')
                                    ),
                                45000
                            )
                        ),
                    ]),
                guarded
            );
            write((guarded ? 'guarded' : 'original') + '-results.json', result);
            results.push(result);
            assert(result.checks.every((c) => c.passed));
            await page.close();
            page = null;
        } finally {
            await server.close();
        }
    }
    assert.equal(errors.length, 0);
    assert.equal(external.length, 0);
    assert.equal(results.length, 2);
    assert(
        results.every(
            (r) => r.observations.length === 18 && r.cycles.length === 5
        )
    );
    write('results.json', {
        at: new Date().toISOString(),
        decision: 'COMPACT_RG8_LOCAL_FORMAT_PASS_NO_PROMOTION',
        axes: results.map((r) => ({
            guarded: r.guarded,
            checks: r.checks.length,
            fixtures: r.observations.length,
            cycles: r.cycles.length,
            referenceReleaseError: r.referenceReleaseError,
            candidateReleaseError: r.candidateReleaseError,
        })),
        transforms,
        errors,
        external,
        checks: {
            normalBytesExact: true,
            physicalRG8Confirmed: true,
            filteredFragmentAndVertexPixelsExact: true,
            workerTransferAndFallbackPass: true,
            cacheOwnershipAndRecoveryPass: true,
            disposalAxisSeparated: true,
            productAndDependenciesUnchanged: true,
        },
    });
    console.log(
        JSON.stringify({
            axes: 2,
            normalPairs: 36,
            assertions: results.reduce((n, r) => n + r.checks.length, 0),
            physicalCompactCandidate: 'RG8',
            promoted: false,
        })
    );
} catch (e) {
    if (page)
        write(
            'partial.json',
            await page.evaluate(() => window.partial ?? null)
        );
    write('failure.json', {
        message: e.message,
        errors,
        external,
        completedAxes: results.length,
        transforms,
    });
    throw e;
} finally {
    await browser?.close();
}
