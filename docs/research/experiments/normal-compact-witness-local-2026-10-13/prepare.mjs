import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
const root = path.dirname(fileURLToPath(import.meta.url)),
    old = root + '/../normal-canvas-content-local-2026-10-13',
    files = [];
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
function once(code, anchor, replacement) {
    assert.equal(
        code.split(anchor).length,
        2,
        'Compact witness anchor drift: ' + anchor
    );
    return code.replace(anchor, replacement);
}
function save(source, file, edit = (x) => x) {
    const raw = fs.readFileSync(source, 'utf8'),
        text = edit(raw);
    fs.writeFileSync(root + '/' + file, text, { flag: 'wx' });
    files.push({
        source: path.relative(root, source).replaceAll('\\', '/'),
        file,
        originalSHA256: sha(raw),
        generatedSHA256: sha(text),
    });
}
save(old + '/content.mjs', 'content.mjs', (code) => {
    code = "import {syncSHA256,hashBytes} from './sync-sha.mjs';\n" + code;
    code = once(
        code,
        '        pendingPixels;',
        '        mutableVerificationBytes = 0, mutableVerificationMs = 0;'
    );
    code = once(code, '                pendingPixels = pixels;', '');
    code = once(
        code,
        'mutableWitnessBytes += pendingPixels.byteLength;',
        'mutableWitnessBytes += 32;'
    );
    code = once(
        code,
        'mutableImages.set(image, { ...value, pixels: pendingPixels });',
        'mutableImages.set(image, { ...value, digest: hashBytes(value.sha256) });'
    );
    code = once(
        code,
        'mutableWitnessBytes + 2 * pendingPixels.byteLength',
        'mutableWitnessBytes + 2 * value.bytes'
    );
    code = once(code, '            pendingPixels = null;', '');
    code = once(
        code,
        `            mutableChecks++;
            if (pixels.some((v, i) => v !== initial.pixels[i]))`,
        `            const startedVerification=now();
            totalBytes+=pixels.byteLength;
            if(totalBytes>byteBudget)throw Error('Content cumulative byte bound exceeded during mutable verification');
            const checked=syncSHA256(pixels),endedVerification=now();
            if(!Number.isFinite(startedVerification)||!Number.isFinite(endedVerification)||endedVerification<startedVerification)
                throw Error('Invalid mutable verification clock');
            mutableVerificationMs+=endedVerification-startedVerification;mutableVerificationBytes+=pixels.byteLength;
            deadline();mutableChecks++;
            if (checked.some((v, i) => v !== initial.digest[i]))`
    );
    code = once(
        code,
        '            mutableWitnessBytes,',
        "            mutableWitnessBytes,\n            mutableWitnessRepresentation:'sha256-32',mutableVerificationBytes,mutableVerificationMs,"
    );
    code = once(code, '        pendingPixels = null;', '');
    code = once(
        code,
        '            const aliases = new Map();',
        "            if(f.mutableWitnessRepresentation!=='sha256-32')throw Error('invalid-witness-representation');\n            const aliases = new Map();"
    );
    return code;
});
save(old + '/reader.mjs', 'reader.mjs');
save(old + '/assembly.mjs', 'assembly.mjs', (code) =>
    code
        .replace(
            "normal-canvas-content-local-2026-10-13';",
            "normal-compact-witness-local-2026-10-13';"
        )
        .replace(
            "JSON.stringify(root + '/content.mjs')",
            "JSON.stringify(root + '/content.mjs')"
        )
);
// Keep the already validated raw bridge and replace the original raw content import.
for (const name of [
    'typecheck.mjs',
    'vitest.config.mjs',
    'content.test.mjs',
    'integration.test.mjs',
])
    save(old + '/' + name, name, (x) =>
        x
            .replaceAll(
                'normal-canvas-content-local-2026-10-13/',
                'normal-compact-witness-local-2026-10-13/'
            )
            .replaceAll('CANVAS_VARIANT', 'COMPACT_VARIANT')
    );
save(old + '/browser.mjs', 'browser.mjs', (code) => {
    code = once(
        code,
        "    '/reader.mjs': root + '/reader.mjs',",
        "    '/reader.mjs': root + '/reader.mjs',\n    '/sync-sha.mjs':root+'/sync-browser.mjs',"
    );
    code = once(
        code,
        "(kind === 'image-bitmap' ? 0 : 16)",
        "(kind === 'image-bitmap' ? 0 : 32)"
    );
    code = once(
        code,
        `                        if (count === 16) {
                            const out = await run(f);
                            ok(
                                out.mutableWitnessBytes === 4 * 1024 * 1024 &&
                                    out.mutableCanvasRechecks === 16,
                                '4MiB witness boundary accepted'
                            );
                        } else
                            await reject(
                                () => run(f),
                                /witness 4MiB/,
                                'witness over 4MiB rejected'
                            );`,
        `                        const out=await run(f);
                        ok(out.mutableWitnessBytes===count*32&&out.mutableCanvasRechecks===count&&out.mutableVerificationBytes===count*256*256*4,
                            count+' canvases use compact witnesses and complete final verification');`
    );
    code = once(
        code,
        '                    for (const count of [16, 17]) {',
        '                    for (const count of [16, 17, 120]) {'
    );
    return code;
});
fs.copyFileSync(
    'D:/Python/suntrail_threejs/node_modules/@smithy/core/LICENSE',
    root + '/SMITHY_LICENSE.txt',
    fs.constants.COPYFILE_EXCL
);
const bundle = await build({
    entryPoints: [root + '/sync-sha.mjs'],
    bundle: true,
    platform: 'browser',
    format: 'esm',
    minify: true,
    target: 'es2022',
    outfile: root + '/sync-browser.mjs',
    metafile: true,
    legalComments: 'inline',
});
const inputPins = Object.keys(bundle.metafile.inputs).map((file) => ({
    file: path.relative(root, path.resolve(file)).replaceAll('\\', '/'),
    sha256: sha(fs.readFileSync(file)),
}));
fs.writeFileSync(
    root + '/sha-bundle.json',
    JSON.stringify(
        {
            inputs: inputPins,
            metafile: bundle.metafile,
            browserBytes: fs.statSync(root + '/sync-browser.mjs').size,
            package: JSON.parse(
                fs.readFileSync(
                    'D:/Python/suntrail_threejs/node_modules/@smithy/core/package.json'
                )
            ).version,
            license: 'Apache-2.0',
            newDependency: false,
        },
        null,
        2
    ) + '\n',
    { flag: 'wx' }
);
fs.writeFileSync(
    root + '/source-provenance.json',
    JSON.stringify({ files, phoneAccess: false, newAPK: false }, null, 2) +
        '\n',
    { flag: 'wx' }
);
