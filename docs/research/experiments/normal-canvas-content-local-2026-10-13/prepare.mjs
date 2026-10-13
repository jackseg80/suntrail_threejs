import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url)),
    old = root + '/../normal-capture-local-2026-10-13',
    files = [];
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
function once(code, anchor, replacement) {
    assert.equal(
        code.split(anchor).length,
        2,
        'Canvas source anchor drift: ' + anchor
    );
    return code.replace(anchor, replacement);
}
function save(source, file, transform = (x) => x) {
    const raw = fs.readFileSync(source, 'utf8'),
        text = transform(raw);
    fs.mkdirSync(path.dirname(root + '/' + file), { recursive: true });
    fs.writeFileSync(root + '/' + file, text);
    files.push({
        source: path.relative(root, source).replaceAll('\\', '/'),
        file,
        originalSHA256: sha(raw),
        generatedSHA256: sha(text),
    });
}
save(old + '/content.mjs', 'content.mjs', (code) => {
    const start = code.indexOf('export function bitmapReader()'),
        end = code.indexOf('export async function fingerprintResidence');
    assert(start >= 0 && end > start);
    code =
        "import {bitmapReader,mutableRaster,rasterKind} from './reader.mjs';\nexport {bitmapReader} from './reader.mjs';\n" +
        code.slice(0, start) +
        code.slice(end);
    code = once(
        code,
        'const rows = [],',
        'const mutableImages=new Map(), rasterOwners=[];\n    let mutableChecks=0,mutableWitnessBytes=0,pendingPixels;\n    const rows = [],'
    );
    code = once(
        code,
        'copy.byteLength + extraScratch',
        'copy.byteLength + extraScratch + mutableWitnessBytes'
    );
    code = once(
        code,
        'const pixels = reader.read(image);',
        'const pixels = reader.read(image); pendingPixels=pixels;'
    );
    code = once(
        code,
        'images.set(image, value);',
        `images.set(image, value);
            if(!t.isDataTexture && mutableRaster(image)) {
                mutableWitnessBytes+=pendingPixels.byteLength;
                if(mutableWitnessBytes>4*1024*1024)throw Error('Mutable canvas witness 4MiB bound exceeded');
                mutableImages.set(image,{...value,pixels:pendingPixels});
                peakLiveScratchBytes=Math.max(peakLiveScratchBytes,mutableWitnessBytes+2*pendingPixels.byteLength);
            }
            pendingPixels=null;
            rasterOwners.push({binding:key,kind:t.isDataTexture?'typed-array':rasterKind(image),width,height});`
    );
    // Do not change bitmap/typed-array layouts or the complete residence/content gates.
    code = once(
        code,
        '    try {\n        before = snapshot();',
        `    function recheckMutableImages() {
        for(const [image,initial] of mutableImages) {
            unchanged();
            if(image.width!==initial.width||image.height!==initial.height)throw Error('Resident canvas dimensions changed');
            const pixels=reader.read(image);
            if(pixels.byteLength!==initial.bytes)throw Error('Invalid decoded raster byte count');
            peakLiveScratchBytes=Math.max(peakLiveScratchBytes,mutableWitnessBytes+2*pixels.byteLength);
            mutableChecks++;
            if(pixels.some((v,i)=>v!==initial.pixels[i]))throw Error('Resident canvas pixels changed during content preparation');
        }
    }
    try {
        before = snapshot();`
    );
    code = once(
        code,
        '        unchanged();\n        const after = snapshot(),',
        '        recheckMutableImages();\n        unchanged();\n        const after = snapshot(),'
    );
    code = once(
        code,
        'hashedResources: resources,',
        'hashedResources: resources,\n            rasterOwners, mutableCanvasRechecks:mutableChecks, mutableWitnessBytes,'
    );
    code = once(
        code,
        '        images.clear();',
        '        images.clear();\n        mutableImages.clear(); pendingPixels=null;'
    );
    code = once(
        code,
        '    return {\n        residenceMatched: residence.residenceMatched,',
        `    for(const [label,f] of [['reference',reference],['candidate',candidate]]) {
        try {
            const aliases=new Map();
            for(const row of f.entries)for(const slot of ['elev','color','overlay']) {
                const x=row[slot];if(x&&!aliases.has(x.imageAlias))aliases.set(x.imageAlias,x);
            }
            if(!Array.isArray(f.rasterOwners)||f.rasterOwners.length!==aliases.size)throw Error('missing-raster-owner-kinds');
            for(const owner of f.rasterOwners) {
                const x=aliases.get(owner.binding);
                if(!x||owner.width!==x.width||owner.height!==x.height||
                    (x.method==='typed-array-raw'?owner.kind!=='typed-array':!['image-bitmap','html-canvas','offscreen-canvas'].includes(owner.kind)))
                    throw Error('invalid-raster-owner-kind');
                aliases.delete(owner.binding);
            }
            if(aliases.size)throw Error('partial-raster-owner-kinds');
        }catch(e){reasons.push(label+':'+e.message);}
    }
    if(JSON.stringify(reference.rasterOwners)!==JSON.stringify(candidate.rasterOwners))reasons.push('pair:raster-owner-kind-mismatch');
    return {
        residenceMatched: residence.residenceMatched,`
    );
    return code;
});
// Wrap the validated diagnostic bridge; only the content helper changes.
save(old + '/assembly.mjs', 'assembly.mjs', (code) => {
    // Keep capture/snapshot imports on their already qualified helpers.
    code = once(
        code,
        'export function plugin() {',
        "import {plugin as rawPlugin} from '../normal-capture-local-2026-10-13/assembly.mjs';\nexport function plugin() {"
    );
    const start = code.indexOf('export function plugin() {');
    return (
        code
            .slice(0, start)
            .replace(
                "normal-capture-local-2026-10-13';",
                "normal-canvas-content-local-2026-10-13';"
            )
            .replace(
                "import { plugin as previousPlugin } from '../normal-readiness-local-2026-10-12/assembly.mjs';\n",
                ''
            ) +
        `export function plugin(){
        const previous=rawPlugin();
        return {...previous,name:'diagnostic-canvas-content',transform(code,id){
            const assembled=previous.transform(code,id)??code;
            if(id.replaceAll('\\\\','/').split('?')[0]===main+'/src/modules/tileCache.ts')return once(assembled,
                JSON.stringify(main+'/outputs/progressive-terrain/normal-capture-local-2026-10-13/content.mjs'),JSON.stringify(root+'/content.mjs'));
            return assembled!==code?assembled:undefined;
        }};
    }
`
    );
});
// Reuse both the full content regression suite and five actual-module cases.
for (const name of ['content.test.mjs', 'integration.test.mjs'])
    save(old + '/' + name, name, (code) =>
        code
            .replaceAll(
                "from './decode.mjs'",
                "from '../normal-capture-local-2026-10-13/decode.mjs'"
            )
            .replaceAll(
                "from './capture.mjs'",
                "from '../normal-capture-local-2026-10-13/capture.mjs'"
            )
    );
