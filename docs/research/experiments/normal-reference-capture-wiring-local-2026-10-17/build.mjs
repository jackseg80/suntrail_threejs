import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { build, mergeConfig } from 'vite';
import base from '../normal-rg8-android-prepared-2026-10-12/base-config.mjs';
import { main, root, plugins, revision } from './assembly.mjs';
const sha = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex');
const save = (file, value) =>
    fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n', {
        flag: 'wx',
    });
for (const variant of ['reference', 'candidate']) {
    const out =
        root +
        (process.argv[2] === 'with-pwa' ? '/qualified-web-' : '/web-') +
        variant;
    assert(!fs.existsSync(out));
    fs.mkdirSync(out);
    const served = [],
        sourcePins = new Map();
    await build(
        mergeConfig(base, {
            configFile: false,
            root: main,
            envDir: root + '/empty-env',
            envPrefix: 'SUNTRAIL_LOCAL_DISABLED_',
            publicDir: false,
            base: './',
            cacheDir: out + '/cache',
            define: {
                __APP_VERSION__: JSON.stringify('5.92.2'),
                'import.meta.env.VITE_SOLAR_TERRAIN_ENVELOPE':
                    JSON.stringify('0'),
            },
            plugins: [
                ...plugins(variant, served),
                {
                    name: 'local-build-source-receipt',
                    generateBundle() {
                        for (const id of this.getModuleIds()) {
                            const file = id.split('?')[0].replaceAll('\\', '/');
                            if (
                                file.startsWith(main + '/') &&
                                fs.existsSync(file) &&
                                fs.statSync(file).isFile()
                            )
                                sourcePins.set(file, {
                                    file: file.slice(main.length + 1),
                                    sha256: sha(fs.readFileSync(file)),
                                });
                        }
                    },
                },
            ],
            worker: { plugins: () => plugins(variant, served) },
            build: {
                outDir: out + '/dist',
                emptyOutDir: false,
                minify: 'esbuild',
                sourcemap: false,
                rollupOptions: {
                    input: main + '/app.html',
                    output: {
                        manualChunks(id) {
                            if (id.includes('node_modules/three'))
                                return 'three';
                        },
                    },
                },
            },
        })
    );
    const files = [];
    function walk(dir) {
        for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
            const file = path.join(dir, e.name);
            if (e.isDirectory()) walk(file);
            else
                files.push({
                    file: path
                        .relative(out + '/dist', file)
                        .replaceAll(path.sep, '/'),
                    bytes: fs.statSync(file).size,
                    sha256: sha(fs.readFileSync(file)),
                });
        }
    }
    walk(out + '/dist');
    assert(!files.some((p) => /\.(apk|aab|pmtiles)$/.test(p.file)));
    assert(
        files.some(
            (p) =>
                p.file.endsWith('.js') &&
                fs
                    .readFileSync(out + '/dist/' + p.file, 'utf8')
                    .includes(revision)
        )
    );
    save(out + '/manifest.json', {
        files,
        sourcePins: [...sourcePins.values()],
        served,
        publicAssetsCopied: false,
        packCopied: false,
        APKCreated: false,
    });
    console.log(
        JSON.stringify({
            variant,
            webBuilt: true,
            files: files.length,
            bytes: files.reduce((n, p) => n + p.bytes, 0),
            sourcePins: sourcePins.size,
            APKCreated: false,
        })
    );
}
