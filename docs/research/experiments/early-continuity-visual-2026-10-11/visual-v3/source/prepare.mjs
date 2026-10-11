import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url));
export const hash = (file) =>
    crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
export function assertInputs() {
    const prior = path.resolve(
        root,
        '../loading-mode-continuity-local-2026-10-10'
    );
    const q = JSON.parse(fs.readFileSync(prior + '/qualification-local.json'));
    assert.equal(
        hash(prior + '/candidate/src/modules/terrain.ts'),
        q.candidateTerrainSHA256
    );
    assert.equal(
        hash(prior + '/candidate/src/modules/terrain.modeContinuity.test.ts'),
        q.candidateTestSHA256
    );
    const baseline = JSON.parse(fs.readFileSync(prior + '/baseline.json'));
    for (const item of baseline.files) {
        assert.equal(
            hash('D:/Python/suntrail_threejs/' + item.file),
            item.sha256,
            'Reference ' + item.file
        );
        if (item.file !== 'src/modules/terrain.ts')
            assert.equal(
                hash(prior + '/candidate/' + item.file),
                item.sha256,
                'Candidate ' + item.file
            );
    }
    for (const item of q.proofFiles)
        assert.equal(hash(prior + '/' + item.file), item.sha256, item.file);
    return {
        checkedInputs: baseline.files.length,
        candidateTerrainSHA256: q.candidateTerrainSHA256,
        priorProductTests: q.fullTestsPassed,
        priorRealWebGLChecks: q.browserChecksPassed,
    };
}
if (
    process.argv[1] &&
    path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
    const proof = {
        at: new Date().toISOString(),
        ...assertInputs(),
        newSourceCopy: false,
        newPackOrAPK: false,
    };
    fs.writeFileSync(
        root + '/inputs.json',
        JSON.stringify(proof, null, 2) + '\n',
        { flag: 'wx' }
    );
    console.log(JSON.stringify(proof));
}
