import fs from 'node:fs';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { spawn, execFileSync } from 'node:child_process';
import {
    root,
    main,
    previous,
    donorRoot,
    hash,
    save,
    readJSON,
} from './assembly.mjs';
const q = readJSON(previous + '/qualification-prepared.json');
assert(Object.values(q.checks).every((v) => v === true));
for (const pin of q.dependencies)
    assert.equal(
        hash(fs.readFileSync(previous + '/' + pin.file)),
        pin.sha256,
        pin.file
    );
for (const pin of q.mainSourcePins)
    assert.equal(
        hash(fs.readFileSync(main + '/' + pin.file)),
        pin.sha256,
        pin.file
    );
for (const pin of readJSON(previous + '/public-pins.json'))
    assert.equal(hash(fs.readFileSync(pin.file)), pin.sha256, pin.file);
for (const pin of readJSON(previous + '/native-source-reuse.json')
    .verifiedSourcePins)
    assert.equal(
        hash(fs.readFileSync(main + '/' + pin.file)),
        pin.sha256,
        pin.file
    );
const local =
    main + '/outputs/progressive-terrain/normal-rg8-shadows-local-2026-10-12';
const shadow = readJSON(local + '/qualification-final.json');
assert(Object.values(shadow.checks).every((v) => v === true));
for (const pin of shadow.sourcePins)
    assert.equal(
        hash(fs.readFileSync(local + '/' + pin.file)),
        pin.sha256,
        pin.file
    );
save('reuse.json', {
    at: new Date().toISOString(),
    reference: {
        ...q.reference,
        file: '../normal-rg8-android-prepared-2026-10-12/' + q.reference.file,
    },
    priorQualificationSHA256: hash(
        fs.readFileSync(previous + '/qualification-prepared.json')
    ),
    shadowQualificationSHA256: hash(
        fs.readFileSync(local + '/qualification-final.json')
    ),
    fullTestsReused: 2015,
    shadowChecksReused: 1013,
    mainSourcePins: q.mainSourcePins,
    sourceDependencies: q.dependencies,
    nativeCodeChanged: false,
    deviceAccess: false,
});
for (const file of [
    'native-source-reuse.json',
    'main-source-pins.json',
    'public-pins.json',
    'base-config.mjs',
])
    fs.copyFileSync(
        previous + '/' + file,
        root + '/' + file,
        fs.constants.COPYFILE_EXCL
    );
let packaging = fs.readFileSync(previous + '/package_apks.py', 'utf8');
assert(packaging.includes("for variant in ['reference', 'candidate']:"));
packaging = packaging
    .replace(
        "for variant in ['reference', 'candidate']:",
        "for variant in ['candidate']:"
    )
    .replace(
        "'suntrail-normal-' + variant",
        "'suntrail-normal-guards-' + variant"
    );
fs.writeFileSync(root + '/package_apks.py', packaging, { flag: 'wx' });
fs.copyFileSync(
    previous + '/test_packaging.py',
    root + '/test_packaging.py',
    fs.constants.COPYFILE_EXCL
);
const dir = root + '/candidate';
assert(!fs.existsSync(dir));
fs.mkdirSync(dir);
const cfg = `import base from './base-config.mjs';
import fs from 'node:fs';
import {mergeConfig} from 'vite';
import {plugins} from './assembly.mjs';
const files=JSON.parse(fs.readFileSync(${JSON.stringify(root + '/public-pins.json')}));
const served=[];
export default mergeConfig(base,{root:${JSON.stringify(main)},publicDir:false,cacheDir:${JSON.stringify(dir + '/cache')},build:{outDir:${JSON.stringify(dir + '/dist')},emptyOutDir:false},
plugins:[...plugins(served),{name:'bounded-static-assets',generateBundle(){for(const p of files)this.emitFile({type:'asset',fileName:p.relative,source:fs.readFileSync(p.file)});
this.emitFile({type:'asset',fileName:'diagnostic/catalog.json',source:fs.readFileSync(${JSON.stringify(donorRoot + '/reference/source/public/diagnostic/catalog.json')})});},
closeBundle(){fs.writeFileSync(${JSON.stringify(dir + '/served.json')},JSON.stringify(served,null,2)+'\\n',{flag:'wx'});}}],worker:{plugins:()=>plugins(served)}});
`;
fs.writeFileSync(root + '/vite-candidate.mjs', cfg, { flag: 'wx' });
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
const fd = fs.openSync(dir + '/web.log', 'wx');
const code = await new Promise((resolve, reject) => {
    const child = spawn(
        process.execPath,
        [
            main + '/node_modules/vite/bin/vite.js',
            'build',
            '--config',
            root + '/vite-candidate.mjs',
            '--configLoader',
            'runner',
        ],
        { cwd: main, env, stdio: ['ignore', fd, fd], windowsHide: true }
    );
    child.on('error', reject);
    child.on('close', resolve);
});
fs.closeSync(fd);
save('candidate/web-stage.json', { code });
assert.equal(code, 0);
const files = [];
function visit(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const file = dir + '/' + e.name;
        if (e.isDirectory()) visit(file);
        else
            files.push({
                file: file.slice((root + '/candidate/dist/').length),
                bytes: fs.statSync(file).size,
                sha256: hash(fs.readFileSync(file)),
            });
    }
}
visit(dir + '/dist');
save('candidate/web-manifest.json', files);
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
    'New candidate web built and checked; old reference reused without copying.'
);
