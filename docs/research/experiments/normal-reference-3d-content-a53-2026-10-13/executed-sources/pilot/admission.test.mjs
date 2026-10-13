import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { validateNativeQualification } from './admission.mjs';
const required = [
    'signedReferenceAPK',
    'alignment16KiB',
    'nativePayloadsExact',
    'webContentsExact',
    'compiledTelemetryExact',
    'minifiedBoot',
    'bridgesAbsentOutsideTest',
    'sourceOverlaysMatch',
    'packHashExact',
    'workerAndThreeUnchanged',
];
const local = () => ({
    checks: { driver: true },
    sources: [
        {
            file: '../normal-cache-capture-local-2026-10-13/snapshot.mjs',
            sha256: 'a'.repeat(64),
        },
        {
            file: '../normal-compact-witness-local-2026-10-13/content.mjs',
            sha256: 'e'.repeat(64),
        },
    ],
});
const native = () => ({
    nativeExecutionReady: true,
    scope: 'reference-only-3d-compact-content',
    observerRevision: 'cache-failure-counts-v1',
    compiledFailureTelemetryVerified: true,
    compiledCompactContentVerified: true,
    witnessRepresentation: 'sha256-32',
    compactContentSourceSHA256: 'e'.repeat(64),
    checks: Object.fromEntries(required.map((k) => [k, true])),
    observerSourceSHA256: 'a'.repeat(64),
    reference: {
        variant: 'reference',
        file: 'reference.apk',
        sha256: 'b'.repeat(64),
        installed: false,
        certificateSha256:
            'b9468e8b024c7e16376e751db787a4bc78924064296efa9633af389cdeb3e914',
    },
    driverQualificationSHA256: 'c'.repeat(64),
});
test('complete future native contract accepted only for one reference artifact', () =>
    assert(validateNativeQualification(native(), local())));
test('local preparation alone does not authorize or enable native launch', () => {
    for (const value of [undefined, { nativeExecutionReady: false }])
        assert.throws(
            () => validateNativeQualification(value, local()),
            /Native APK/
        );
});
test('old scope, old observer, missing checks, certificate or source mismatch refused', () => {
    for (const change of [
        (q) => (q.scope = 'two-version-pilot'),
        (q) => (q.scope = 'reference-only-2d-cache-counts'),
        (q) => (q.compiledCompactContentVerified = false),
        (q) => (q.witnessRepresentation = 'full-pixels'),
        (q) => (q.compactContentSourceSHA256 = 'f'.repeat(64)),
        (q) => (q.observerRevision = 'old'),
        (q) => (q.compiledFailureTelemetryVerified = false),
        (q) => delete q.checks.minifiedBoot,
        (q) => (q.checks.webContentsExact = false),
        (q) => (q.candidate = {}),
        (q) => (q.reference.variant = 'candidate'),
        (q) => (q.reference.certificateSha256 = 'd'.repeat(64)),
        (q) => (q.observerSourceSHA256 = 'd'.repeat(64)),
        (q) => (q.driverQualificationSHA256 = ''),
        (q) => (q.reference.installed = true),
    ]) {
        const q = native();
        change(q);
        assert.throws(() => validateNativeQualification(q, local()));
    }
});
test('unqualified or unpinned local driver refused', () => {
    for (const change of [
        (q) => (q.checks.driver = false),
        (q) => (q.sources = []),
        (q) => (q.checks = {}),
    ]) {
        const q = local();
        change(q);
        assert.throws(() => validateNativeQualification(native(), q));
    }
});
test('wrong CLI token stops before native qualification, evidence directory and adapter', () => {
    const script = new URL('./run.mjs', import.meta.url),
        evidence = new URL('./run-1', import.meta.url);
    assert(!fs.existsSync(evidence));
    const r = spawnSync(
        process.execPath,
        [
            script.pathname.replace(/^\/([A-Z]:)/, '$1'),
            '--authorized-normal-compact-witness-pilot',
        ],
        { encoding: 'utf8', windowsHide: true }
    );
    assert.notEqual(r.status, 0);
    assert.match(r.stderr, /Separate reference-only/);
    assert(!fs.existsSync(evidence));
});
