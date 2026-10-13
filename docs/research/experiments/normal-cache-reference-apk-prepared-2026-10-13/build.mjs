import fs from 'node:fs';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { spawn, execFileSync } from 'node:child_process';
import { main, root, donorRoot, hash, readJSON } from './assembly.mjs';
import { snapshots } from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
const original =
        main +
        '/outputs/progressive-terrain/normal-rg8-android-prepared-2026-10-12',
    guards =
        main +
        '/outputs/progressive-terrain/normal-rg8-android-guards-prepared-2026-10-12';
const save = (file, data) =>
    fs.writeFileSync(root + '/' + file, JSON.stringify(data, null, 2) + '\n', {
        flag: 'wx',
    });
const failedReference = process.argv.includes(
    '--resume-after-failed-reference'
);
const resume =
    process.argv.includes('--resume-after-reference') || failedReference;
if (resume) {
    assert(
        fs.existsSync(
            root +
                (failedReference
                    ? '/build-failure-1/web-stage.json'
                    : '/reference/web-manifest.json')
        )
    );
    if (failedReference)
        assert.equal(
            readJSON(root + '/build-failure-1/web-stage.json').code,
            1
        );
    assert(!fs.existsSync(root + '/candidate'));
    assert.deepEqual(snapshots(), readJSON(root + '/preservation-before.json'));
} else {
    assert(!fs.existsSync(root + '/preservation-before.json'));
    save('preservation-before.json', snapshots());
}
const reused = [];
for (const folder of [
    original,
    guards,
    main + '/outputs/progressive-terrain/normal-residency-local-2026-10-12',
    main + '/outputs/progressive-terrain/normal-content-local-2026-10-12',
    main + '/outputs/progressive-terrain/normal-window-local-2026-10-12',
    main + '/outputs/progressive-terrain/normal-readiness-local-2026-10-12',
    main + '/outputs/progressive-terrain/normal-capture-local-2026-10-13',
    main +
        '/outputs/progressive-terrain/normal-canvas-content-local-2026-10-13',
    main +
        '/outputs/progressive-terrain/normal-compact-witness-local-2026-10-13',
    main + '/outputs/progressive-terrain/normal-cache-capture-local-2026-10-13',
    main +
        '/outputs/progressive-terrain/normal-cache-diagnostic-pilot-local-2026-10-13',
]) {
    const file =
            folder +
            '/' +
            (folder === original || folder === guards
                ? 'qualification-prepared.json'
                : folder.endsWith('/normal-canvas-content-local-2026-10-13') ||
                    folder.endsWith(
                        '/normal-compact-witness-local-2026-10-13'
                    ) ||
                    folder.endsWith('/normal-cache-capture-local-2026-10-13') ||
                    folder.endsWith(
                        '/normal-cache-diagnostic-pilot-local-2026-10-13'
                    )
                  ? 'review.json'
                  : 'qualification.json'),
        q = readJSON(file);
    assert(Object.values(q.checks).every((v) => v === true));
    reused.push({
        folder: folder.slice(main.length + 1),
        qualificationSHA256: hash(fs.readFileSync(file)),
    });
    for (const p of q.sources ?? [])
        assert.equal(
            hash(fs.readFileSync(folder + '/' + p.file)),
            p.sha256,
            p.file
        );
    for (const p of q.dependencies ?? [])
        assert.equal(
            hash(fs.readFileSync(folder + '/' + p.file)),
            p.sha256,
            p.file
        );
    for (const p of q.mainSourcePins ?? [])
        assert.equal(
            hash(fs.readFileSync(main + '/' + p.file)),
            p.sha256,
            p.file
        );
}
for (const p of readJSON(original + '/public-pins.json'))
    assert.equal(hash(fs.readFileSync(p.file)), p.sha256);
for (const p of readJSON(original + '/native-source-reuse.json')
    .verifiedSourcePins)
    assert.equal(hash(fs.readFileSync(main + '/' + p.file)), p.sha256);
