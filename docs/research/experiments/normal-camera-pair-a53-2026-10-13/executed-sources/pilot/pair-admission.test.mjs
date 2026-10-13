import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { validateNativeQualification, SCOPE } from './admission.mjs';
import { requireComplete3D } from './content-gate.mjs';
import { complete3D } from './content-fixture.mjs';
import { createNativeIO } from './native.mjs';
const proof = JSON.parse(
    fs.readFileSync(
        'outputs/progressive-terrain/normal-compact-apks-prepared-2026-10-13/qualification-prepared.json'
    )
);
const native = () => ({
    cameraGateSourceSHA256: 'c'.repeat(64),
    scope: SCOPE,
    nativeExecutionReady: true,
    cameraGateRevision: 'requested-fields-and-submitted-pose-v1',
    witnessRepresentation: 'sha256-32',
    observerRevision: 'raw-capture-host-canonicalization-v1',
    residenceTransportSchema: 2,
    driverQualificationSHA256: 'a'.repeat(64),
    originalQualificationSHA256: 'b'.repeat(64),
    reference: structuredClone(proof.reference),
    candidate: structuredClone(proof.candidate),
    checks: {
        existingAPKsReused: true,
        originalAPKQualificationUnchanged: true,
        sourcePinsUnchanged: true,
        sameCompiledObserverBothVariants: true,
        cameraBeforeAndAfterBothWindows: true,
        sixRestorationChecksRequired: true,
    },
});
test('fresh pair binding validates existing signed variants and rejects missing controls', () => {
    const local = {
        checks: { qualified: true },
        artifacts: {
            reference: structuredClone(proof.reference),
            candidate: structuredClone(proof.candidate),
        },
        sources: [{ file: 'pilot/content-gate.mjs', sha256: 'c'.repeat(64) }],
    };
    assert(validateNativeQualification(native(), local));
    for (const mutate of [
        (v) => (v.scope = 'reference-only-3d-compact-content'),
        (v) => delete v.candidate,
        (v) => (v.witnessRepresentation = 'pixels'),
        (v) => (v.reference.sha256 = 'bad'),
        (v) => (v.candidate.installed = true),
        (v) => (v.candidate.certificateSha256 = 'c'.repeat(64)),
        (v) => (v.cameraGateRevision = 'legacy'),
        (v) => delete v.checks.cameraBeforeAndAfterBothWindows,
        (v) => (v.checks.extra = false),
        (v) => (v.residenceTransportSchema = 1),
    ]) {
        const v = native();
        mutate(v);
        assert.throws(() => validateNativeQualification(v, local));
    }
    assert.throws(() =>
        validateNativeQualification(native(), { checks: { qualified: false } })
    );
});
test('actual inert native adapter compares valid bitmap/RG pair, refuses resource and camera differences', async () => {
    const reference = await complete3D(),
        candidate = structuredClone(reference);
    candidate.scene.normal.bitmapTextures = 0;
    candidate.scene.normal.rgTextures = 1;
    assert(requireComplete3D(reference, 'reference').contentMatched);
    assert(requireComplete3D(candidate, 'candidate').contentMatched);
    const io = await createNativeIO({
        guard() {
            throw Error('Unexpected device access');
        },
    });
    io.matchPrepared(reference, candidate);
    for (const mutate of [
        (v) => v.scene.pose.position[0]++,
        (v) => (v.fingerprint.entries[0].elev.sha256 = 'a'.repeat(64)),
        (v) => (v.fingerprint.mutableWitnessRepresentation = 'pixels'),
    ]) {
        const value = structuredClone(candidate);
        mutate(value);
        assert.throws(() => io.matchPrepared(reference, value));
    }
});
