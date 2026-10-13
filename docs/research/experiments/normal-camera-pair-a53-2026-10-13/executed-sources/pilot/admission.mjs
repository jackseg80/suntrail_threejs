import assert from 'node:assert/strict';
export const SCOPE = 'camera-checked-compact-pair';
export function validateNativeQualification(native, local) {
    assert(
        local?.checks &&
            Object.keys(local.checks).length &&
            Object.values(local.checks).every((v) => v === true)
    );
    assert.equal(native?.scope, SCOPE);
    assert.equal(native.nativeExecutionReady, true);
    assert.equal(
        native.cameraGateRevision,
        'requested-fields-and-submitted-pose-v1'
    );
    assert.equal(native.witnessRepresentation, 'sha256-32');
    assert.equal(
        native.observerRevision,
        'raw-capture-host-canonicalization-v1'
    );
    assert.equal(native.residenceTransportSchema, 2);
    assert(
        native.checks &&
            Object.keys(native.checks).length &&
            Object.values(native.checks).every((v) => v === true)
    );
    for (const key of [
        'existingAPKsReused',
        'originalAPKQualificationUnchanged',
        'sourcePinsUnchanged',
        'sameCompiledObserverBothVariants',
        'cameraBeforeAndAfterBothWindows',
        'sixRestorationChecksRequired',
    ])
        assert.equal(native.checks[key], true, key);
    for (const variant of ['reference', 'candidate']) {
        const p = native[variant];
        assert.deepEqual(
            p,
            local.artifacts?.[variant],
            'APK binding must match local qualification'
        );
        assert.equal(p?.variant, variant);
        assert.equal(
            p.certificateSha256,
            'b9468e8b024c7e16376e751db787a4bc78924064296efa9633af389cdeb3e914'
        );
        assert.equal(
            p.packSha256,
            'ae8aa8c3da5f7b1cbc34a294d27cb7478ba3e290de8e469ac9e618ba7617912b'
        );
        assert.equal(p.alignment16KB, true);
        assert.equal(p.installed, false);
        assert(Number.isSafeInteger(p.bytes) && p.bytes > 0);
        assert(/^[a-f0-9]{64}$/.test(p.sha256));
    }
    const cameraPin = local.sources?.find(
        (p) => p.file === 'pilot/content-gate.mjs'
    );
    assert(cameraPin, 'Qualified camera gate source required');
    assert.equal(native.cameraGateSourceSHA256, cameraPin.sha256);
    for (const field of [
        'driverQualificationSHA256',
        'originalQualificationSHA256',
    ])
        assert(/^[a-f0-9]{64}$/.test(native[field]));
    return true;
}
