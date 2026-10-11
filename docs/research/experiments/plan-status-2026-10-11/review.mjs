// Local documentary review: no ADB, builds, mutation of candidates or source tests.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {snapshots, main} from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
const root = path.dirname(fileURLToPath(import.meta.url));
const output = 'docs/research/experiments/plan-status-2026-10-11';
const report = 'docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md';
const hash = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const read = file => JSON.parse(fs.readFileSync(file));
const git = (...args) => execFileSync('git', ['-C', main, '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', ...args], {encoding: 'utf8', windowsHide: true}).trim();
const base = '3fedf3c8f6129dedb5d2cee446413138fededd0e';
assert.equal(git('rev-parse', 'HEAD'), base);
git('diff', '--exit-code', '17ecefcb63a95f4e632809bb98451250d58d61a2', 'HEAD', '--', 'src');
git('diff', '--exit-code', 'HEAD', '--', 'src');
const local = main + '/outputs/progressive-terrain/';
const camera = read(local + 'loading-camera-main-integration-2026-10-10/qualification-final.json');
const zoom = read(local + 'loading-zoom-in-continuity-main-integration-2026-10-10/qualification-final.json');
const solar = read(local + 'solar-envelope-prepared-long-a53-2026-10-09/qualification-final.json');
const early = read(local + 'loading-prefilter-attribution-local-2026-10-11/native-v1-prefilter-profile/review.json');
assert(camera.cameraLocallyAdopted && zoom.adoptedLocally);
for (const item of camera.sourceFiles.filter(item => item.file.startsWith('src/'))) assert.equal(hash(main + '/' + item.file), item.sha256, item.file);
for (const qualification of [camera, zoom, solar]) assert(Object.values(qualification.checks).every(v => v === true));
assert(!camera.globalCheckPassed && !zoom.globalCheckPassed);
assert.equal(zoom.fullTests, 2015);
assert.equal(zoom.chromiumSmoke, 6);
assert.equal(camera.existingFormatFailures.length, 7);
assert.equal(zoom.existingFormatFailures.length, 7);
assert.equal(early.decision, 'ABORTED_REFERENCE_PHASE_SUMMARY_COST_KEEP_REFERENCE');
assert(!early.comparisonQualified && !early.candidate.installed);
assert(Object.values(early.restoration).every(v => v === true));
assert(!git('ls-files', 'src/*').split('\n').some(file => /solarTerrainEnvelope/i.test(file)));
const worktree = name => 'C:/Users/jacks/.codex/worktrees/' + name + '/suntrail_threejs/';
const sources = [
    main + '/docs/plans/SUNTRAIL_MEMORY_OPTIMIZATION_EXPERIMENT_PLAN_2026-10-01.md',
    main + '/docs/research/CESIUM_INSPIRED_MEMORY_AUDIT_2026-10-01.md',
    worktree('progressive-terrain') + 'docs/research/A53_FULL_PACK_NAVIGATION_RESULTS_2026-10-02.md',
    worktree('progressive-terrain') + 'docs/research/A53_PARENT_READS_RESULTS_2026-10-02.md',
    worktree('progressive-terrain') + 'docs/research/LIGHT_PREVIEW_CONTENTION_RESULTS_2026-10-03.md',
    worktree('progressive-terrain') + 'docs/research/SHARED_ELEVATION_UPLOAD_RESULTS_2026-10-03.md',
    worktree('progressive-terrain') + 'docs/research/CPU_UPLOAD_A53_SOAK_RESULTS_2026-10-03.md',
    worktree('elevation-upload-minimal') + 'docs/research/CPU_UPLOAD_MINIMAL_PREFETCH_A53_RESULTS_2026-10-04.md',
    worktree('prepared-sampler') + 'docs/research/PREPARED_TERRAIN_SAMPLER_APP_RESULTS_2026-10-05.md',
    local + 'solar-envelope-integration-2026-10-08/BILAN_DECISION_ET_INTEGRATION.md',
    local + 'solar-envelope-prepared-long-a53-2026-10-09/BILAN_ET_REPRISE.md',
    local + 'solar-envelope-prepared-long-a53-2026-10-09/qualification-final.json',
    local + 'loading-camera-main-integration-2026-10-10/BILAN_COMMIT_ET_REPRISE.md',
    local + 'loading-camera-main-integration-2026-10-10/qualification-final.json',
    local + 'loading-zoom-in-continuity-main-integration-2026-10-10/qualification-final.json',
    main + '/docs/research/ZOOM_IN_2D_CONTINUITY_LOCAL_2026-10-10.md',
    main + '/docs/research/CONTINUITE_2D_3D_A53_RESULTATS_2026-10-10.md',
    main + '/docs/research/LOADING_3D_CURRENT_ATTRIBUTION_A53_2026-10-10.md',
    main + '/docs/research/CONTINUITE_2D_3D_PREFILTRE_DETAILLE_A53_2026-10-11.md',
    local + 'loading-prefilter-attribution-local-2026-10-11/native-v1-prefilter-profile/review.json'
];
const evidence = sources.map(file => ({file, bytes: fs.statSync(file).size, sha256: hash(file)}));
const owned = [report, output + '/review.json', output + '/review.mjs'].sort();
const baseline = read(root + '/preservation-before.json');
const normalized = snapshots().map(row => row.cwd === main ? {...row,
    index: row.index.split('\n').filter(file => file && !owned.includes(file)).join('\n'),
    status: row.status.split('\n').filter(line => !owned.some(file => line.endsWith(' ' + file))).join('\n'),
    files: row.files.filter(item => !owned.includes(item.file))} : row);
