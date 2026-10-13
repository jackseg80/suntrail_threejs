// Reuse prior benches/configuration; every adaptive source replacement is checked.
import fs from 'node:fs';
const root = new URL('./', import.meta.url);
function once(code, anchor, replacement) {
    if (code.split(anchor).length !== 2)
        throw Error('Fixture anchor drift: ' + anchor);
    return code.replace(anchor, replacement);
}
const read = (name) =>
    fs.readFileSync(
        new URL('../normal-manifest-local-2026-10-12/' + name, root),
        'utf8'
    );
const write = (name, code) => fs.writeFileSync(new URL(name, root), code);
for (const name of ['prepare.mjs', 'vitest.config.mjs']) {
    write(
        name,
        read(name)
            .replaceAll(
                'normal-manifest-local-2026-10-12',
                'normal-capture-local-2026-10-13'
            )
            .replaceAll('MANIFEST_VARIANT', 'CAPTURE_VARIANT')
    );
}
let integration = read('integration.test.mjs');
integration = `import {decodeCache} from './decode.mjs';\n` + integration;
integration = integration.replaceAll(
    'expect(cache.__residencyCache()).toEqual(expected);',
    'expect(decodeCache(cache.__residencyCache())).toEqual(expected);'
);
integration = once(
    integration,
    'expect(seen.cache).toEqual(before);',
    'expect(seen.schema).toBe(2);\n    expect(decodeCache(seen.cache)).toEqual(decodeCache(before));'
);
integration = once(
    integration,
    "import {decodeCache} from './decode.mjs';",
    "import {decodeCache,decodeSnapshot} from './decode.mjs';"
);
integration = once(
    integration,
    "expect('epoch' in seen).toBe(false);",
    "expect('epoch' in seen).toBe(false);\n    expect(decodeSnapshot(JSON.parse(JSON.stringify(seen))).schema).toBe(1);"
);
write('integration.test.mjs', integration);
let contentTests = fs.readFileSync(
    new URL('../normal-content-local-2026-10-12/content.test.mjs', root),
    'utf8'
);
contentTests = once(
    contentTests,
    "from '../normal-residency-local-2026-10-12/residency.mjs'",
    "from './capture.mjs'"
);
contentTests =
    `import {decodeSnapshot,decodeFingerprint} from './decode.mjs';\n` +
    contentTests;
contentTests = once(contentTests, 'schema: 1,', 'schema: 2,');
contentTests = once(
    contentTests,
    'profile: { zoom: 14 },',
    "profile: {mode2D:true,preset:'balanced',source:'offline',resolution:128,range:4,relief:1,shadows:true,zoom:14},"
);
contentTests = once(
    contentTests,
    '({ ...s(), atMs })',
    '({ ...decodeSnapshot(s()), atMs })'
);
contentTests = once(
    contentTests,
    'return fingerprintResidence(() => f.cache.entries(), f.s, {',
    'return decodeFingerprint(await fingerprintResidence(() => f.cache.entries(), f.s, {'
);
contentTests = once(
    contentTests,
    '        ...options,\n    });',
    '        ...options,\n    }));'
);
write('content.test.mjs', contentTests);
let config = fs.readFileSync(new URL('vitest.config.mjs', root), 'utf8');
config = once(
    config,
    "'outputs/progressive-terrain/normal-capture-local-2026-10-13/integration.test.mjs',",
    "'outputs/progressive-terrain/normal-capture-local-2026-10-13/integration.test.mjs',\n            'outputs/progressive-terrain/normal-capture-local-2026-10-13/content.test.mjs',"
);
write('vitest.config.mjs', config);
let worker = read('benchmark-worker.mjs');
worker = once(
    worker,
    "import { cacheManifest as compact } from './manifest.mjs';",
    "import { cacheManifest as compact } from './capture.mjs';\nimport {decodeCache,decodeSnapshot} from './decode.mjs';"
);
worker = once(
    worker,
    "from './corpus.mjs'",
    "from '../normal-manifest-local-2026-10-12/corpus.mjs'"
);
worker = once(worker, "from './snapshot.mjs'", "from './snapshot.mjs'");
worker = once(
    worker,
    'IS_2D_MODE: true,',
    "IS_2D_MODE: true, PERFORMANCE_PRESET:'balanced',MAP_SOURCE:'offline',RESOLUTION:128,RANGE:4,RELIEF_EXAGGERATION:1,SHADOWS:true,ZOOM:14,"
);
worker = once(
    worker,
    'let hashable = first;',
    "const hostStart = performance.now();\nconst canonical = variant === 'old' ? first : (scope === 'cache' ? decodeCache(first) : decodeSnapshot(first));\nconst hostDecodeMs = performance.now() - hostStart;\nlet hashable = canonical;"
);
worker = once(
    worker,
    'const { atMs, observerMs, ...shape } = first;',
    'const { atMs, observerMs, ...shape } = canonical;'
);
worker = once(
    worker,
    'firstMs,',
    'firstMs,\n        hostDecodeMs,\n        transportBytes:Buffer.byteLength(JSON.stringify(first)),'
);
write('benchmark-worker.mjs', worker);
write('benchmark.mjs', read('benchmark.mjs'));
let browser = read('browser.mjs');
browser = once(
    browser,
    "'/new.mjs': root + '/manifest.mjs',",
    "'/new.mjs': root + '/capture.mjs',\n    '/decode.mjs': root + '/decode.mjs',"
);
browser = once(
    browser,
    "const THREE = await import('/three.module.js');",
    "const THREE = await import('/three.module.js');\n                                const {decodeCache,decodeSnapshot} = await import('/decode.mjs');"
);
browser = once(
    browser,
    'IS_2D_MODE: true,',
    "IS_2D_MODE: true, PERFORMANCE_PRESET:'balanced',MAP_SOURCE:'offline',RESOLUTION:128,RANGE:4,RELIEF_EXAGGERATION:1,SHADOWS:true,ZOOM:14,"
);
browser = once(
    browser,
    'let hashable = first;',
    "const hostStart = performance.now();\n                                    const canonical = variant === 'old' ? first : (scope === 'cache' ? decodeCache(first) : decodeSnapshot(first));\n                                    const hostDecodeMs = performance.now() - hostStart;\n                                    let hashable = canonical;"
);
browser = once(
    browser,
    '                                            first;',
    '                                            canonical;'
);
browser = once(
    browser,
    '                                        firstMs,',
    '                                        firstMs,\n                                        hostDecodeMs,\n                                        transportBytes:new TextEncoder().encode(JSON.stringify(first)).length,'
);
write('browser.mjs', browser);
