import fs from 'node:fs';
import { root } from './prepare.mjs';
export const folder = 'docs/research/experiments/normal-rg8-wiring-2026-10-11';
export const documents = [
    'docs/research/NORMALES_RG8_RACCORDEMENT_LOCAL_2026-10-11.md',
    'docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md',
];
const recursive = (prefix) =>
    fs
        .readdirSync(root + '/' + prefix, { withFileTypes: true })
        .flatMap((e) => {
            const file = prefix + '/' + e.name;
            return e.isDirectory() ? recursive(file) : [file];
        });
export const files = () =>
    [
        ...fs
            .readdirSync(root, { withFileTypes: true })
            .filter(
                (e) =>
                    e.isFile() &&
                    (/\.(mjs|ts|html|md)$/.test(e.name) ||
                        /^(preservation-before|source-manifest|tests-v[1-5]|typecheck|quality|review|quality-failure-v\d+)\.json$/.test(
                            e.name
                        ) ||
                        e.name === 'prettier.ignore' ||
                        e.name === 'manager-tests-body.txt')
            )
            .map((e) => e.name),
        ...recursive('candidate'),
        ...recursive('worker-v1'),
    ].sort();
