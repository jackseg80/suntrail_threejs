import fs from 'node:fs';
import { format } from 'prettier';
import { main, root, hash } from './prepare.mjs';
const report = 'docs/research/NORMALES_POOL_SAMPLERS_BORNE_LOCAL_2026-10-11.md';
const files = fs
    .readdirSync(root)
    .filter(
        (f) => f.endsWith('.mjs') || f === 'pool.test.ts' || f === 'HANDOFF.md'
    )
    .map((f) => root + '/' + f);
files.push(
    root + '/candidate/src/modules/materialPool.ts',
    main + '/' + report,
    main + '/docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md'
);
for (const file of files) {
    const source = fs.readFileSync(file, 'utf8');
    fs.writeFileSync(
        file,
        await format(source, {
            filepath: file,
            singleQuote: true,
            semi: true,
            tabWidth: 4,
            trailingComma: 'es5',
        })
    );
}
const manifest = JSON.parse(fs.readFileSync(root + '/source-manifest.json'));
manifest.candidateSHA256 = hash(
    fs.readFileSync(root + '/candidate/src/modules/materialPool.ts')
);
fs.writeFileSync(
    root + '/source-manifest.json',
    JSON.stringify(manifest, null, 2) + '\n'
);
console.log('Current sources formatted; exact consumed attempts preserved.');
