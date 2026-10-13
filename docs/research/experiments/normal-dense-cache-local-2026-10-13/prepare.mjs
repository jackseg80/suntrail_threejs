import fs from 'node:fs';
const base = 'outputs/progressive-terrain/',
    root = base + 'normal-dense-cache-local-2026-10-13';
const raw = fs.readFileSync(
    base + 'normal-cache-capture-local-2026-10-13/snapshot.mjs',
    'utf8'
);
const next = raw
    .replace('schema: 2,', 'schema: 3,')
    .replace(
        'cacheEntryCount: cache.entries.length,',
        'cacheEntryCount: cache.entries.length / 35,'
    );
if (raw === next) throw Error('Snapshot anchors changed');
fs.writeFileSync(root + '/snapshot.mjs', next, { flag: 'wx' });
