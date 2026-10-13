import base from './base-config.mjs';
import fs from 'node:fs';
import { mergeConfig } from 'vite';
import { plugins } from './assembly.mjs';
const files = JSON.parse(
        fs.readFileSync(
            'D:/Python/suntrail_threejs/outputs/progressive-terrain/normal-cache-reference-apk-prepared-2026-10-13/public-pins.json'
        )
    ),
    served = [];
export default mergeConfig(base, {
    root: 'D:/Python/suntrail_threejs',
    publicDir: false,
    cacheDir:
        'D:/Python/suntrail_threejs/outputs/progressive-terrain/normal-cache-reference-apk-prepared-2026-10-13/reference/cache',
    build: {
        outDir: 'D:/Python/suntrail_threejs/outputs/progressive-terrain/normal-cache-reference-apk-prepared-2026-10-13/reference/dist',
        emptyOutDir: false,
    },
    plugins: [
        ...plugins('reference', served),
        {
            name: 'bounded-static-assets',
            generateBundle() {
                this.emitFile({
                    type: 'asset',
                    fileName: 'diagnostic/SMITHY_LICENSE.txt',
                    source: fs.readFileSync(
                        'D:/Python/suntrail_threejs/outputs/progressive-terrain/normal-compact-witness-local-2026-10-13/SMITHY_LICENSE.txt'
                    ),
                });
                for (const p of files)
                    this.emitFile({
                        type: 'asset',
                        fileName: p.relative,
                        source: fs.readFileSync(p.file),
                    });
                this.emitFile({
                    type: 'asset',
                    fileName: 'diagnostic/catalog.json',
                    source: fs.readFileSync(
                        'D:/Python/suntrail_threejs/outputs/progressive-terrain/loading-phase-summary-android-prepared-2026-10-11/reference/source/public/diagnostic/catalog.json'
                    ),
                });
            },
            closeBundle() {
                fs.writeFileSync(
                    'D:/Python/suntrail_threejs/outputs/progressive-terrain/normal-cache-reference-apk-prepared-2026-10-13/reference/served.json',
                    JSON.stringify(served, null, 2) + '\n',
                    { flag: 'wx' }
                );
            },
        },
    ],
    worker: { plugins: () => plugins('reference', served) },
});
