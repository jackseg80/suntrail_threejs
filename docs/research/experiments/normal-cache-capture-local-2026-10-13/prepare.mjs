import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url)),
    base = path.dirname(root);
const files = [];
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
function save(folder, name, edit = (x) => x) {
    const source = base + '/' + folder + '/' + name,
        raw = fs.readFileSync(source, 'utf8'),
        code = edit(raw);
    fs.writeFileSync(root + '/' + name, code, { flag: 'wx' });
    files.push({
        source: path.relative(base, source).replaceAll('\\', '/'),
        file: name,
        originalSHA256: sha(raw),
        generatedSHA256: sha(code),
    });
}
function once(code, anchor, replacement) {
    assert.equal(code.split(anchor).length, 2, anchor);
    return code.replace(anchor, replacement);
}
save('normal-capture-local-2026-10-13', 'capture.mjs', (x) => {
    x = once(
        x,
        '        if (!ids.has(t)) ids.set(t, ids.size);',
        `        let id = ids.get(t);
        if (id === undefined) { id = ids.size; ids.set(t, id); }`
    );
    return once(x, '            id: ids.get(t),', '            id,');
});
save('normal-capture-local-2026-10-13', 'capture.test.mjs', (x) => {
    for (const f of ['snapshot', 'decode', 'content'])
        x = x.replaceAll(
            "'./" + f + ".mjs'",
            "'../normal-capture-local-2026-10-13/" + f + ".mjs'"
        );
    return x;
});
save('normal-compact-witness-local-2026-10-13', 'integration.test.mjs');
save('normal-compact-witness-local-2026-10-13', 'typecheck.mjs');
save('normal-compact-witness-local-2026-10-13', 'vitest.config.mjs', (x) =>
    x
        .replaceAll('COMPACT_VARIANT', 'CACHE_VARIANT')
        .replaceAll(
            'normal-compact-witness-local-2026-10-13/integration.test.mjs',
            'normal-cache-capture-local-2026-10-13/integration.test.mjs'
        )
        .replace(
            "            'outputs/progressive-terrain/normal-compact-witness-local-2026-10-13/content.test.mjs',\r\n",
            ''
        )
        .replace(
            "            'outputs/progressive-terrain/normal-compact-witness-local-2026-10-13/content.test.mjs',\n",
            ''
        )
);
fs.writeFileSync(
    root + '/source-provenance.json',
    JSON.stringify({ files, phoneAccess: false, newAPK: false }, null, 2) +
        '\n',
    { flag: 'wx' }
);
