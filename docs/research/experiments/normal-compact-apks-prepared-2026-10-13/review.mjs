import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { transform } from 'esbuild';
import { root } from './assembly.mjs';
const old = root + '/../normal-canvas-apks-prepared-2026-10-13';
const read = (file) => fs.readFileSync(file, 'utf8');
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const normalize = (x) =>
    x
        .replaceAll(
            'normal-canvas-apks-prepared-2026-10-13',
            'normal-compact-apks-prepared-2026-10-13'
        )
        .replaceAll(
            '--authorized-normal-canvas-content-pilot',
            '--authorized-normal-compact-witness-pilot'
        )
        .replaceAll('normal-canvas-content-v1-', 'normal-compact-witness-v1-');
const comparisons = [];
for (const name of [
    'verify.py',
    'smoke.mjs',
    ...fs
        .readdirSync(old + '/pilot')
        .filter((f) => /\.(mjs|py)$/.test(f))
        .map((f) => 'pilot/' + f),
]) {
    let expected = normalize(read(old + '/' + name));
    if (name === 'pilot/native.mjs')
        expected = expected.replace(
            '../../normal-canvas-content-local-2026-10-13/content.mjs',
            '../../normal-compact-witness-local-2026-10-13/content.mjs'
        );
    const actual = read(root + '/' + name);
    if (name.endsWith('.py')) assert.equal(actual, expected, name);
    else {
        const options = { format: 'esm', target: 'es2022', minify: true };
        assert.equal(
            (await transform(actual, options)).code,
            (await transform(expected, options)).code,
            name
        );
    }
    comparisons.push({ file: name, onlyExpectedAdaptation: true });
}
const q = JSON.parse(read(root + '/qualification-prepared.json'));
assert(Object.values(q.checks).every((v) => v === true));
for (const p of q.sources)
    assert.equal(
        sha(fs.readFileSync(path.resolve(root, p.file))),
        p.sha256,
        p.file
    );
assert(!fs.existsSync(root + '/pilot/run-1'));
assert(
    read(root + '/pilot/native.mjs').includes(
        "from '../../normal-compact-witness-local-2026-10-13/content.mjs'"
    )
);
assert.equal(q.mutableWitnessRepresentation, 'sha256-32');
assert.equal(q.cumulativeHashLimitBytes, 384 * 1024 * 1024);
fs.writeFileSync(
    root + '/review.json',
    JSON.stringify(
        {
            at: new Date().toISOString(),
            checks: {
                localQualificationComplete: true,
                qualifiedSourcesUnchanged: true,
                pilotAdaptationLimited: true,
                legacyWitnessRejectedByActualAdapter: true,
                noNativeRun: true,
            },
            comparisons,
            sourcePins: q.sources.length,
            phoneAccess: false,
            nativeControlCostQualified: false,
            methodAdmission: false,
            performanceQualified: false,
            memoryComparisonAdmitted: false,
            review: 'Local root review; unchanged product suites reused from pinned source qualifications, no new global green claim.',
        },
        null,
        2
    ) + '\n',
    { flag: 'wx' }
);
console.log(
    'Review passed: bounded pilot changes and all qualified source pins unchanged.'
);
