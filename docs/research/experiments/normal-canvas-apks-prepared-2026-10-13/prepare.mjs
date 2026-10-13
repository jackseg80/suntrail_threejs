import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url)),
    base = path.dirname(root),
    old = base + '/normal-capture-apks-prepared-2026-10-13',
    local = base + '/normal-canvas-content-local-2026-10-13',
    files = [];
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const names = (x) =>
    x
        .replaceAll(
            'normal-capture-apks-prepared-2026-10-13',
            'normal-canvas-apks-prepared-2026-10-13'
        )
        .replaceAll(
            '--authorized-normal-raw-capture-pilot',
            '--authorized-normal-canvas-content-pilot'
        )
        .replaceAll('normal-raw-capture-v1-', 'normal-canvas-content-v1-');
function once(code, anchor, replacement) {
    assert.equal(
        code.split(anchor).length,
        2,
        'Canvas APK anchor drift: ' + anchor
    );
    return code.replace(anchor, replacement);
}
function save(source, file, edit = names) {
    const raw = fs.readFileSync(source, 'utf8'),
        text = edit(raw);
    fs.mkdirSync(path.dirname(root + '/' + file), { recursive: true });
    fs.writeFileSync(root + '/' + file, text, { flag: 'wx' });
    files.push({
        source: path.relative(base, source).replaceAll('\\', '/'),
        file,
        originalSHA256: sha(raw),
        generatedSHA256: sha(text),
    });
}
save(old + '/assembly.mjs', 'assembly.mjs', (x) =>
    names(x)
        .replace(
            '../normal-capture-local-2026-10-13/assembly.mjs',
            '../normal-canvas-content-local-2026-10-13/assembly.mjs'
        )
        .replaceAll('raw-capture-bridge', 'canvas-content-bridge')
);
save(old + '/build.mjs', 'build.mjs', (x) => {
    x = once(
        names(x),
        "    main + '/outputs/progressive-terrain/normal-capture-local-2026-10-13',",
        "    main + '/outputs/progressive-terrain/normal-capture-local-2026-10-13',\n    main + '/outputs/progressive-terrain/normal-canvas-content-local-2026-10-13',"
    );
    x = once(
        x,
        "                : 'qualification.json'),",
        "                : folder.endsWith('/normal-canvas-content-local-2026-10-13') ? 'review.json' : 'qualification.json'),"
    );
    return x.replaceAll(
        'suntrail-normal-raw-capture-',
        'suntrail-normal-canvas-'
    );
});
for (const name of ['verify.py', 'smoke.mjs']) save(old + '/' + name, name);
const pilotFiles = [
    'device.mjs',
    'preflight.mjs',
    'backup-data.mjs',
    'restore.mjs',
    'pilot.mjs',
    'run.mjs',
    'native.mjs',
    'settle.mjs',
    'trace-capture.mjs',
    'analyze.py',
    'pilot.test.mjs',
    'native.test.mjs',
    'trace.test.mjs',
    'test_analyze.py',
    'readiness-adapter.test.mjs',
    'capture-readers.mjs',
    'capture-readers.test.mjs',
    'fixture.mjs',
    'persistence.test.mjs',
];
for (const name of pilotFiles) {
    const source = fs.existsSync(local + '/pilot/' + name)
        ? local + '/pilot/' + name
        : old + '/pilot/' + name;
    save(source, 'pilot/' + name, (x) => {
        x = names(x);
        if (name === 'native.mjs')
            x = once(
                x,
                "from '../content.mjs'",
                "from '../../normal-canvas-content-local-2026-10-13/content.mjs'"
            );
        return x;
    });
}
save(old + '/finish.mjs', 'finish.mjs', (x) => {
    x = names(x)
        .replaceAll(
            'NORMALES_APK_CAPTURE_PC_PREPARES_2026-10-13.md',
            'NORMALES_APK_CANVAS_PREPARES_2026-10-13.md'
        )
        .replaceAll('raw-capture-bridge', 'canvas-content-bridge')
        .replaceAll('pilotNode41', 'pilotNode44')
        .replaceAll('tests 41', 'tests 44')
        .replaceAll('pass 41', 'pass 44')
        .replaceAll('41 Node', '44 Node')
        .replace(
            'test(terrain): prepare raw-capture Diagnostic APKs and host pilot',
            'test(terrain): prepare canvas-aware Diagnostic APKs and fresh pilot'
        );
    x = once(
        x,
        "readiness = root + '/../normal-capture-local-2026-10-13';",
        "readiness = root + '/../normal-canvas-content-local-2026-10-13';"
    );
    x = once(
        x,
        "readiness + '/qualification.json'",
        "readiness + '/review.json'"
    );
    x = once(
        x,
        "const oldAPKRoot = root + '/../normal-readiness-apks-prepared-2026-10-12',",
        "const oldAPKRoot = root + '/../normal-capture-apks-prepared-2026-10-13',"
    );
    x = once(
        x,
        "'capture-readers.test.mjs',",
        "'capture-readers.test.mjs',\n                'persistence.test.mjs',"
    );
    x = once(
        x,
        'const deps = [',
        "const deps = [\n        '../normal-canvas-content-local-2026-10-13/reader.mjs',\n        '../normal-canvas-content-local-2026-10-13/content.mjs',\n        '../normal-canvas-content-local-2026-10-13/assembly.mjs',\n        '../normal-canvas-content-local-2026-10-13/review.json',"
    );
    x = once(
        x,
        'freshPilotPrepared: true,',
        'freshPilotPrepared: true,\n            canvasReaderSourcesReused:true,mutableWitness4MiBLimitRetained:true,ownerKindsCompared:true,early3DEvidencePersisted:true,'
    );
    return x;
});
fs.writeFileSync(
    root + '/source-provenance.json',
    JSON.stringify({ files, phoneAccess: false, newAPK: false }, null, 2) +
        '\n',
    { flag: 'wx' }
);
