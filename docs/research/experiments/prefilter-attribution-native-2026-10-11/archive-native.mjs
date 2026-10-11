import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {hash, assertPrepared} from './prepare.mjs';
const root = path.dirname(fileURLToPath(import.meta.url));
const name = 'native-v1-prefilter-profile';
const dir = root + '/' + name;
const dest = 'D:/Python/suntrail_threejs/docs/research/experiments/prefilter-attribution-native-2026-10-11';
await assertPrepared();
const review = JSON.parse(fs.readFileSync(dir + '/review.json'));
assert.equal(review.decision, 'ABORTED_REFERENCE_PHASE_SUMMARY_COST_KEEP_REFERENCE');
assert(Object.values(review.checks).every(v => v === true));
assert(Object.values(review.restoration).every(v => v === true));
assert(review.settingsDurable);
for (const item of review.evidence) assert.equal(hash(dir + '/' + item.file), item.sha256, item.file);
assert(!fs.existsSync(dest), 'Preserve archive');
fs.mkdirSync(dest, {recursive: true});
const selected = ['review-native.mjs', 'archive-native.mjs', 'commit-native.mjs', name + '/review.json',
    ...review.evidence.map(item => name + '/' + item.file)];
assert(!selected.some(file => file.includes('original-settings-private')));
const manifest = [];
for (const file of selected) {
    assert(!file.includes('..'));
    fs.mkdirSync(path.dirname(dest + '/' + file), {recursive: true});
    fs.copyFileSync(root + '/' + file, dest + '/' + file, fs.constants.COPYFILE_EXCL);
    manifest.push({file, sha256: hash(dest + '/' + file), bytes: fs.statSync(dest + '/' + file).size});
}
fs.writeFileSync(dest + '/manifest.json', JSON.stringify(manifest, null, 2) + '\n', {flag: 'wx'});
const proof = {
    at: new Date().toISOString(), decision: review.decision,
    checks: {...review.checks, allRestorationGuards: true, consumedCampaignEvidenceExact: true,
        privateSettingsNotArchived: true},
    nativeComparisonQualified: false, performanceGainQualified: false,
    productIntegrated: false, archiveManifestSHA256: hash(dest + '/manifest.json')
};
fs.writeFileSync(root + '/qualification-native-final.json', JSON.stringify(proof, null, 2) + '\n', {flag: 'wx'});
console.log(JSON.stringify({files: manifest.length, bytes: manifest.reduce((n, item) => n + item.bytes, 0), ...proof}));