for (const file of [
    'native-source-reuse.json',
    'main-source-pins.json',
    'public-pins.json',
    'base-config.mjs',
]) {
    if (resume)
        assert.equal(
            hash(fs.readFileSync(root + '/' + file)),
            hash(fs.readFileSync(original + '/' + file))
        );
    else
        fs.copyFileSync(
            original + '/' + file,
            root + '/' + file,
            fs.constants.COPYFILE_EXCL
        );
}
const oldPackaging = fs.readFileSync(original + '/package_apks.py', 'utf8'),
    newPackaging = oldPackaging
        .replace(
            "'suntrail-normal-' + variant",
            "'suntrail-cache-counts-' + variant"
        )
        .replace(
            "for variant in ['reference', 'candidate']:",
            "for variant in ['reference']:"
        );
assert.notEqual(newPackaging, oldPackaging);
assert.equal(
    newPackaging
        .replace(
            "for variant in ['reference']:",
            "for variant in ['reference', 'candidate']:"
        )
        .replace(
            "'suntrail-cache-counts-' + variant",
            "'suntrail-normal-' + variant"
        ),
    oldPackaging
);
if (resume)
    assert.equal(
        fs.readFileSync(root + '/package_apks.py', 'utf8'),
        newPackaging
    );
else {
    fs.writeFileSync(root + '/package_apks.py', newPackaging, { flag: 'wx' });
    save('source-reuse.json', {
        at: new Date().toISOString(),
        reused,
        packaging: {
            donorSourceSHA256: hash(oldPackaging),
            newSourceSHA256: hash(newPackaging),
            onlyBasenameAndVariantListChanged: true,
        },
        nativeCodeChanged: false,
        phoneAccess: false,
    });
}
const env = { ...process.env },
    req = createRequire(main + '/package.json');
if (fs.existsSync(main + '/.env'))
    for (const [k, v] of Object.entries(
        req('dotenv').parse(fs.readFileSync(main + '/.env'))
    ))
        if (k.startsWith('VITE_')) env[k] = v;
