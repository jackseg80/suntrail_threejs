import fs from 'node:fs';
const base = 'outputs/progressive-terrain/',
    root = base + 'normal-dense-cache-local-2026-10-13';
let entry = fs.readFileSync(
    base + 'normal-specialized-snapshot-local-2026-10-13/browser-entry.mjs',
    'utf8'
);
const start = entry.indexOf('    const cache = {'),
    end = entry.indexOf('    return {', start);
if (start < 0 || end < start) throw Error('Browser fixture anchor drift');
entry =
    entry.slice(0, start) +
    '    input.cache = () => cacheManifest(map.entries(), pins);\n' +
    entry.slice(end);
fs.writeFileSync(root + '/browser-entry.mjs', entry, { flag: 'wx' });
let harness = fs
    .readFileSync(
        base + 'normal-specialized-snapshot-local-2026-10-13/browser.mjs',
        'utf8'
    )
    .replaceAll(
        'normal-specialized-snapshot-local-2026-10-13',
        'normal-dense-cache-local-2026-10-13'
    );
harness = harness.replace(
    'const { fixture, capture } =',
    'const { fixture, capture } ='
);
harness = harness.replace(
    'const copy = structuredClone(v);',
    'const copy = v.schema === 3 ? inflateSnapshot(v) : structuredClone(v);'
);
const importAnchor = 'const { fixture, capture } =';
if (!harness.includes(importAnchor)) throw Error('Import anchor drift');
harness = harness.replace(
    importAnchor,
    'const { fixture, capture, inflateSnapshot } ='
);
fs.writeFileSync(root + '/browser.mjs', harness, { flag: 'wx' });
fs.appendFileSync(
    root + '/browser-entry.mjs',
    "\nexport {inflateSnapshot} from './decode.mjs';\n"
);
