import assert from 'node:assert/strict';
export function validateNativeQualification(native, local) {
    assert(
        local &&
            Object.values(local.checks).length > 0 &&
            Object.values(local.checks).every((v) => v === true),
        'Qualified local driver required'
    );
    assert.equal(
        native?.nativeExecutionReady,
        true,
        'Native APK preparation still required'
    );
    assert.equal(native.scope, 'reference-only-2d-cache-counts');
    assert.equal(native.observerRevision, 'cache-failure-counts-v1');
    assert.equal(native.compiledFailureTelemetryVerified, true);
    assert(
        native.checks &&
            Object.keys(native.checks).length > 0 &&
            Object.values(native.checks).every((v) => v === true)
    );
    for (const key of [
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
    ])
        assert.equal(native.checks[key], true, key);
    const observer = local.sources.find(
        (p) =>
            p.file === '../normal-cache-capture-local-2026-10-13/snapshot.mjs'
    );
    assert(observer, 'Qualified observer source required');
    assert.equal(native.observerSourceSHA256, observer.sha256);
    assert.equal(native.reference?.variant, 'reference');
    assert(!native.candidate, 'Reference-only artifact required');
    assert(/^[a-f0-9]{64}$/.test(native.reference.sha256));
    assert(/^[a-f0-9]{64}$/.test(native.driverQualificationSHA256));
    assert.equal(native.reference.installed, false);
    assert.equal(
        native.reference.certificateSha256,
        'b9468e8b024c7e16376e751db787a4bc78924064296efa9633af389cdeb3e914'
    );
    return true;
}
