// Offline validation of the consumed campaign. No device access or retry.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {hash, assertPrepared} from './prepare.mjs';
const root = path.dirname(fileURLToPath(import.meta.url));
const name = 'native-v1-prefilter-profile';
const dir = root + '/' + name;
const read = file => JSON.parse(fs.readFileSync(dir + '/' + file + '.json'));
assert(!fs.existsSync(dir + '/review.json'), 'Preserve consumed review');
const q = await assertPrepared();
const pre = read('preflight');
const execution = read('execution');
const cleanup = read('cleanup');
const durable = read('settings-durability');
assert.equal(pre.authorization, '--authorized-prefilter-profile-comparison');
assert.equal(execution.completed, false);
assert.equal(execution.captured, true);
assert.equal(execution.failures.length, 1);
assert.equal(execution.failures[0].phase, 'comparison');
assert(execution.failures[0].error.includes('Gate cost exceeded'));
assert(Object.values(cleanup.checks).every(v => v === true));
assert.deepEqual(pre.workspacesBefore, cleanup.workspacesAfter);
assert.deepEqual(pre.workspacesBefore, JSON.parse(fs.readFileSync(root + '/preservation-after-commit.json')));
for (const [id, before] of Object.entries(pre.before)) {
    for (const key of ['sha256', 'uid', 'firstInstallTime']) {
        assert.equal(cleanup.after[id][key], before[key]);
    }
}
assert(durable.survivesRestart && durable.cycles.length === 2);
assert(durable.cycles[1].exactOnOpen);
assert(durable.cycles.every(c => c.exactWrite && c.exactBeforeStop));
for (const [label, artifact] of [['pass-1-reference', q.reference], ['original', pre.original]]) {
    const install = read('install-' + label);
    assert(install.result.includes('Success'));
    assert.equal(install.after.sha256, artifact.sha256);
    assert.equal(install.after.uid, pre.before['com.suntrail.threejs.diagnostic'].uid);
    assert.equal(install.after.firstInstallTime, pre.before['com.suntrail.threejs.diagnostic'].firstInstallTime);
}
assert(!fs.existsSync(dir + '/pass-2-candidate'));
assert(!fs.existsSync(dir + '/install-pass-2-candidate.json'));
const gate = read('pass-1-reference/gate');
assert.equal(gate.status, 'guard-failed');
assert.equal(gate.error, 'Gate cost exceeded');
assert.equal(gate.diagnosticSchema, 1);
assert.equal(gate.checks, 9);
assert.equal(gate.maxCheckCostMs, 9);
assert.equal(gate.phaseSummaryReads, 1);
assert.equal(gate.layoutChecks, 0);
assert.equal(gate.coarseRejections, 0);
assert.equal(gate.before, null);
assert.equal(gate.command, null);
assert.equal(gate.detailedCadenceMs, 100);
const slow = gate.slowestCheck;
assert.equal(slow.check, gate.checks);
assert.equal(slow.costMs, gate.maxCheckCostMs);
assert.equal(slow.lastStage, 'phase-validation');
assert.equal(slow.reason, 'preparation-not-ready');
assert.deepEqual(slow.counts, {tiles: 45, opaque: 1, loading: 6});
const stages = Object.entries(slow.stages);
const longest = stages.reduce((a, b) => b[1] > a[1] ? b : a);
assert.equal(longest[0], 'phase-summary');
assert.equal(longest[1], 6.5);
assert.equal(gate.stageCosts['phase-summary'].count, 1);
assert.equal(gate.stageCosts['phase-summary'].maxMs, longest[1]);
assert(stages.every(([key, cost]) => key in gate.stageCosts && Number.isFinite(cost) && cost >= 0));
assert(stages.length <= 12);
assert(Math.abs(stages.reduce((n, [, cost]) => n + cost, 0) + slow.unattributedMs - slow.costMs) < 0.00001);
assert.equal(Object.values(gate.waitReasons).reduce((n, count) => n + count, 0), gate.checks);
assert(Object.values(read('pass-1-reference/page-cleanup')).every(v => v === true));
assert.deepEqual(fs.readdirSync(dir + '/pass-1-reference').sort(), ['gate.json', 'page-cleanup.json']);
const evidence = [];
function scan(folder, prefix = '') {
    for (const entry of fs.readdirSync(folder, {withFileTypes: true})) {
        const relative = prefix + entry.name;
        const absolute = folder + '/' + entry.name;
        if (entry.isDirectory()) scan(absolute, relative + '/');
        else if (entry.name !== 'original-settings-private.json') {
            evidence.push({file: relative, bytes: fs.statSync(absolute).size, sha256: hash(absolute)});
        }
    }
}
scan(dir);
const review = {
    at: new Date().toISOString(), campaign: name, sourceHEAD: pre.workspacesBefore[0].head,
    decision: 'ABORTED_REFERENCE_PHASE_SUMMARY_COST_KEEP_REFERENCE',
    comparisonQualified: false, performanceGainQualified: false, globalQualification: false,
    reference: {passCompleted: false, transitionAttempted: false, gate,
        longestStageOfSlowestCheck: {stage: longest[0], wallMs: longest[1]}, captureOrMemory: false},
    candidate: {installed: false, passAttempted: false},
    restoration: cleanup.checks, settingsDurable: true, evidence,
    checks: {preparedDependenciesUnchanged: true, singleComparisonFailureOnly: true,
        stoppedBeforeTransitionAndCandidateInstallation: true, detailedStageCostsReconciled: true,
        referenceAPKAndIncomingAPKVerified: true, rawSettingsSurviveRestart: true,
        threePackagesAndFiveWorkspacesPreserved: true, ownedInstrumentationRemoved: true,
        noPrivateSettingsInEvidence: true},
    limits: [
        'Reference admission exceeded the unchanged 5 ms budget. No 30-second rendering passage or paired comparison occurred.',
        'One selected phase-summary read had 6.5 ms wall duration, inside a 9 ms check. CPU execution, preemption, scheduling and instrumentation overhead are not separated.',
        'Phase-validation is the last completed stage, not the longest stage. Preparation was not ready at this observation.',
        'Candidate was not installed. No rendering, FPS, pixel coverage, PSS peak, energy or engine gain is established.',
        'No retry, cache purge, prewarming, budget relaxation, or product integration. Previous closed campaigns remain preserved.'
    ],
    nextDecision: 'Close repeated strict early-admission series. Keep existing engine/reference; define any further product evaluation around a user-visible scenario and unobtrusive end-to-end evidence before requesting another device campaign.'
};
assert(Object.values(review.checks).every(v => v === true));
fs.writeFileSync(dir + '/review.json', JSON.stringify(review, null, 2) + '\n', {flag: 'wx'});
console.log(JSON.stringify({decision: review.decision, maxGateMs: gate.maxCheckCostMs, longestStage: review.reference.longestStageOfSlowestCheck, restoration: review.restoration, settingsDurable: true}));
