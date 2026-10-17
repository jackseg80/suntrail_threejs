import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import ts from 'typescript';
import { snapshots } from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
import { main, root, entries, plugins } from './assembly.mjs';
const sha = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex');
const save = (name, data) =>
    fs.writeFileSync(
        root + '/' + name + '.json',
        JSON.stringify(data, null, 2) + '\n',
        { flag: 'wx' }
    );
const before=JSON.parse(fs.readFileSync(root+'/preservation-before.json'));
assert.deepEqual(snapshots(),before);
assert.equal(before[0].head,'ab6033e29572faa68b860edbb4653c74ba82a5fe');
assert(before.every(p=>!p.index));
const priorRoot = path.resolve(root, '../normal-render-hooks-local-2026-10-16');
const prior = JSON.parse(fs.readFileSync('outputs/progressive-terrain/normal-flat-cache-local-2026-10-17/review.json'));
assert(Object.values(prior.checks).every((v) => v === true));
for (const p of prior.sources)
    assert.equal(sha(fs.readFileSync(main + '/' + p.file)), p.sha256, p.file);
save('source-reuse', {
    candidateSHA256: sha(fs.readFileSync(priorRoot + '/candidate.mjs')),
    previousQualificationSHA256: sha(
        fs.readFileSync(priorRoot + '/review.json')
    ),
    previous29TestsReused: true,
    previous60ContextsNotRepeated: true,
});
const config = ts.readConfigFile(main + '/tsconfig.json', ts.sys.readFile);
const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, main);
for (const variant of ['reference', 'candidate']) {
    const overrides = new Map(entries(variant)),
        all = plugins(variant),
        changes = [];
    for (const file of [
        'tileCache.ts',
        'terrain/tileQueue.ts',
        'workerManager.ts',
        'terrain.ts',
    ]) {
        const rel = 'src/modules/' + file,
            id = main + '/' + rel;
        const original = overrides.get(rel) ?? fs.readFileSync(id, 'utf8');
        let code = original;
        for (const p of all)
            if (typeof p.transform === 'function') {
                const result = await p.transform(code, id);
                if (result !== undefined)
                    code = typeof result === 'string' ? result : result.code;
            }
        overrides.set(rel, code);
        changes.push({
            file: rel,
            originalSHA256: sha(original),
            assembledSHA256: sha(code),
        });
    }
    for (const [rel, code] of overrides) {
        const dest = root + '/overlay-' + variant + '/' + rel;
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        fs.writeFileSync(dest, code, { flag: 'wx' });
    }
    const normalize = (file) =>
        path.resolve(file).replaceAll('\\', '/').toLowerCase();
    const virtual = new Map(
        [...overrides].map(([file, code]) => [
            normalize(main + '/' + file),
            code,
        ])
    );
    const host = ts.createCompilerHost(parsed.options);
    const get = host.getSourceFile.bind(host),
        read = host.readFile.bind(host),
        exists = host.fileExists.bind(host);
    host.readFile = (file) => virtual.get(normalize(file)) ?? read(file);
    host.fileExists = (file) => virtual.has(normalize(file)) || exists(file);
    host.getSourceFile = (file, version, onError, createNew) =>
        virtual.has(normalize(file))
            ? ts.createSourceFile(
                  file,
                  virtual.get(normalize(file)),
                  version,
                  true
              )
            : get(file, version, onError, createNew);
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
        })
    );
}
assert.deepEqual(snapshots(), before);
