import fs from 'node:fs';
const base = 'outputs/progressive-terrain',
    root = base + '/normal-camera-pair-local-2026-10-13',
    old = base + '/normal-compact-apks-prepared-2026-10-13/pilot';
fs.mkdirSync(root + '/pilot', { recursive: true });
for (const d of fs.readdirSync(old, { withFileTypes: true }))
    if (d.isFile() && (d.name.endsWith('.mjs') || d.name.endsWith('.py'))) {
        const s = fs
            .readFileSync(old + '/' + d.name, 'utf8')
            .replaceAll(
                '--authorized-normal-compact-witness-pilot',
                '--authorized-normal-camera-pair-pilot'
            )
            .replaceAll('normal-compact-witness-v1-', 'normal-camera-pair-v1-');
        fs.writeFileSync(root + '/pilot/' + d.name, s, { flag: 'wx' });
    }
for (const n of [
    'content-gate.mjs',
    'content-fixture.mjs',
    'residence.mjs',
    'camera-gate.test.mjs',
])
    fs.copyFileSync(
        base + '/normal-camera-gate-local-2026-10-13/pilot/' + n,
        root + '/pilot/' + n,
        fs.constants.COPYFILE_EXCL
    );
const p = root + '/pilot/content-gate.mjs';
let s = fs
    .readFileSync(p, 'utf8')
    .replace(
        'requireComplete3D(value) {',
        "requireComplete3D(value, variant = 'reference') {"
    )
    .replace(
        "requireNormalFormat(value.scene.normal, 'reference');",
        'requireNormalFormat(value.scene.normal, variant);'
    );
fs.writeFileSync(p, s);
console.log('Isolated pair sources created; no native entry point executed.');
