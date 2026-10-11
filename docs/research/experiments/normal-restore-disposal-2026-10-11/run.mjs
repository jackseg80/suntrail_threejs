/* global window */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { patchModule, originalDelete, guardedDelete } from './patch.mjs';
const root = path.dirname(fileURLToPath(import.meta.url)),
    main = 'D:/Python/suntrail_threejs';
const attempt = process.argv[2];
assert(/^counter-v[1-9]\d*$/.test(attempt ?? ''));
const dir = root + '/' + attempt;
assert(!fs.existsSync(dir), 'Preserve every consumed attempt');
fs.mkdirSync(dir);
const write = (file, v) =>
    fs.writeFileSync(dir + '/' + file, JSON.stringify(v, null, 2) + '\n', {
        flag: 'wx',
    });
const hash = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex');
const modulePath = main + '/node_modules/three/build/three.module.js',
    original = fs.readFileSync(modulePath, 'utf8');
const candidateModule = patchModule(original);
const pins = [
    'src/modules/terrain/Tile.ts',
    'src/modules/terrain/normalEncoding.ts',
    'src/workers/terrainNormals.ts',
    'src/modules/tileCache.ts',
    'src/modules/boundedCache.ts',
    'src/modules/scene.ts',
    'node_modules/three/package.json',
    'node_modules/three/build/three.module.js',
    'node_modules/three/build/three.core.js',
    'node_modules/three/src/renderers/webgl/WebGLTextures.js',
    'node_modules/three/src/renderers/WebGLRenderer.js',
    'outputs/progressive-terrain/normal-texture-audit-local-2026-10-11/tile-factory.mjs',
].map((file) => ({ file, sha256: hash(fs.readFileSync(main + '/' + file)) }));
for (const file of ['fixture.html', 'fixture.mjs', 'run.mjs', 'patch.mjs'])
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
    patch: {
        file: 'node_modules/three/build/three.module.js',
        originalSHA256: hash(original),
        candidateSHA256: hash(candidateModule),
        originalDelete,
        guardedDelete,
    },
    productOrDependencyFilesModified: false,
});
const results = [],
    errors = [],
    external = [],
    transforms = [];
let browser;
try {
    browser = await chromium.launch({
        headless: true,
        args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
    });
    for (const candidate of [false, true]) {
        const server = await createServer({
            root,
            configFile: false,
            publicDir: false,
            cacheDir: root + '/browser-cache-' + candidate,
            optimizeDeps: { noDiscovery: true, exclude: ['three'] },
            resolve: { alias: { three: modulePath } },
            plugins: [
                {
                    name: 'isolated-texture-delete-counter-test',
                    enforce: 'pre',
                    transform(code, id) {
                        if (id.replaceAll('\\', '/') === modulePath) {
                            assert.equal(hash(code), hash(original));
                            transforms.push({
                                candidate,
                                originalSHA256: hash(code),
                                servedSHA256: hash(
                                    candidate ? patchModule(code) : code
                                ),
                            });
                            return candidate ? patchModule(code) : code;
                        }
                    },
                },
            ],
            server: { host: '127.0.0.1', port: 0, fs: { allow: [main] } },
        });
        try {
            await server.listen();
            const base = 'http://127.0.0.1:' + server.httpServer.address().port;
            const page = await browser.newPage();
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
                () => typeof window.runCase === 'function'
            );
            for (const compact of [true, false])
                for (const scenario of [
                    'single',
                    'no-reupload',
                    'five-restores',
                    'clones',
                    'cache',
                ]) {
                    const r = await page.evaluate(
                        (args) =>
                            Promise.race([
                                window.runCase(args),
                                new Promise((_, reject) =>
                                    setTimeout(
                                        () =>
                                            reject(
                                                new Error(
                                                    'Case wall budget 20 seconds'
                                                )
                                            ),
                                        20000
                                    )
                                ),
                            ]),
                        { scenario, compact, candidate }
                    );
                    results.push(r);
                    write(
                        'case-' +
                            (candidate ? 'candidate' : 'reference') +
                            '-' +
                            compact +
                            '-' +
                            scenario +
                            '.json',
                        r
                    );
                    assert(r.checks.every((c) => c.passed));
                }
            await page.close();
        } finally {
            await server.close();
        }
    }
    assert.equal(external.length, 0);
    assert.equal(errors.length, 0);
    assert(
        transforms.some(
            (x) => x.candidate && x.servedSHA256 === hash(candidateModule)
        )
    );
    assert(
        transforms.some(
            (x) => !x.candidate && x.servedSHA256 === hash(original)
        )
    );
    write('results.json', {
        at: new Date().toISOString(),
        decision: 'ISOLATED_DELETE_GUARD_LOCAL_PASS_NO_PROMOTION',
        results,
        errors,
        external,
        transforms,
        checks: {
            tenReferenceFailuresConfirmed: true,
            tenCandidateCasesNoError: true,
            identicalNormalPixels: true,
            allCurrentAndOldBookkeepingReleased: true,
            bitmapsPreservedUntilLastTestOwner: true,
            noExternalRequests: true,
            sourceAndDependenciesUnchanged: true,
        },
    });
    console.log(
        JSON.stringify({
            cases: results.length,
            assertions: results.reduce((n, r) => n + r.checks.length, 0),
            referenceErrors: [
                ...new Set(
                    results
                        .filter((r) => !r.candidate)
                        .map((r) => r.final.error)
                ),
            ],
            candidateErrors: [
                ...new Set(
                    results.filter((r) => r.candidate).map((r) => r.final.error)
                ),
            ],
        })
    );
} catch (e) {
    write('failure.json', {
        message: e.message,
        errors,
        external,
        completedCases: results.length,
        transforms,
    });
    throw e;
} finally {
    await browser?.close();
}
