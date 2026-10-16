import fs from 'node:fs';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import * as prettier from 'prettier';
import { transform } from 'esbuild';
import { ESLint } from 'eslint';
import config from '../normal-content-local-2026-10-12/eslint.config.mjs';
const root = new URL('./', import.meta.url);
const hash = (text) => crypto.createHash('sha256').update(text).digest('hex');
const lint = new ESLint({
    overrideConfigFile: true,
    overrideConfig: config,
    ignore: false,
});
const files = [];
for (const file of fs
    .readdirSync(root)
    .filter((f) => f.endsWith('.mjs') && !f.endsWith('-bundle.mjs'))) {
    const oldPath = new URL('sources-before-format/' + file, root);
    const source = new URL(file, root);
    const current = fs.readFileSync(source, 'utf8');
    const original = fs.existsSync(oldPath)
        ? fs.readFileSync(oldPath, 'utf8')
        : current;
    const formatted = await prettier.format(
        current.replace('/* global window */\n', ''),
        { ...(await prettier.resolveConfig('package.json')), parser: 'babel' }
    );
    const options = { loader: 'js', minify: true, target: 'es2022' };
    if (
        (await transform(original, options)).code !==
        (await transform(formatted, options)).code
    )
        throw Error('Semantic format change ' + file);
    if (!fs.existsSync(oldPath))
        fs.writeFileSync(oldPath, original, { flag: 'wx' });
    fs.writeFileSync(source, formatted);
    execFileSync(process.execPath, [
        '--check',
        source.pathname.replace(/^\/(.:\/)/, '$1'),
    ]);
    const result = await lint.lintText(formatted, {
        filePath:
            'outputs/progressive-terrain/normal-readonly-adapter-local-2026-10-16/' +
            file,
    });
    if (result.some((v) => v.errorCount || v.warningCount))
        throw Error(
            JSON.stringify(result.map((v) => ({ file, messages: v.messages })))
        );
    files.push({
        file,
        originalSHA256: hash(original),
        sha256: hash(formatted),
        syntax: true,
        lint: true,
        formatEquivalent: true,
    });
}
const doc =
    'docs/research/NORMALES_ADAPTATEUR_LECTURE_SEULE_LOCAL_2026-10-16.md';
fs.writeFileSync(
    doc,
    await prettier.format(fs.readFileSync(doc, 'utf8'), {
        ...(await prettier.resolveConfig('package.json')),
        parser: 'markdown',
    })
);
fs.writeFileSync(
    new URL('quality.json', root),
    JSON.stringify(
        { files, documentFormatted: true, redundantWindowPragmaRemoved: true },
        null,
        2
    ) + '\n',
    { flag: 'wx' }
);
console.log(
    JSON.stringify({
        files: files.length,
        syntax: true,
        lint: true,
        semanticFormat: true,
    })
);
