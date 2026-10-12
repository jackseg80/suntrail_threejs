import fs from 'node:fs';
import { format } from 'prettier';
import { root, main } from './assembly.mjs';
const active = [
    'assembly.mjs',
    'build.mjs',
    'typecheck.mjs',
    'vitest.config.mjs',
    'smoke.mjs',
    'format.mjs',
    'qualify.mjs',
    'archive.mjs',
    'commit.mjs',
    'eslint.config.mjs',
];
fs.mkdirSync(root + '/consumed-sources');
for (const file of active) {
    const source = fs.readFileSync(root + '/' + file, 'utf8');
    fs.writeFileSync(root + '/consumed-sources/' + file, source, {
        flag: 'wx',
    });
    // The unused path import is a quality correction only, explicitly recorded.
    const revised =
        file === 'build.mjs'
            ? source.replace("import path from 'node:path';\n", '')
            : source;
    fs.writeFileSync(
        root + '/' + file,
        await format(revised, {
            filepath: file,
            tabWidth: 4,
            singleQuote: true,
            trailingComma: 'es5',
        })
    );
}
for (const file of [
    root + '/HANDOFF.md',
    root + '/PROTOCOL.md',
    main + '/docs/research/NORMALES_RG8_DIAGNOSTIC_PREPARE_2026-10-12.md',
    main + '/docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md',
])
    fs.writeFileSync(
        file,
        await format(fs.readFileSync(file, 'utf8'), {
            filepath: file,
            tabWidth: 4,
            singleQuote: true,
            trailingComma: 'es5',
        })
    );
