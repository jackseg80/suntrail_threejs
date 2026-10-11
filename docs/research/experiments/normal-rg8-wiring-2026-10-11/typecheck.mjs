import fs from 'node:fs';
import ts from 'typescript';
import assert from 'node:assert/strict';
import { main, root, candidateEntries } from './prepare.mjs';
const overlay = new Map(
    [...candidateEntries()].map(([f, s]) => [main + '/' + f, s])
);
const config = ts.readConfigFile(main + '/tsconfig.json', ts.sys.readFile);
assert(!config.error);
const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, main),
    host = ts.createCompilerHost(parsed.options);
const norm = (f) => f.replaceAll('\\', '/');
const exists = host.fileExists.bind(host),
    read = host.readFile.bind(host);
host.fileExists = (f) => overlay.has(norm(f)) || exists(f);
host.readFile = (f) => overlay.get(norm(f)) ?? read(f);
host.getSourceFile = (file, languageVersion) => {
    const text = host.readFile(file);
    return text === undefined
        ? undefined
        : ts.createSourceFile(file, text, languageVersion);
};
const program = ts.createProgram(
        [...parsed.fileNames, ...overlay.keys()],
        parsed.options,
        host
    ),
    diagnostics = ts.getPreEmitDiagnostics(program);
const result = {
    at: new Date().toISOString(),
    candidateSources: overlay.size,
    diagnostics: diagnostics.map((d) => ({
        file: d.file?.fileName,
        message: ts.flattenDiagnosticMessageText(d.messageText, '\n'),
        code: d.code,
    })),
};
fs.writeFileSync(
    root + '/typecheck.json',
    JSON.stringify(result, null, 2) + '\n',
    { flag: 'wx' }
);
if (diagnostics.length) {
    console.log(JSON.stringify(result));
    process.exit(1);
}
console.log(
    'Full candidate TypeScript program passes without modifying source files.'
);