assert.deepEqual(normalized, baseline);
const steps = [
    {id: '1', status: 'PARTIAL_ATTRIBUTION_NO_GLOBAL_MEMORY_PROOF'},
    {id: '1bis', status: '2D_ZOOM_ADOPTED_3D_CONTINUITY_UNQUALIFIED'},
    {id: '2', status: 'F_E_STUDIED_NOT_PROMOTED'},
    {id: '3', status: 'K_STUDIED_MINIMAL_NATIVE_GAIN_VARIABLE_NOT_PROMOTED'},
    {id: '4', status: 'RESIDENT_SOURCE_SHARING_NOT_QUALIFIED_IN_REVIEWED_EVIDENCE'},
    {id: '5', status: 'L_LOCAL_M_SOLAR_NATIVE_OPT_IN_NOT_MAIN'},
    {id: '6', status: 'CONDITIONAL_GPU_POOL_NO_QUALIFIED_PROTOTYPE_FOUND'},
    {id: '7', status: 'ENCODING_PRESENT_PHYSICAL_FORMAT_AND_LIFETIMES_OPEN'},
    {id: '8', status: 'CONDITIONAL_GPU_UPLOAD_DUPLICATION_NOT_QUALIFIED'}
];
assert.equal(steps.length, 9);
assert.equal(new Set(steps.map(step => step.id)).size, 9);
assert.equal(git('diff', '--cached', '--name-only'), '');
const review = {at: new Date().toISOString(), baseHEAD: base, engine: 'Three.js',
    locallyAdopted: ['camera-convergence', 'loaded-2d-zoom-continuity'],
    solarScope: 'Synchronous point probe only; M opt-in outside main, no global adoption',
    globalPlanCompleted: false, globalPerformanceQualified: false, steps,
    checks: {sourceTreeUnchangedSinceAcceptedZoomCommit: true, cameraSourceHashesExact: true,
        qualificationsStillConsistent: true, previousEarlySeriesClosed: true,
        fiveWorkspacesPreserved: true, unrelatedPlanAndRoadmapPreserved: true,
        indexEmptyBeforeOwnedCommit: true, noDeviceAccess: true, noAPKOrPackCreated: true},
    evidence, reportSHA256: hash(main + '/' + report), reviewScriptSHA256: hash(fileURLToPath(import.meta.url)),
    next: {action: 'Local real-mesh visual proof for partially loaded 2D to 3D transition',
        executed: false, comparison: 'Same initial scene and projected region; actual retained-image coverage versus missing-image region; same final physical outputs and requests',
        nativeCampaignPrepared: false, nativeCampaignAuthorized: false},
    limits: ['Historical reports are re-read and hash-pinned; historical native measurements are not rerun.',
        'Missing dedicated qualification means not found in the reviewed evidence, not proof that no related code exists.',
        'Local integration is not device delivery or publication. Seven inherited formatting failures remain.',
        'A documentary matrix is not a performance experiment. The next local visual protocol is specified but not executed.']};
assert(!fs.existsSync(main + '/' + output), 'Preserve review archive');
fs.mkdirSync(main + '/' + output, {recursive: true});
fs.copyFileSync(fileURLToPath(import.meta.url), main + '/' + output + '/review.mjs', fs.constants.COPYFILE_EXCL);
fs.writeFileSync(main + '/' + output + '/review.json', JSON.stringify(review, null, 2) + '\n', {flag: 'wx'});
git('add', '-f', '--', ...owned);
assert.deepEqual(git('diff', '--cached', '--name-only').split('\n').sort(), owned);
git('diff', '--cached', '--check');
const result = git('commit', '-m', 'docs(terrain): reconcile memory rendering plan with qualified outcomes');
const head = git('rev-parse', 'HEAD');
const after = snapshots();
assert.deepEqual(after, baseline.map(row => row.cwd === main ? {...row, head} : row));
fs.writeFileSync(root + '/preservation-after-commit.json', JSON.stringify(after, null, 2) + '\n', {flag: 'wx'});
fs.writeFileSync(root + '/commit-receipt.json', JSON.stringify({at: new Date().toISOString(), head, result, owned, fiveWorkspacesPreserved: true, push: false}, null, 2) + '\n', {flag: 'wx'});
console.log(JSON.stringify({head, sourceReferences: evidence.length, steps: steps.length, fiveWorkspacesPreserved: true, deviceAccess: false, sourceChanged: false, push: false}));
