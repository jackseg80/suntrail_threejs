import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url));
const base = path.dirname(root).replaceAll('\\', '/');
const old = base + '/normal-canvas-apks-prepared-2026-10-13';
const compact = base + '/normal-compact-witness-local-2026-10-13';
const files = [];
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const names = (x) =>
    x
        .replaceAll(
            'normal-canvas-apks-prepared-2026-10-13',
            'normal-compact-apks-prepared-2026-10-13'
        )
        .replaceAll(
            '--authorized-normal-canvas-content-pilot',
            '--authorized-normal-compact-witness-pilot'
        )
        .replaceAll('normal-canvas-content-v1-', 'normal-compact-witness-v1-');
function once(code, anchor, replacement) {
    assert.equal(
        code.split(anchor).length,
        2,
        'Compact APK anchor drift: ' + anchor
    );
    return code.replace(anchor, replacement);
}
function save(name, edit = names) {
    const source = old + '/' + name;
    const raw = fs.readFileSync(source, 'utf8');
    const text = edit(raw);
    fs.mkdirSync(path.dirname(root + '/' + name), { recursive: true });
    fs.writeFileSync(root + '/' + name, text, { flag: 'wx' });
    files.push({
        source: path.relative(base, source).replaceAll('\\', '/'),
        file: name,
        originalSHA256: sha(raw),
        generatedSHA256: sha(text),
    });
}
save('assembly.mjs', (x) =>
    names(x)
        .replaceAll(
            '../normal-canvas-content-local-2026-10-13/assembly.mjs',
            '../normal-compact-witness-local-2026-10-13/assembly.mjs'
        )
        .replaceAll('canvas-content-bridge', 'compact-witness-bridge')
);
save('build.mjs', (x) => {
    x = names(x).replaceAll(
        'suntrail-normal-canvas-',
        'suntrail-normal-compact-'
    );
    x = once(
        x,
        "        '/outputs/progressive-terrain/normal-canvas-content-local-2026-10-13',",
        "        '/outputs/progressive-terrain/normal-canvas-content-local-2026-10-13',\n    main + '/outputs/progressive-terrain/normal-compact-witness-local-2026-10-13',"
    );
    x = once(
        x,
        "folder.endsWith('/normal-canvas-content-local-2026-10-13')",
        "(folder.endsWith('/normal-canvas-content-local-2026-10-13') || folder.endsWith('/normal-compact-witness-local-2026-10-13'))"
    );
    return once(
        x,
        'generateBundle(){for(const p of files)',
        "generateBundle(){this.emitFile({type:'asset',fileName:'diagnostic/SMITHY_LICENSE.txt',source:fs.readFileSync(" +
            JSON.stringify(compact + '/SMITHY_LICENSE.txt') +
            ')});for(const p of files)'
    );
});
for (const name of ['verify.py', 'smoke.mjs']) save(name);
for (const name of fs
    .readdirSync(old + '/pilot')
    .filter((f) => /\.(mjs|py)$/.test(f))) {
    save('pilot/' + name, (x) => {
        x = names(x);
        if (name === 'native.mjs')
            x = once(
                x,
                '../../normal-canvas-content-local-2026-10-13/content.mjs',
                '../../normal-compact-witness-local-2026-10-13/content.mjs'
            );
        return x;
    });
}
save('finish.mjs', (x) => {
    x = names(x)
        .replaceAll(
            'NORMALES_APK_CANVAS_PREPARES_2026-10-13.md',
            'NORMALES_APK_TEMOINS_COMPACTS_PREPARES_2026-10-13.md'
        )
        .replaceAll('canvas-content-bridge', 'compact-witness-bridge')
        .replaceAll(
            'test(terrain): prepare canvas-aware Diagnostic APKs and fresh pilot',
            'test(terrain): prepare compact-witness Diagnostic APKs and fresh pilot'
        );
    x = once(
        x,
        "readiness = root + '/../normal-canvas-content-local-2026-10-13'",
        "readiness = root + '/../normal-compact-witness-local-2026-10-13'"
    );
    x = once(
        x,
        "const oldAPKRoot = root + '/../normal-capture-apks-prepared-2026-10-13'",
        "const oldAPKRoot = root + '/../normal-canvas-apks-prepared-2026-10-13'"
    );
    x = once(
        x,
        'assert.equal(p.webFilesVerified, 67);',
        'assert.equal(p.webFilesVerified, 68);'
    );
    x = once(
        x,
        'assert.equal(check.webFilesExact, 67);',
        'assert.equal(check.webFilesExact, 68);'
    );
    x = once(
        x,
        "            'rasterOwners',",
        "            'rasterOwners',\n            'sha256-32',\n            'mutableVerificationBytes',"
    );
    x = once(
        x,
        '        const javascript = web',
        "        const license = web.find(f=>f.file==='diagnostic/SMITHY_LICENSE.txt');\n        assert(license && license.sha256 === sha(fs.readFileSync(readiness+'/SMITHY_LICENSE.txt')));\n        const javascript = web"
    );
    x = once(
        x,
        '    const pins = [];',
        "    const pins = [];\n    for(const p of prior.sources) {\n        const file=path.relative(root,path.resolve(readiness,p.file)).replaceAll('\\\\','/');\n        assert.equal(await hash(path.resolve(root,file)),p.sha256);\n        pins.push({file,sha256:p.sha256});\n    }\n    pins.push({file:'../normal-compact-witness-local-2026-10-13/review.json',sha256:await hash(readiness+'/review.json')});"
    );
    x = once(
        x,
        '            canvasReaderSourcesReused: true,',
        '            canvasReaderSourcesReused: true,\n            compactWitnessSourcesPinned: true,\n            finalHashBytesBudgetRetained: true,\n            compiledWitnessRepresentationVerified: true,\n            hashLicenseIncludedInBothAPKs: true,'
    );
    x = once(
        x,
        '        mutableWitnessLimitBytes: 4 * 1024 * 1024,',
        "        mutableWitnessLimitBytes: 4 * 1024 * 1024,\n        mutableWitnessRepresentation: 'sha256-32',\n        cumulativeHashLimitBytes: 384*1024*1024,"
    );
    return x;
});
fs.writeFileSync(
    root + '/source-provenance.json',
    JSON.stringify({ files, phoneAccess: false, newAPK: false }, null, 2) +
        '\n',
    { flag: 'wx' }
);
console.log(
    'Fresh local preparation generated; no native entry point executed.'
);
