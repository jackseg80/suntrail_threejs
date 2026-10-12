import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url)),
    source = root + '/native-v2',
    dir = root + '/native-v3';
assert(JSON.parse(fs.readFileSync(source + '/restoration.json')).completed);
assert(
    !JSON.parse(fs.readFileSync(source + '/native-admission.json')).completed
);
assert(!fs.existsSync(dir));
fs.mkdirSync(dir);
for (const name of [
    'device.mjs',
    'preflight.mjs',
    'backup-data.mjs',
    'restore.mjs',
    'native-pilot.mjs',
]) {
    let code = fs.readFileSync(source + '/' + name, 'utf8');
    if (name === 'native-pilot.mjs') {
        code = code.replace(
            "from '../fixed-view.mjs'",
            "from '../fixed-view-submission.mjs'"
        );
        const anchor = 'poseExact: window.__normalFixedView.assertPose(),';
        assert(code.includes(anchor));
        code = code.replace(
            anchor,
            'currentPoseExact: window.__normalFixedView.assertPose(),\n        renderObservation: window.__normalFixedView.observation,'
        );
        const guard =
            'assert(last.admitted && before.poseExact && after.poseExact);';
        assert(code.includes(guard));
        code = code.replace(
            guard,
            `assert(last.admitted && before.renderObservation.submissions > 0 && before.renderObservation.rejected === 0 && after.renderObservation.rejected === 0);
        assert(after.renderObservation.submissions > afterPreparation.renderObservation.submissions, 'No actual scene submission during 30s');
        assert.deepEqual(before.renderObservation.lastSubmitted, after.renderObservation.lastSubmitted);`
        );
        code = code.replace(
            "record('native-' + variant + '-after', { after, coverage: last });",
            "record('native-' + variant + '-after', { after, coverage: last, errors });"
        );
    }
    fs.writeFileSync(dir + '/' + name, code, { flag: 'wx' });
}
console.log(
    'Native-v3 prepared: actual scene callback and view inverse protected; current between-frame pose retained as diagnostic.'
);
