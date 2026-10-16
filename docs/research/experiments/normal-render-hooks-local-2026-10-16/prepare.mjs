import fs from 'node:fs';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { snapshots } from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
const root = new URL('./', import.meta.url);
const before = snapshots();
assert.equal(before[0].head, 'f686317f197c2ef8113b3400c8cd10f10430beeb');
assert(before.every((p) => !p.index));
const save = (file, data) =>
    fs.writeFileSync(new URL(file, root), data, { flag: 'wx' });
save('preservation-before.json', JSON.stringify(before, null, 2) + '\n');
const pins = [];
const get = (relative) => {
    const bytes = fs.readFileSync(new URL(relative, root));
    pins.push({
        file: relative,
        sha256: crypto.createHash('sha256').update(bytes).digest('hex'),
    });
    return bytes.toString();
};
let code = get(
    '../normal-measurement-local-2026-10-12/fixed-view-submission.mjs'
);
const start = code.indexOf('    const assertPose = () => {');
const end = code.indexOf('    const wrapper = function', start);
assert(start >= 0 && end > start);
const replacement = `    // Scratch belongs to checks only; exposed requested/lastSubmitted stay fresh.
    const positionScratch = [0, 0, 0], targetScratch = [0, 0, 0], quaternionScratch = [0, 0, 0, 0];
    const equal = (actual, want) => {
        // Preserve Array.some treatment of sparse arrays, including invalid fixtures.
        for (let i = 0; i < actual.length; i++)
            if (i in actual && (!Number.isFinite(actual[i]) || actual[i] !== want[i])) return false;
        return true;
    };
    const assertPose = () => {
        if (!requested) return false;
        const p = camera.position.toArray === vectorToArray ? camera.position.toArray(positionScratch) : camera.position.toArray(),
            t = controls.target.toArray === vectorToArray ? controls.target.toArray(targetScratch) : controls.target.toArray(),
            q = camera.quaternion.toArray === quaternionToArray ? camera.quaternion.toArray(quaternionScratch) : camera.quaternion.toArray(),
            world = camera.matrixWorld.elements,
            inverse = camera.matrixWorldInverse.elements,
            actualProjection = camera.projectionMatrix.elements;
        return equal(p, requested.position) && equal(t, requested.target) && equal(q, requested.quaternion) && equal(world, requested.world) && equal(inverse, requested.inverse) && equal(actualProjection, projection);
    };
`;
code =
    'import { Vector3, Quaternion } from "three";\nconst vectorToArray = Vector3.prototype.toArray, quaternionToArray = Quaternion.prototype.toArray;\n' +
    code.slice(0, start) +
    replacement +
    code.slice(end);
save('candidate.mjs', code);
for (const file of [
    'fixed-view-submission.test.mjs',
    'submission-guard.test.mjs',
]) {
    const test = get('../normal-measurement-local-2026-10-12/' + file);
    save(
        file,
        test.replace("'./fixed-view-submission.mjs'", "'./candidate.mjs'")
    );
}
const windowTest = get('../normal-window-local-2026-10-12/window.test.mjs');
save(
    'window.test.mjs',
    windowTest
        .replace(
            "'./window-runtime.mjs'",
            "'../normal-window-local-2026-10-12/window-runtime.mjs'"
        )
        .replace(
            "'./collector.mjs'",
            "'../normal-window-local-2026-10-12/collector.mjs'"
        )
        .replace(
            "'../normal-measurement-local-2026-10-12/fixed-view-submission.mjs'",
            "'./candidate.mjs'"
        )
);
save('sources.json', JSON.stringify(pins, null, 2) + '\n');
console.log(
    JSON.stringify({
        workspaces: before.length,
        generatedCandidate: true,
        reusedTestFiles: 3,
    })
);