Object.assign(env, {
    CAPACITOR: 'true',
    VITE_SOLAR_TERRAIN_ENVELOPE: '0',
    VITE_ELEVATION_DATA_TEXTURE: '0',
    VITE_PROGRESSIVE_DIAGNOSTIC: '0',
    VITE_PREPARED_TERRAIN_SAMPLER: '0',
    VITE_PACKS_CATALOG_URL: './diagnostic/catalog.json',
    VITE_DIAGNOSTIC_PACK_URL:
        './diagnostic/suntrail-pack-switzerland-v6.pmtiles',
    VITE_DIAGNOSTIC_PACK_VERSION: '6',
    VITE_DIAGNOSTIC_PACK_SIZE_MB: '592',
    VITE_DIAGNOSTIC_PACK_MIN_LOD: '8',
    VITE_DIAGNOSTIC_PACK_MAX_LOD: '14',
    VITE_DIAGNOSTIC_PACK_FULL_COVERAGE: 'true',
    SUNTRAIL_ALLOW_DIAGNOSTIC_ASSETS: '1',
});
for (const variant of ['reference']) {
    if (resume && !failedReference && variant === 'reference') {
        const dir = root + '/reference',
            files = readJSON(dir + '/web-manifest.json');
        assert.equal(readJSON(dir + '/web-stage.json').code, 0);
        assert(
            !files.some(
                (f) =>
                    f.file === 'diagnostic/suntrail-pack-switzerland-v6.pmtiles'
            )
        );
        for (const f of files)
            assert.equal(
                hash(fs.readFileSync(dir + '/dist/' + f.file)),
                f.sha256
            );
        for (const [label, script] of [
            ['assets', 'check-capacitor-assets.mjs'],
            ['budget', 'check-bundle-budget.mjs'],
        ])
            fs.writeFileSync(
                dir + '/' + label + '.log',
                execFileSync(process.execPath, [main + '/scripts/' + script], {
                    cwd: dir,
                    env,
                    encoding: 'utf8',
                    windowsHide: true,
                }),
                { flag: 'wx' }
            );
        console.log(
            'Reference web reused exactly; only tiny overview pack present.'
        );
        continue;
    }
    const dir = root + '/' + variant;
    assert(!fs.existsSync(dir));
    fs.mkdirSync(dir);
    const config = `import base from './base-config.mjs';import fs from 'node:fs';import {mergeConfig} from 'vite';import {plugins} from './assembly.mjs';const files=JSON.parse(fs.readFileSync(${JSON.stringify(root + '/public-pins.json')})),served=[];export default mergeConfig(base,{root:${JSON.stringify(main)},publicDir:false,cacheDir:${JSON.stringify(dir + '/cache')},build:{outDir:${JSON.stringify(dir + '/dist')},emptyOutDir:false},plugins:[...plugins(${JSON.stringify(variant)},served),{name:'bounded-static-assets',generateBundle(){this.emitFile({type:'asset',fileName:'diagnostic/SMITHY_LICENSE.txt',source:fs.readFileSync('D:/Python/suntrail_threejs/outputs/progressive-terrain/normal-compact-witness-local-2026-10-13/SMITHY_LICENSE.txt')});for(const p of files)this.emitFile({type:'asset',fileName:p.relative,source:fs.readFileSync(p.file)});this.emitFile({type:'asset',fileName:'diagnostic/catalog.json',source:fs.readFileSync(${JSON.stringify(donorRoot + '/reference/source/public/diagnostic/catalog.json')})});},closeBundle(){fs.writeFileSync(${JSON.stringify(dir + '/served.json')},JSON.stringify(served,null,2)+'\\n',{flag:'wx'});}}],worker:{plugins:()=>plugins(${JSON.stringify(variant)},served)}});`;
    fs.writeFileSync(root + '/vite-' + variant + '.mjs', config, {
        flag: 'wx',
    });
    const fd = fs.openSync(dir + '/web.log', 'wx');
    const code = await new Promise((resolve, reject) => {
        const child = spawn(
            process.execPath,
            [
                main + '/node_modules/vite/bin/vite.js',
                'build',
                '--config',
                root + '/vite-' + variant + '.mjs',
                '--configLoader',
                'runner',
            ],
            { cwd: main, env, stdio: ['ignore', fd, fd], windowsHide: true }
        );
        child.on('error', reject);
        child.on('close', resolve);
    });
    fs.closeSync(fd);
    save(variant + '/web-stage.json', { code });
    assert.equal(code, 0, 'Web build failed; log retained');
    const files = [];
    function visit(directory) {
        for (const e of fs.readdirSync(directory, { withFileTypes: true })) {
            const f = directory + '/' + e.name;
            if (e.isDirectory()) visit(f);
            else
                files.push({
                    file: f.slice((dir + '/dist/').length),
                    bytes: fs.statSync(f).size,
                    sha256: hash(fs.readFileSync(f)),
                });
        }
    }
    visit(dir + '/dist');
    save(variant + '/web-manifest.json', files);
    assert(
        !files.some(
            (f) => f.file === 'diagnostic/suntrail-pack-switzerland-v6.pmtiles'
        )
    );
    for (const [label, script] of [
        ['assets', 'check-capacitor-assets.mjs'],
        ['budget', 'check-bundle-budget.mjs'],
    ])
        fs.writeFileSync(
            dir + '/' + label + '.log',
            execFileSync(process.execPath, [main + '/scripts/' + script], {
                cwd: dir,
                env,
                encoding: 'utf8',
                windowsHide: true,
            }),
            { flag: 'wx' }
        );
    console.log(
        JSON.stringify({
            variant,
            webBuilt: true,
            files: files.length,
            packDuplicatedInDist: false,
        })
    );
}
assert.deepEqual(snapshots(), readJSON(root + '/preservation-before.json'));
