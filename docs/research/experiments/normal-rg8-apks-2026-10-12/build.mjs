import fs from 'node:fs';
import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import ts from 'typescript';
import { root, main, donorRoot, hash, readJSON, save } from './assembly.mjs';
const before = readJSON(root + '/preservation-before.json');
assert.equal(before[0].head, 'd64887462672f5fcef96179c5b7daba29f2afe01');
const q = readJSON(donorRoot + '/qualification-prepared.json');
assert(Object.values(q.checks).every((v) => v === true));
const pins = [];
for (const p of q.mainSources.filter(
    (p) =>
        p.file.startsWith('android/') &&
        !p.file.startsWith('android/app/src/main/assets/')
)) {
    assert.equal(hash(fs.readFileSync(main + '/' + p.file)), p.sha256, p.file);
    pins.push(p);
}
save('native-source-reuse.json', {
    donor: q.reference,
    verifiedSourcePins: pins,
    nativeTestsReused: q.reference.nativeTests,
    javaRecompiled: false,
});
const env = { ...process.env };
const req = createRequire(main + '/package.json');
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
let config = fs.readFileSync(main + '/vite.config.mts', 'utf8');
assert(
    config.includes('const rootDir = dirname(fileURLToPath(import.meta.url));')
);
config = config
    .replace(
        "readFileSync('./package.json', 'utf-8')",
        'readFileSync(' + JSON.stringify(main + '/package.json') + ", 'utf-8')"
    )
    .replace(
        'const rootDir = dirname(fileURLToPath(import.meta.url));',
        'const rootDir = ' + JSON.stringify(main) + ';'
    );
const base = ts.transpileModule(config, {
    compilerOptions: {
        target: ts.ScriptTarget.ESNext,
        module: ts.ModuleKind.ESNext,
    },
}).outputText;
fs.writeFileSync(root + '/base-config.mjs', base, { flag: 'wx' });
const sourceFiles = execFileSync(
    'git',
    [
        '-C',
        main,
        'ls-files',
        '-z',
        '--',
        'src',
        'index.html',
        'app.html',
        'login.html',
        'guest-purchase-modal.html',
        '404.html',
        'vite.config.mts',
        'package.json',
        'package-lock.json',
    ],
    { encoding: 'utf8', windowsHide: true }
)
    .split('\0')
    .filter(Boolean);
save(
    'main-source-pins.json',
    sourceFiles.map((file) => ({
        file,
        sha256: hash(fs.readFileSync(main + '/' + file)),
    }))
);
const publicFiles = [];
function walk(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        if (e.isSymbolicLink()) assert.fail('Unexpected public symlink');
        const file = dir + '/' + e.name,
            relative = file.slice((main + '/public/').length);
        if (relative === 'diagnostic' || relative.startsWith('diagnostic/'))
            continue;
        if (e.isDirectory()) walk(file);
        else
            publicFiles.push({
                file,
                relative,
                bytes: fs.statSync(file).size,
                sha256: hash(fs.readFileSync(file)),
            });
    }
}
walk(main + '/public');
assert(publicFiles.reduce((n, p) => n + p.bytes, 0) < 64 * 1024 * 1024);
save('public-pins.json', publicFiles);
for (const variant of ['reference', 'candidate']) {
    const dir = root + '/' + variant;
    assert(!fs.existsSync(dir));
    fs.mkdirSync(dir);
    const generated = `import base from './base-config.mjs';
import fs from 'node:fs';
import {mergeConfig} from 'vite';
import {plugins} from './assembly.mjs';
const files=JSON.parse(fs.readFileSync(${JSON.stringify(root + '/public-pins.json')}));
const served=[];
export default mergeConfig(base,{root:${JSON.stringify(main)},publicDir:false,cacheDir:${JSON.stringify(dir + '/cache')},
build:{outDir:${JSON.stringify(dir + '/dist')},emptyOutDir:false},
plugins:[...plugins(${JSON.stringify(variant)},served),{name:'bounded-static-assets',generateBundle(){
 for(const p of files)this.emitFile({type:'asset',fileName:p.relative,source:fs.readFileSync(p.file)});
 this.emitFile({type:'asset',fileName:'diagnostic/catalog.json',source:fs.readFileSync(${JSON.stringify(donorRoot + '/reference/source/public/diagnostic/catalog.json')})});
},closeBundle(){fs.writeFileSync(${JSON.stringify(dir + '/served.json')},JSON.stringify(served,null,2)+'\\n',{flag:'wx'});}}],
worker:{plugins:()=>plugins(${JSON.stringify(variant)},served)}});
`;
    const cfg = root + '/vite-' + variant + '.mjs';
    fs.writeFileSync(cfg, generated, { flag: 'wx' });
    console.log('Web build: ' + variant);
    const fd = fs.openSync(dir + '/web.log', 'wx');
    const code = await new Promise((resolve, reject) => {
        const child = spawn(
            process.execPath,
            [
                main + '/node_modules/vite/bin/vite.js',
                'build',
                '--config',
                cfg,
                '--configLoader',
                'runner',
            ],
            { cwd: main, env, stdio: ['ignore', fd, fd], windowsHide: true }
        );
        child.on('error', reject);
        child.on('close', resolve);
    });
    fs.closeSync(fd);
    save(variant + '/web-stage.json', { code, deviceAccess: false });
    assert.equal(code, 0, 'Web build failed: ' + variant);
    const list = [];
    function visit(dir) {
        for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
            const file = dir + '/' + e.name;
            if (e.isDirectory()) visit(file);
            else
                list.push({
                    file: file.slice((root + '/' + variant + '/dist/').length),
                    sha256: hash(fs.readFileSync(file)),
                    bytes: fs.statSync(file).size,
                });
        }
    }
    visit(dir + '/dist');
    save(variant + '/web-manifest.json', list);
    assert(
        !list.some(
            (p) => p.file === 'diagnostic/suntrail-pack-switzerland-v6.pmtiles'
        )
    );
    for (const [label, script] of [
        ['assets', 'check-capacitor-assets.mjs'],
        ['budget', 'check-bundle-budget.mjs'],
    ]) {
        const output = execFileSync(
            process.execPath,
            [main + '/scripts/' + script],
            { cwd: dir, env, encoding: 'utf8', windowsHide: true }
        );
        fs.writeFileSync(dir + '/' + label + '.log', output, { flag: 'wx' });
    }
    console.log('Web and budgets pass: ' + variant);
}
