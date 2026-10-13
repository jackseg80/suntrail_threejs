import fs from 'node:fs';
import crypto from 'node:crypto';
const root = new URL('./', import.meta.url);
const sources = [];
function read(rel) {
    const text = fs.readFileSync(new URL(rel, root), 'utf8');
    sources.push({
        file: rel,
        sha256: crypto.createHash('sha256').update(text).digest('hex'),
    });
    return text;
}
function once(code, anchor, replace) {
    if (code.split(anchor).length !== 2)
        throw Error('Capture source anchor drift: ' + anchor);
    return code.replace(anchor, replace);
}
const previousRuntime = read(
    '../normal-readiness-local-2026-10-12/runtime.mjs'
);
let runtime =
    previousRuntime.slice(
        0,
        previousRuntime.indexOf('export function readinessWorkers')
    ) +
    previousRuntime.slice(
        previousRuntime.indexOf('export function instrumentedSnapshot')
    );
runtime = once(
    runtime,
    'return out.sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));',
    'return out;'
);
runtime = once(runtime, 'schema: 1,', 'schema: 2,');
fs.writeFileSync(new URL('snapshot.mjs', root), runtime);
const content = once(
    read('../normal-content-local-2026-10-12/content.mjs'),
    's.schema !== 1',
    's.schema !== 2'
);
fs.writeFileSync(new URL('content.mjs', root), content);
fs.writeFileSync(
    new URL('derivation.json', root),
    JSON.stringify(
        {
            sources: [...new Map(sources.map((s) => [s.file, s])).values()],
            changes: [
                'snapshot tiles unsorted and schema 2',
                'content quiet gate accepts schema 2; raw shape/order stricter; all hashes, owner checks, bounds and cleanup unchanged',
            ],
            nativeQualified: false,
        },
        null,
        2
    ) + '\n'
);
