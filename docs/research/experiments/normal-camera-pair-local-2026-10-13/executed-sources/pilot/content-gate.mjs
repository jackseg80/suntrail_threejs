import assert from 'node:assert/strict';
import { requireCompleteResidence } from './residence.mjs';
import { admitResidencePair } from '../../normal-residency-local-2026-10-12/residency.mjs';
import { admitContentPair } from '../../normal-compact-witness-local-2026-10-13/content.mjs';
import { requireNormalFormat } from './settle.mjs';
const finite = (n) => Number.isFinite(n) && n >= 0;
const bounded = (n, limit) => Number.isSafeInteger(n) && n >= 0 && n <= limit;
export function requireCameraPose(scene, requested) {
    const fields = {
        position: 3,
        target: 3,
        quaternion: 4,
        world: 16,
        inverse: 16,
        projection: 16,
    };
    const vector = (v, length) =>
        Array.isArray(v) && v.length === length && v.every(Number.isFinite);
    assert.deepEqual(Object.keys(requested).sort(), [
        'origin',
        'position',
        'target',
    ]);
    for (const key of ['position', 'target'])
        assert(vector(requested[key], 3), 'Invalid requested ' + key);
    for (const pose of [scene.pose, scene.observation.lastSubmitted]) {
        assert(
            pose && typeof pose === 'object',
            'Missing observed/submitted camera pose'
        );
        assert.deepEqual(Object.keys(pose).sort(), Object.keys(fields).sort());
        for (const [key, length] of Object.entries(fields))
            assert(vector(pose[key], length), 'Invalid camera ' + key);
    }
    // Equal numeric components allow the signed-zero normalization of JSON,
    // without rounding, tolerance or dropping any observed matrix.
    for (const key of ['position', 'target'])
        assert(
            scene.pose[key].every((n, i) => n === requested[key][i]),
            'Requested camera ' + key + ' mismatch'
        );
    for (const key of Object.keys(fields))
        assert(
            scene.pose[key].every(
                (n, i) => n === scene.observation.lastSubmitted[key][i]
            ),
            'Submitted camera ' + key + ' mismatch'
        );
    assert.deepEqual(scene.origin, requested.origin);
}
export function requireComplete3D(value, variant = 'reference') {
    requireCompleteResidence(value.settle, false);
    const r = admitResidencePair(value.settle.samples, value.samples);
    assert(r.residenceMatched, JSON.stringify(r));
    assert(value.samples.every((s) => s.profile.mode2D === false));
    const c = value.coverage;
    assert(
        c.admitted && c.actualDrawingBuffer && c.performanceWindow === false
    );
    assert(
        c.method === 'full-viewport-displaced-terrain-mask' &&
            finite(c.ratio) &&
            c.ratio >= 0.95 &&
            c.ratio <= 1 &&
            finite(c.elapsedMs) &&
            c.elapsedMs <= 1500
    );
    assert(
        Number.isSafeInteger(c.width) &&
            c.width > 0 &&
            Number.isSafeInteger(c.height) &&
            c.height > 0 &&
            c.totalPixels === c.width * c.height
    );
    assert(
        bounded(c.validPixels, c.totalPixels) &&
            bounded(c.invalidPixels, c.totalPixels) &&
            bounded(c.uncoveredPixels, c.totalPixels)
    );
    assert.equal(
        c.validPixels + c.invalidPixels + c.uncoveredPixels,
        c.totalPixels
    );
    assert.equal(c.ratio, c.validPixels / c.totalPixels);
    const f = value.fingerprint,
        gate = admitContentPair(f, f, value.samples, value.samples);
    assert(gate.contentMatched, JSON.stringify(gate));
    assert.equal(f.nativeQualified, false);
    assert(
        bounded(f.hashedBytes, 384 * 1024 * 1024) &&
            bounded(f.hashedResources, 640)
    );
    assert(
        bounded(f.mutableWitnessBytes, 4 * 1024 * 1024) &&
            bounded(f.mutableCanvasRechecks, 480)
    );
    assert.equal(f.mutableWitnessBytes, f.mutableCanvasRechecks * 32);
    assert.equal(
        f.mutableCanvasRechecks,
        f.rasterOwners.filter((r) =>
            ['html-canvas', 'offscreen-canvas'].includes(r.kind)
        ).length
    );
    assert(
        bounded(f.mutableVerificationBytes, 384 * 1024 * 1024) &&
            f.hashedBytes >= 2 * f.mutableVerificationBytes
    );
    assert(
        finite(f.mutableVerificationMs) &&
            finite(f.mutableSyncHashMs) &&
            f.mutableSyncHashMs <= f.mutableVerificationMs + 1e-6 &&
            f.mutableVerificationMs <= f.elapsedMs
    );
    requireNormalFormat(value.scene.normal, variant);
    assert.equal(value.scene.profile.mode2D, false);
    assert.equal(value.scene.observation.rejected, 0);
    assert(
        value.scene.observation.submissions > 0 &&
            value.scene.observation.sceneHookObserved
    );
    requireCameraPose(value.scene, value.pose);
    return {
        residenceMatched: r.residenceMatched,
        contentMatched: gate.contentMatched,
        coverageAdmitted: true,
        methodAdmission: false,
        memoryComparisonAdmitted: false,
        performanceQualified: false,
    };
}
