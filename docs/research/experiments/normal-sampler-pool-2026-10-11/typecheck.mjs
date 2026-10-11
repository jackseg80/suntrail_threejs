import fs from 'node:fs';
import ts from 'typescript';
import assert from 'node:assert/strict';
import { main, root, candidateEntries } from './prepare.mjs';
import { candidateEntries as rgEntries } from '../normal-rg8-wiring-local-2026-10-11/prepare.mjs';
const overlay = new Map(
    [...rgEntries(), ...candidateEntries()].map(([f, s]) => [main + '/' + f, s])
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
    [...parsed.fileNames, ...overlay.keys(), root + '/pool.test.ts'],
    parsed.options,
    host
);
const diagnostics = ts.getPreEmitDiagnostics(program).map((d) => ({
    file: d.file?.fileName,
    code: d.code,
    message: ts.flattenDiagnosticMessageText(d.messageText, '\n'),
}));
const attempt = process.argv[2];
assert(/^typecheck-v[1-9]\d*$/.test(attempt ?? ''));
fs.writeFileSync(
    root + '/' + attempt + '.json',
    JSON.stringify(
        { at: new Date().toISOString(), sources: overlay.size, diagnostics },
        null,
        2
    ) + '\n',
    { flag: 'wx' }
);
console.log(JSON.stringify({ sources: overlay.size, diagnostics }));
if (diagnostics.length) process.exit(1);