save(old + '/vitest.config.mjs', 'vitest.config.mjs', (code) =>
    code
        .replaceAll(
            'normal-capture-local-2026-10-13/',
            'normal-canvas-content-local-2026-10-13/'
        )
        .replaceAll('CAPTURE_VARIANT', 'CANVAS_VARIANT')
);
save(old + '/prepare.mjs', 'typecheck.mjs');
// Native adapter stays inert on import; early persistence is tested with injected helpers.
save(
    root + '/../normal-capture-apks-prepared-2026-10-13/pilot/native.mjs',
    'pilot/native.mjs',
    (code) => {
        code = once(
            code,
            "from '../../normal-content-local-2026-10-12/content.mjs'",
            "from '../content.mjs'"
        );
        code = once(
            code,
            '    const transitionTo3D = helpers.enter3D ?? enter3D;',
            `    const transitionTo3D = helpers.enter3D ?? enter3D;
    const readStable3D=helpers.settle3D??(()=>settle(false)),readCoverage=helpers.coverage??(()=>coverage()),
        readFingerprint=helpers.fingerprint??(()=>fingerprint());`
        );
        code = once(
            code,
            'const stable = await settle(false),\n                cover = await coverage();',
            "const stable = await readStable3D();\n            await record(variant+'-3d-residence',stable);\n            const cover=await readCoverage();\n            await record(variant+'-coverage-before-content',cover);"
        );
        code = once(
            code,
            'const content = await fingerprint(),\n                samples = await boundarySamples();\n            requireResidence(stable.samples, samples);',
            'const content = await readFingerprint(),\n                samples = await boundarySamples();\n            requireResidence(stable.samples, samples);'
        );
        return code;
    }
);
for (const name of [
    'device.mjs',
    'pilot.mjs',
    'restore.mjs',
    'settle.mjs',
    'trace-capture.mjs',
    'capture-readers.mjs',
    'native.test.mjs',
    'fixture.mjs',
    'readiness-adapter.test.mjs',
    'pilot.test.mjs',
    'trace.test.mjs',
    'capture-readers.test.mjs',
])
    save(
        root + '/../normal-capture-apks-prepared-2026-10-13/pilot/' + name,
        'pilot/' + name
    );
fs.writeFileSync(
    root + '/source-provenance.json',
    JSON.stringify({ files, phoneAccess: false, newAPK: false }, null, 2) + '\n'
);
