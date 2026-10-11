import fs from 'node:fs';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { root, main } from './overlay.mjs';
import { documents } from './archive-files.mjs';
const bilan = main + '/' + documents[1];
let text = fs.readFileSync(bilan, 'utf8');
const lines = text.split('\n').filter((line) => line.startsWith('| 7 —'));
assert.equal(lines.length, 1);
text = text.replace(
    lines[0],
    '| 7 — Formats et durée de vie | Vraie chaîne et rendus validés localement ; rétention après restauration attribuée aux anciens uniformes ; contre-test de nettoyage positif | Raccorder le nettoyage au vrai pool et borner ses générations avant APK ; RG seul non promu, gain mémoire/fluidité natifs non acquis |'
);
fs.writeFileSync(bilan, text);
const files = fs
    .readdirSync(root)
    .filter((f) => /\.(mjs|md|html)$/.test(f))
    .map((f) => root + '/' + f);
const result = spawnSync(
    process.execPath,
    [
        main + '/node_modules/prettier/bin/prettier.cjs',
        '--write',
        '--ignore-path',
        root + '/prettier.ignore',
        ...files,
        ...documents.map((f) => main + '/' + f),
    ],
    { cwd: main, encoding: 'utf8', windowsHide: true, timeout: 30000 }
);
console.log(result.stdout);
if (result.stderr) console.error(result.stderr);
process.exit(result.status ?? 1);
