import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { format } from 'prettier';
export const root = path
        .dirname(fileURLToPath(import.meta.url))
        .replaceAll('\\', '/'),
    main = 'D:/Python/suntrail_threejs';
export const hash = (s) => crypto.createHash('sha256').update(s).digest('hex');
const read = (file) =>
    fs.readFileSync(main + '/' + file, 'utf8').replaceAll('\r\n', '\n');
const replace = (s, a, b) => {
    assert.equal(
        s.split(a).length,
        2,
        'Unique source anchor: ' + a.slice(0, 60)
    );
    return s.replace(a, b);
};
export function overlays() {
    const map = new Map();
    const types = 'src/types/worker.ts';
    let s = read(types);
    s = replace(
        s,
        '    useCompactNormalmap?: boolean;',
        '    useCompactNormalmap?: boolean;\n    useRGNormalTexture?: boolean;'
    );
    s = replace(
        s,
        '    normalBitmap?: ImageBitmap | null;',
        '    normalBitmap?: ImageBitmap | null;\n    normalPixels?: { data: ArrayBuffer; width: number; height: number };\n    normalTimings?: { computeMs: number; representationMs: number };'
    );
    map.set(types, s);
    const worker = 'src/workers/tileWorker.ts';
    s = read(worker);
    s = replace(
        s,
        "import { terrainNormalPixels } from './terrainNormals';",
        "import { terrainNormalPixels } from './terrainNormals';\nimport { packTerrainNormalRG } from './terrainNormalPacking';"
    );
    s = replace(
        s,
        '        useCompactNormalmap,',
        '        useCompactNormalmap,\n        useRGNormalTexture,'
    );
    s = replace(
        s,
        '                        const normalData = terrainNormalPixels(',
        '                        const normalStartedAt = diagnostics ? performance.now() : 0;\n                        const normalData = terrainNormalPixels('
    );
    const block = s.match(
        / {24}const nCanvas = new OffscreenCanvas\(width, height\);[\s\S]*?transferables.push\(normalBitmap\);\n {24}\}/
    )?.[0];
    assert(block);
    s = replace(
        s,
        block,
        `                        const normalComputeMs = diagnostics ? performance.now() - normalStartedAt : 0;
                        const representationStartedAt = diagnostics ? performance.now() : 0;
                        if (useRGNormalTexture && useCompactNormalmap) {
                            const normal = packTerrainNormalRG(normalData, width, height);
                            results.normalPixels = { data: normal.buffer, width, height };
                            transferables.push(normal.buffer);
                        } else {
${block}
                        }
                        if (diagnostics) results.normalTimings = { computeMs: normalComputeMs, representationMs: performance.now() - representationStartedAt };`
    );
    map.set(worker, s);
    const tile = 'src/modules/terrain/Tile.ts';
    s = read(tile);
    s = replace(
        s,
        "import { terrainNormalShaderChunk } from './normalEncoding';",
        "import { terrainNormalShaderChunk } from './normalEncoding';\nimport { createTerrainNormalTexture } from '../terrainNormalTexture';"
    );
    const normal = s.match(
        / {12}if \(data.normalBitmap\) \{[\s\S]*?\n {12}\}/
    )?.[0];
    assert(normal);
    s = replace(
        s,
        normal,
        '            this.normalTex = createTerrainNormalTexture(data);'
    );
    map.set(tile, s);
    const manager = 'src/modules/workerManager.ts';
    s = read(manager);
    s = replace(
        s,
        '            useCompactNormalmap: true,',
        '            useCompactNormalmap: true,\n            useRGNormalTexture: true,'
    );
    map.set(manager, s);
    const merge = 'src/modules/tileResponseMerge.ts';
    s = read(merge);
    s = replace(s, "    'normalBitmap',", '');
    s = replace(
        s,
        '    merged.pixelData = first.pixelData ?? fallback.pixelData;',
        `    // Normal representations are one atomic resource. Do not detach shared RG buffers.
    const normalSource = first.normalPixels || first.normalBitmap ? first : fallback;
    merged.normalPixels = normalSource.normalPixels;
    merged.normalBitmap = normalSource.normalPixels ? null : (normalSource.normalBitmap ?? null);
    // Preserve legacy bitmap/bitmap cleanup. Cross-representation responses may be shared.
    if (!first.normalPixels && !fallback.normalPixels && first.normalBitmap && fallback.normalBitmap) closeBitmap(fallback.normalBitmap);
    merged.pixelData = first.pixelData ?? fallback.pixelData;`
    );
    map.set(merge, s);
    map.set(
        'src/workers/terrainNormalPacking.ts',
        fs.readFileSync(root + '/packing.ts', 'utf8')
    );
    map.set(
        'src/modules/terrainNormalTexture.ts',
        fs.readFileSync(root + '/normalTexture.ts', 'utf8')
    );
    return map;
}
export function candidateEntries() {
    return new Map(
        JSON.parse(fs.readFileSync(root + '/source-manifest.json')).map((p) => {
            const source = fs.readFileSync(
                root + '/candidate/' + p.file,
                'utf8'
            );
            assert.equal(hash(source), p.candidateSHA256);
            if (p.originalSHA256)
                assert.equal(
                    hash(fs.readFileSync(main + '/' + p.file)),
                    p.originalSHA256
                );
            else assert(!fs.existsSync(main + '/' + p.file));
            return [p.file, source];
        })
    );
}
export function plugin() {
    const data = candidateEntries();
    return {
        name: 'isolated-real-rg-wiring',
        enforce: 'pre',
        resolveId(id, importer) {
            const direct = id.replaceAll('\\', '/');
            if (
                direct.startsWith(main + '/') &&
                data.has(direct.slice(main.length + 1))
            )
                return direct;
            if (importer && id.startsWith('.')) {
                const f = path
                    .resolve(path.dirname(importer.split('?')[0]), id)
                    .replaceAll('\\', '/');
                for (const suffix of ['', '.ts'])
                    if (
                        f.startsWith(main + '/') &&
                        data.has((f + suffix).slice(main.length + 1))
                    )
                        return f + suffix;
            }
        },
        load(id) {
            const f = id.replaceAll('\\', '/');
            if (f.startsWith(main + '/'))
                return data.get(f.slice(main.length + 1));
        },
        transform(code, id) {
            const f = id.replaceAll('\\', '/');
            if (f.startsWith(main + '/'))
                return data.get(f.slice(main.length + 1));
        },
    };
}
if (process.argv[1]?.replaceAll('\\', '/') === root + '/prepare.mjs') {
    assert(!fs.existsSync(root + '/candidate'), 'Preserve candidates');
    const manifest = [];
    for (const [file, raw] of overlays()) {
        const source = await format(raw, {
            parser: 'typescript',
            tabWidth: 4,
            singleQuote: true,
        });
        const dest = root + '/candidate/' + file;
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        fs.writeFileSync(dest, source, { flag: 'wx' });
        manifest.push({
            file,
            originalSHA256: fs.existsSync(main + '/' + file)
                ? hash(fs.readFileSync(main + '/' + file))
                : null,
            candidateSHA256: hash(source),
        });
    }
    fs.writeFileSync(
        root + '/source-manifest.json',
        JSON.stringify(manifest, null, 2) + '\n',
        { flag: 'wx' }
    );
    // Reuse the existing Tile test mocks, with explicit original module identities.
    const original = read('src/modules/terrain/Tile.test.ts'),
        prefix = original.slice(0, original.indexOf("describe('Tile',"));
    const testPrefix = prefix.replace(
        /(['"])(\.\.?\/[^'"]+)\1/g,
        (_, q, relative) =>
            q +
            path
                .resolve(main + '/src/modules/terrain', relative)
                .replaceAll('\\', '/') +
            '.ts' +
            q
    );
    fs.writeFileSync(
        root + '/Tile.integration.test.ts',
        testPrefix + fs.readFileSync(root + '/tests-body.ts', 'utf8'),
        { flag: 'wx' }
    );
    console.log(
        JSON.stringify({ overlaidSources: manifest.length, copiedApp: false })
    );
}
