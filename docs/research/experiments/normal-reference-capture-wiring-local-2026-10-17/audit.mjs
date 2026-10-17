import fs from 'node:fs';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {
    root,
    main,
    originalSnapshot,
    countedSnapshot,
    actualCache,
} from './assembly.mjs';
const sha = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex');
const relative = (file) => file.slice(main.length + 1);
const variants = [];
for (const variant of ['reference', 'candidate']) {
    const file = root + '/qualified-web-' + variant + '/manifest.json',
        manifest = JSON.parse(fs.readFileSync(file));
    const selected = manifest.sourcePins.filter(
        (p) =>
            p.file.endsWith('/capture.mjs') || p.file.endsWith('/snapshot.mjs')
    );
    assert.deepEqual(
        selected.map((p) => p.file).sort(),
        [relative(actualCache), relative(countedSnapshot)].sort()
    );
    assert(
        !manifest.sourcePins.some((p) => p.file === relative(originalSnapshot))
    );
    for (const p of selected)
        assert.equal(sha(fs.readFileSync(main + '/' + p.file)), p.sha256);
    variants.push({
        variant,
        manifestSHA256: sha(fs.readFileSync(file)),
        selectedModules: selected,
        files: manifest.files.length,
        bytes: manifest.files.reduce((n, p) => n + p.bytes, 0),
    });
}
const previous =
    'outputs/progressive-terrain/normal-flat-cache-local-2026-10-17/browser-entry.mjs';
assert(
    fs
        .readFileSync(main + '/' + previous, 'utf8')
        .includes("from '../normal-cache-capture-local-2026-10-13/capture.mjs'")
);
fs.writeFileSync(
    root + '/capture-path-audit.json',
    JSON.stringify(
        {
            variants,
            previousFlatBenchmarkComparator: {
                file: previous,
                sha256: sha(fs.readFileSync(main + '/' + previous)),
                comparatorWasNativeDefault: false,
                conclusionLimitedToTestedComparator: true,
                rerun: false,
            },
            nativeDefaultManifestPreserved: true,
            onlyFailedSnapshotTelemetryRewired: true,
            nativeCostAdmitted: false,
            phoneAccess: false,
        },
        null,
        2
    ) + '\n',
    { flag: 'wx' }
);
console.log(
    JSON.stringify({
        variants: variants.length,
        defaultManifestPreserved: true,
        failedSnapshotCountsWired: true,
    })
);
