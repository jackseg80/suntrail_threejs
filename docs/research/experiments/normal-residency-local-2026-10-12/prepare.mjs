import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import ts from 'typescript';
import {
    plugins as previous,
    entries,
} from '../normal-rg8-android-prepared-2026-10-12/assembly.mjs';
import { plugins as guards } from '../normal-rg8-android-guards-prepared-2026-10-12/assembly.mjs';
import { main, root, plugin } from './assembly.mjs';
import { snapshots } from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
const hash = (b) => crypto.createHash('sha256').update(b).digest('hex');
const save = (f, v) =>
    fs.writeFileSync(
        root + '/' + f + '.json',
        JSON.stringify(v, null, 2) + '\n'
    );
if (!fs.existsSync(root + '/preservation-before.json'))
    save('preservation-before', snapshots());
const config = ts.readConfigFile(main + '/tsconfig.json', ts.sys.readFile),
    parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, main);
for (const variant of ['reference', 'candidate']) {
    const overrides = new Map(entries(variant)),
        changes = [],
        all = [
            ...(variant === 'candidate' ? guards() : previous('reference')),
            plugin(),
        ];
    for (const file of [
        'tileCache.ts',
        'terrain/tileQueue.ts',
        'workerManager.ts',
        'terrain.ts',
    ]) {
        const rel = 'src/modules/' + file,
            id = main + '/' + rel,
            original = overrides.get(rel) ?? fs.readFileSync(id, 'utf8');
        let code = original;
        for (const p of all)
            if (typeof p.transform === 'function') {
                const result = await p.transform(code, id);
                if (result !== undefined)
                    code = typeof result === 'string' ? result : result.code;
            }
        overrides.set(rel, code);
        const dest = root + '/overlay-' + variant + '/' + rel;
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        fs.writeFileSync(dest, code);
        changes.push({
            file: rel,
            originalSHA256: hash(original),
            assembledSHA256: hash(code),
        });
    }
    const virtual = new Map(
            [...overrides].map(([f, s]) => [(main + '/' + f).toLowerCase(), s])
        ),
        host = ts.createCompilerHost(parsed.options),
        get = host.getSourceFile.bind(host),
        read = host.readFile.bind(host),
        exists = host.fileExists.bind(host),
        normalize = (f) => path.resolve(f).replaceAll('\\', '/').toLowerCase();
    host.readFile = (f) => virtual.get(normalize(f)) ?? read(f);
    host.fileExists = (f) => virtual.has(normalize(f)) || exists(f);
    host.getSourceFile = (f, v, onError, createNew) =>
        virtual.has(normalize(f))
            ? ts.createSourceFile(f, virtual.get(normalize(f)), v, true)
            : get(f, v, onError, createNew);
    const program = ts.createProgram({
        rootNames: [
            ...parsed.fileNames,
            ...[...overrides.keys()].map((f) => main + '/' + f),
        ],
        options: parsed.options,
        host,
    });
    const diagnostics = ts
        .getPreEmitDiagnostics(program)
        .map((d) => ({
            code: d.code,
            file: d.file?.fileName,
            line: d.file
                ? d.file.getLineAndCharacterOfPosition(d.start ?? 0).line + 1
                : null,
            message: ts.flattenDiagnosticMessageText(d.messageText, '\n'),
        }));
    save('typecheck-' + variant, {
        variant,
        diagnostics,
        changes,
        virtualFiles: overrides.size,
    });
    assert.equal(
        diagnostics.length,
        0,
        JSON.stringify(diagnostics.slice(0, 8))
    );
    console.log(
        JSON.stringify({
            variant,
            diagnostics: 0,
            virtualFiles: overrides.size,
            observerFiles: changes.length,
        })
    );
}
assert.deepEqual(
    snapshots(),
    JSON.parse(fs.readFileSync(root + '/preservation-before.json'))
);
