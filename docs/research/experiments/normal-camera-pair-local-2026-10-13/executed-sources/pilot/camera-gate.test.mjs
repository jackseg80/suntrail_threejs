import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { requireCameraPose, requireComplete3D } from './content-gate.mjs';
import { complete3D } from './content-fixture.mjs';
import { requireComplete3D as original } from '../../normal-reference-3d-content-local-2026-10-13/pilot/content-gate.mjs';
const nativeFile =
    'outputs/progressive-terrain/normal-reference-3d-content-local-2026-10-13/pilot/run-1/reference-prepared.json';
const read = () => JSON.parse(fs.readFileSync(nativeFile));
test('real saved A53 shapes reproduce original failure and pass corrected local review', () => {
    const native = read(),
        bytes = fs.readFileSync(nativeFile);
    assert.throws(() => original(native), /deep-equal/);
    const gate = requireComplete3D(native);
    assert(
        gate.residenceMatched && gate.contentMatched && gate.coverageAdmitted
    );
    assert.equal(gate.methodAdmission, false);
    assert.equal(gate.performanceQualified, false);
    assert.equal(gate.memoryComparisonAdmitted, false);
    assert.deepEqual(fs.readFileSync(nativeFile), bytes);
});
test('fixture uses a real Three camera shape, distinct from requested pose', async () => {
    const v = await complete3D();
    assert.notDeepEqual(v.pose, v.scene.pose);
    assert.equal(v.scene.pose.world.length, 16);
    assert.deepEqual(v.scene.observation.lastSubmitted, v.scene.pose);
    assert(requireComplete3D(v).contentMatched);
});
test('exact numeric equality permits signed zero after JSON, no tolerance', () => {
    const v = read();
    v.scene.pose.world[2] = -0;
    requireCameraPose(v.scene, v.pose);
    v.scene.pose.world[2] = Number.EPSILON;
    assert.throws(() => requireCameraPose(v.scene, v.pose));
});
for (const field of [
    'position',
    'target',
    'quaternion',
    'world',
    'inverse',
    'projection',
]) {
    test('reject altered, missing, wrong-size, nonfinite ' + field, () => {
        for (const owner of ['pose', 'submitted'])
            for (const mutate of [
                (p) => (p[field][0] += 0.00000001),
                (p) => delete p[field],
                (p) => p[field].pop(),
                (p) => (p[field][0] = NaN),
                (p) => (p[field][0] = Infinity),
                (p) => (p[field][0] = '0'),
            ]) {
                const v = read();
                mutate(
                    owner === 'pose'
                        ? v.scene.pose
                        : v.scene.observation.lastSubmitted
                );
                assert.throws(() => requireComplete3D(v));
            }
    });
}
test('requested position/target/origin or missing actual submission cannot pass', () => {
    for (const mutate of [
        (v) => v.pose.position[0]++,
        (v) => v.pose.target[1]++,
        (v) => v.pose.origin.x++,
        (v) => v.scene.origin.z++,
        (v) => (v.scene.pose = v.pose),
        (v) => delete v.scene.observation.lastSubmitted,
        (v) => (v.scene.observation.lastSubmitted = null),
        (v) => (v.pose.position[0] = NaN),
    ]) {
        const v = read();
        mutate(v);
        assert.throws(() => requireComplete3D(v));
    }
});
