import fs from 'node:fs';
import { root } from './overlay.mjs';
export const folder = 'docs/research/experiments/normal-rg8-chain-2026-10-11';
export const documents = [
    'docs/research/NORMALES_RG8_CHAINE_RENDU_LOCALE_2026-10-11.md',
    'docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md',
];
export function files() {
    const entries = fs.readdirSync(root, { withFileTypes: true });
    return [
        ...entries
            .filter(
                (e) =>
                    e.isFile() &&
                    (/\.(mjs|html|md)$/.test(e.name) ||
                        /^(preservation-before|quality|review|quality-failure-v\d+)\.json$/.test(
                            e.name
                        ) ||
                        e.name === 'prettier.ignore')
            )
            .map((e) => e.name),
        ...entries
            .filter(
                (e) =>
                    e.isDirectory() &&
                    /^(chain|retainers|cleanup)-v\d+$/.test(e.name)
            )
            .flatMap((e) =>
                fs
                    .readdirSync(root + '/' + e.name)
                    .map((name) => e.name + '/' + name)
            ),
    ].sort();
}
