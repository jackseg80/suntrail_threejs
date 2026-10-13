import fs from 'node:fs';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { root, main } from './assembly.mjs';
const old =
    main +
    '/outputs/progressive-terrain/normal-capture-local-2026-10-13/snapshot.mjs';
const raw = fs.readFileSync(old, 'utf8'),
    anchor = '                budgetMs: 5,\n            });';
assert.equal(raw.split(anchor).length, 2);
const generated = raw.replace(
    anchor,
    '                budgetMs: 5,\n                cacheEntryCount: cache.entries.length,\n                activeCount: active.length,\n                fadingCount: fading.length,\n                completeSnapshotAdmitted: false,\n            });'
);
fs.writeFileSync(root + '/snapshot.mjs', generated, { flag: 'wx' });
fs.writeFileSync(
    root + '/telemetry-provenance.json',
    JSON.stringify(
        {
            source: old,
            sourceSHA256: crypto.createHash('sha256').update(raw).digest('hex'),
            generatedSHA256: crypto
                .createHash('sha256')
                .update(generated)
                .digest('hex'),
            clockReadsAdded: 0,
            extraTraversals: 0,
            extraReadsAfterBudgetFailureOnly: true,
            phoneAccess: false,
        },
        null,
        2
    ) + '\n',
    { flag: 'wx' }
);
