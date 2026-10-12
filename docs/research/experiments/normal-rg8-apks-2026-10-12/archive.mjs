import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { gzipSync, gunzipSync } from 'node:zlib';
import { root, main, hash } from './assembly.mjs';
export const folder = 'docs/research/experiments/normal-rg8-apks-2026-10-12';
export const documents = [
    'docs/research/NORMALES_RG8_DIAGNOSTIC_PREPARE_2026-10-12.md',
    'docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md',
];
export function archive() {
    assert(!fs.existsSync(main + '/' + folder));
    const files = fs
        .readdirSync(root)
        .filter((f) => /\.(mjs|py|json|log|md)$/.test(f));
    for (const dir of ['reference', 'candidate', 'consumed-sources'])
        for (const file of fs.readdirSync(root + '/' + dir)) {
            if (/\.(mjs|json|log)$/.test(file)) files.push(dir + '/' + file);
        }
    const manifest = [];
    for (const source of files.sort()) {
        const raw = fs.readFileSync(root + '/' + source);
        const compress =
            /\.(json|log)$/.test(source) ||
            source.startsWith('consumed-sources/');
        const file = source + (compress ? '.gz' : '');
        const stored = compress ? gzipSync(raw, { level: 9 }) : raw;
        if (compress) assert.deepEqual(gunzipSync(stored), raw);
        fs.mkdirSync(path.dirname(main + '/' + folder + '/' + file), {
            recursive: true,
        });
        fs.writeFileSync(main + '/' + folder + '/' + file, stored, {
            flag: 'wx',
        });
        manifest.push({
            file,
            source,
            sha256: hash(stored),
            rawSHA256: hash(raw),
            bytes: stored.length,
            rawBytes: raw.length,
            encoding: compress ? 'gzip' : 'plain',
        });
    }
    fs.writeFileSync(
        main + '/' + folder + '/manifest.json',
        JSON.stringify(manifest, null, 2) + '\n',
        { flag: 'wx' }
    );
    assert(
        manifest.reduce((n, p) => n + p.bytes, 0) +
            fs.statSync(main + '/' + folder + '/manifest.json').size <
            1024 * 1024
    );
    return manifest;
}
