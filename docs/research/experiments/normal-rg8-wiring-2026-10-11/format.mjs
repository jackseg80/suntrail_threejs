import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { root, main } from './prepare.mjs';
import { documents } from './archive-files.mjs';
// Format reviewable harness/docs only; candidate hashes and consumed evidence stay intact.
const files = fs
    .readdirSync(root)
    .filter((f) => /\.(mjs|ts|html|md)$/.test(f))
    .map((f) => root + '/' + f);
const receipt = spawnSync(
    process.execPath,
    [
        main + '/node_modules/prettier/bin/prettier.cjs',
        '--write',
        '--ignore-path',
        root + '/prettier.ignore',
        ...files,
        ...documents.map((f) => main + '/' + f),
    ],
    { cwd: main, encoding: 'utf8', windowsHide: true }
);
console.log(receipt.stdout);
if (receipt.stderr) console.error(receipt.stderr);
process.exit(receipt.status ?? 1);
