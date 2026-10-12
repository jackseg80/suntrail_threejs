import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url)),
    rows = [];
for (const scope of ['cache', 'snapshot'])
    for (const count of [65, 105, 160])
        for (let pair = 1; pair <= 5; pair++) {
            const versions = pair % 2 ? ['old', 'compact'] : ['compact', 'old'];
            const group = [];
            for (const version of versions) {
                const row = JSON.parse(
                    execFileSync(
                        process.execPath,
                        [
                            root + '/benchmark-worker.mjs',
                            version,
                            String(count),
                            String(pair),
                            scope,
                        ],
                        { encoding: 'utf8', windowsHide: true, timeout: 30000 }
                    )
                );
                rows.push(row);
                group.push(row);
            }
            assert.equal(group[0].outputSHA256, group[1].outputSHA256);
            assert.equal(group[0].checksum, group[1].checksum);
        }
const median = (values) =>
    values.toSorted((a, b) => a - b)[Math.floor(values.length / 2)];
const summaries = ['cache', 'snapshot'].flatMap((scope) =>
    [65, 105, 160].map((count) => {
        const old = rows.filter(
                (r) =>
                    r.variant === 'old' &&
                    r.count === count &&
                    r.scope === scope
            ),
            compact = rows.filter(
                (r) =>
                    r.variant === 'compact' &&
                    r.count === count &&
                    r.scope === scope
            );
        const summary = { scope, count, pairs: 5 };
        for (const metric of ['firstMs', 'warmP50Ms', 'warmP95Ms'])
            summary[metric] = {
                old: median(old.map((r) => r[metric])),
                compact: median(compact.map((r) => r[metric])),
            };
        return summary;
    })
);
fs.writeFileSync(
    root + '/benchmark.json',
    JSON.stringify(
        {
            rows,
            summaries,
            alternatingPairs: true,
            freshProcessPerVariant: true,
            trueColdAndroidReproduced: false,
            plainImageMetadata: true,
            nativeObserverCostQualified: false,
            productPerformanceQualified: false,
        },
        null,
        2
    ) + '\n',
    { flag: 'wx' }
);
console.log(JSON.stringify(summaries));
