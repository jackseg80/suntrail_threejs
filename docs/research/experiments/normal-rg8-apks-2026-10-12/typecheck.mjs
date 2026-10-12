import fs from 'node:fs';
import assert from 'node:assert/strict';
import ts from 'typescript';
import { main, root, entries, bridge, save } from './assembly.mjs';
for (const variant of ['reference', 'candidate']) {
    const map = entries(variant);
    map.set(
        'src/modules/terrain.ts',
        fs.readFileSync(main + '/src/modules/terrain.ts', 'utf8') +
            bridge(variant)
    );
    const overlay = new Map(
        [...map].map(([file, s]) => [main + '/' + file, s])
    );
    const config = ts.readConfigFile(main + '/tsconfig.json', ts.sys.readFile);
    assert(!config.error);
    const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, main),
        host = ts.createCompilerHost(parsed.options);
    const norm = (f) => f.replaceAll('\\', '/'),
        exists = host.fileExists.bind(host),
        read = host.readFile.bind(host);
    host.fileExists = (f) => overlay.has(norm(f)) || exists(f);
    host.readFile = (f) => overlay.get(norm(f)) ?? read(f);
    host.getSourceFile = (file, version) => {
        const text = host.readFile(file);
        return text === undefined
            ? undefined
            : ts.createSourceFile(file, text, version);
    };
    const program = ts.createProgram(
        [...parsed.fileNames, ...overlay.keys()],
        parsed.options,
        host
    );
    const diagnostics = ts.getPreEmitDiagnostics(program).map((d) => ({
        file: d.file?.fileName,
        code: d.code,
        message: ts.flattenDiagnosticMessageText(d.messageText, '\n'),
    }));
    save('typecheck-' + variant + '.json', { variant, diagnostics });
    assert.equal(diagnostics.length, 0);
}
console.log(
    'Two complete virtual application TypeScript programs pass: ' + root
);
