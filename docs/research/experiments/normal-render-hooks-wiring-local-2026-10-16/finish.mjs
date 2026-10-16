import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { main, root } from './assembly.mjs';
import { snapshots } from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
const folder =
    'docs/research/experiments/normal-render-hooks-wiring-local-2026-10-16';
const documents = [
    'docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md',
    'docs/research/NORMALES_RACCORDEMENT_GARDE_LOCAL_2026-10-16.md',
];
const read = (file) => JSON.parse(fs.readFileSync(file));
const save = (file, value) =>
    fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n', {
        flag: 'wx',
    });
const sha = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex');
const git = (...args) =>
    execFileSync(
        'git',
        [
            '-C',
            main,
            '-c',
            'core.quotepath=false',
            '-c',
            'gc.auto=0',
            '-c',
            'maintenance.auto=false',
            ...args,
        ],
        { encoding: 'utf8', windowsHide: true, maxBuffer: 1024 * 1024 }
    ).trim();
const before = read(root + '/preservation-before.json');
const own = (file) => documents.includes(file) || file.startsWith(folder + '/');
const strip = (rows) =>
    rows.map((r, i) =>
        i
            ? r
            : {
                  ...r,
                  status: r.status
                      .split('\n')
                      .filter((line) => !own(line.slice(3)))
                      .join('\n'),
                  files: r.files.filter((p) => !own(p.file)),
              }
    );
if (process.argv[2] === 'review') {
    assert.deepEqual(strip(snapshots()), before);
    assert.equal(git('diff', '--cached', '--name-only'), '');
    assert.equal(
        git(
            'diff',
            '--name-only',
            'HEAD',
            '--',
            'src',
            'android',
            'package.json',
            'package-lock.json'
        ),
        ''
    );
    const pins = new Map();
    const pin = (file, expected) => {
        const hash = sha(fs.readFileSync(file));
        if (expected) assert.equal(hash, expected, file);
        pins.set(path.resolve(file), {
            file: path.relative(main, file).replaceAll(path.sep, '/'),
            sha256: hash,
        });
    };
    const priorRoot = path.resolve(
        root,
        '../normal-render-hooks-local-2026-10-16'
    );
    const reuse = read(root + '/source-reuse.json');
    pin(priorRoot + '/review.json', reuse.previousQualificationSHA256);
    pin(priorRoot + '/candidate.mjs', reuse.candidateSHA256);
    pin(priorRoot + '/installed-browser/browser.json');
    pin(priorRoot + '/tests.tap');
    const previous = read(priorRoot + '/review.json');
    assert(Object.values(previous.checks).every((v) => v === true));
    for (const p of previous.sources)
        if (!documents.includes(p.file)) pin(main + '/' + p.file, p.sha256);
    const quality = read(root + '/quality.json');
    for (const p of quality.files) {
        assert(p.syntax && p.lint && p.formatEquivalent);
        pin(root + '/' + p.file, p.sha256);
    }
    for (const variant of ['reference', 'candidate']) {
        const typecheck = read(root + '/typecheck-' + variant + '.json');
        assert.deepEqual(typecheck.diagnostics, []);
        assert.equal(typecheck.virtualFiles, variant === 'reference' ? 4 : 11);
        for (const p of typecheck.changes)
            pin(root + '/overlay-' + variant + '/' + p.file, p.assembledSHA256);
        const tests = read(root + '/tests-' + variant + '-final.json');
        assert(
            tests.success &&
                tests.numTotalTests === 3 &&
                tests.numPassedTests === 3 &&
                tests.numFailedTests === 0
        );
        const build = read(
            root + '/qualified-web-' + variant + '/manifest.json'
        );
        assert.equal(build.files.length, 55);
        assert(
            !build.publicAssetsCopied && !build.packCopied && !build.APKCreated
        );
        for (const p of build.files)
            pin(
                root + '/qualified-web-' + variant + '/dist/' + p.file,
                p.sha256
            );
        for (const p of build.sourcePins) {
            const q = quality.files.find(
                (q) => path.resolve(root, q.file) === path.resolve(main, p.file)
            );
            if (q) assert.equal(q.originalSHA256, p.sha256);
            else pin(main + '/' + p.file, p.sha256);
        }
        const smoke = read(root + '/smoke-settings/smoke-' + variant + '.json');
        assert(Object.values(smoke.outside).every((v) => v === true));
        assert(
            smoke.initial.mode2D &&
                smoke.initial.zoom === 14 &&
                smoke.initial.revision === 'camera-scratch-checks-v1' &&
                smoke.initial.variant === variant &&
                smoke.initial.frozen
        );
        assert.deepEqual(smoke.errors, []);
        assert(
            smoke.hostWindow.end.completed &&
                smoke.hostWindow.end.submissionCount === 12 &&
                smoke.hostWindow.poseValid &&
                smoke.hostWindow.rejected === 0
        );
        assert.equal(smoke.cycles.length, 3);
        for (const c of smoke.cycles)
            assert(
                c.completed &&
                    c.submissions === 12 &&
                    c.faults === 0 &&
                    c.independentPose &&
                    c.corruptionRejected &&
                    c.exactStateRestored &&
                    c.hooksRestored &&
                    c.glError === 0 &&
                    Object.values(c.stop).every((v) => v === true)
            );
        assert(smoke.final2D.mode2D && smoke.final2D.fixedViewAbsent);
        assert(
            smoke.actualMinifiedApplication &&
                smoke.externalNetworkBlocked &&
                !smoke.terrainCoverageQualified &&
                !smoke.nativeQualified &&
                !smoke.performanceQualified &&
                !smoke.APKCreated
        );
    }
    const initialTests = read(root + '/tests-reference.json');
    assert.equal(initialTests.numTotalTests, 0);
    assert(initialTests.testResults.some((t) => t.message.includes('EPERM')));
    assert(
        fs
            .readFileSync(root + '/build.log', 'utf8')
            .includes('virtual:pwa-register')
    );
    for (const file of [
        'smoke-reference-failure.json',
        'smoke-lod14/smoke-reference-failure.json',
    ]) {
        const fail = read(root + '/' + file);
        assert.deepEqual(fail.errors, []);
        assert(fail.error.includes('not enabled'));
    }
    const settings = read(root + '/settings-profile-correction.json');
    assert(
        settings.legacyNativePreparationUsesSeparateKeys &&
            settings.legacyNativeSettingsPreparationReauditRequired &&
            !settings.legacyCampaignsOrEvidenceModified
    );
    pin(main + '/src/modules/state.ts');
    pin(main + '/src/constants/storage.ts');
    pin(main + '/src/modules/ui/components/NavigationBar.ts');
    pin(
        main +
            '/outputs/progressive-terrain/normal-camera-pair-local-2026-10-13/pilot/native.mjs'
    );
    for (const file of documents) pin(main + '/' + file);
    save(root + '/preservation.json', {
        at: new Date().toISOString(),
        fiveWorkspacesExact: true,
        emptyIndexes: true,
        productAndDependenciesUnchanged: true,
        workspaces: before.map((p) => ({
            cwd: p.cwd,
            head: p.head,
            foreignFiles: p.files.length,
        })),
    });
    save(root + '/review.json', {
        at: new Date().toISOString(),
        checks: {
            qualifiedCandidateAndClockReused: true,
            prior29TestsAnd60ContextsReusedWithoutRebenchmark: true,
            fullTypecheckBothVariants: true,
            threeRealModuleTestsEach: true,
            bothFullWebMinifiedBuilds: true,
            actualAppBridgeAndUITransitions: true,
            threeRestorationCyclesEach: true,
            exactOwnersMatricesDemandAndHooks: true,
            nonTestInterfacesAbsent: true,
            settingsObjectAndEffectiveZoom14Verified: true,
            failedFixturesAndBuildAndProfilesKept: true,
            legacySettingsIssueRecordedWithoutRewritingCampaigns: true,
            syntaxLintSemanticFormat: true,
            noPackCopiedOrAPKCreated: true,
            fiveWorkspacesPreserved: true,
            productAndDependenciesUnchanged: true,
        },
        sources: [...pins.values()],
        localBridgeIntegrationQualified: true,
        realApplicationFunctionalSmokeQualified: true,
        terrainCoverageQualified: false,
        legacyNativeSettingsPreparationReauditRequired: true,
        nativeExecutionReady: false,
        APKReady: false,
        nativeControlCostQualified: false,
        memoryComparisonAdmitted: false,
        performanceQualified: false,
        phoneAccess: false,
        push: false,
    });
    console.log(
        JSON.stringify({
            reviewed: true,
            realModuleTestsEach: 3,
            fullWebBuilds: 2,
            restorationCycles: 6,
            nativeExecutionReady: false,
        })
    );
}
if (process.argv[2] === 'archive') {
    assert(
        Object.values(read(root + '/review.json').checks).every(
            (v) => v === true
        )
    );
    const target = main + '/' + folder;
    assert(!fs.existsSync(target));
    fs.mkdirSync(target, { recursive: true });
    const files = [];
    function walk(dir, rel = '') {
        for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
            const name = rel + e.name;
            if (e.isDirectory()) {
                if (
                    [
                        'sources-before-format',
                        'smoke-lod14',
                        'smoke-settings',
                        'qualified-web-reference',
                        'qualified-web-candidate',
                    ].includes(e.name)
                )
                    walk(path.join(dir, e.name), name + '/');
                continue;
            }
            if (rel.startsWith('qualified-web-') && e.name !== 'manifest.json')
                continue;
            if (
                !/\.(mjs|json|md|log)$/.test(name) ||
                /^(preservation-before|preservation-after-commit|commit-receipt)/.test(
                    name
                )
            )
                continue;
            const raw = fs.readFileSync(path.join(dir, e.name));
            const compressed = /\.(json|log)$/.test(name),
                file = name + (compressed ? '.gz' : '');
            const stored = compressed
                ? zlib.gzipSync(raw, { level: 9, mtime: 0 })
                : raw;
            fs.mkdirSync(path.dirname(target + '/' + file), {
                recursive: true,
            });
            fs.writeFileSync(target + '/' + file, stored, { flag: 'wx' });
            assert.equal(
                sha(compressed ? zlib.gunzipSync(stored) : stored),
                sha(raw)
            );
            files.push({
                file,
                bytes: stored.length,
                sha256: sha(stored),
                rawSHA256: sha(raw),
            });
        }
    }
    walk(root);
    save(target + '/manifest.json', {
        files,
        compiledAppsAPKsPacksAndPrivateDataExcluded: true,
    });
    console.log(
        JSON.stringify({
            files: files.length,
            bytes: files.reduce((n, p) => n + p.bytes, 0),
        })
    );
}
if (process.argv[2] === 'commit') {
    const review = read(root + '/review.json');
    assert(Object.values(review.checks).every((v) => v === true));
    assert.deepEqual(strip(snapshots()), before);
    assert.equal(git('rev-parse', 'HEAD'), before[0].head);
    assert.equal(git('diff', '--cached', '--name-only'), '');
    for (const p of review.sources)
        assert.equal(sha(fs.readFileSync(main + '/' + p.file)), p.sha256);
    const manifest = read(main + '/' + folder + '/manifest.json');
    for (const p of manifest.files) {
        const bytes = fs.readFileSync(main + '/' + folder + '/' + p.file);
        assert.equal(sha(bytes), p.sha256);
        assert.equal(
            sha(p.file.endsWith('.gz') ? zlib.gunzipSync(bytes) : bytes),
            p.rawSHA256
        );
    }
    const files = [
        ...documents,
        folder + '/manifest.json',
        ...manifest.files.map((p) => folder + '/' + p.file),
    ].sort();
    git('add', '--', ...files);
    assert.deepEqual(
        git('diff', '--cached', '--name-only').split('\n').sort(),
        files
    );
    git('diff', '--cached', '--check');
    const result = git(
        'commit',
        '-m',
        'test(terrain-lab): wire scratch view guard into real diagnostic assemblies'
    );
    const head = git('rev-parse', 'HEAD'),
        after = snapshots();
    assert.deepEqual(after.slice(1), before.slice(1));
    assert.deepEqual(after[0], { ...before[0], head });
    assert.deepEqual(
        git('diff-tree', '--no-commit-id', '--name-only', '-r', 'HEAD')
            .split('\n')
            .sort(),
        files
    );
    save(root + '/commit-receipt.json', {
        head,
        result,
        files: files.length,
        fiveWorkspacesPreserved: true,
        push: false,
    });
    save(root + '/preservation-after-commit.json', after);
    console.log(
        JSON.stringify({
            head,
            files: files.length,
            fiveWorkspacesPreserved: true,
            push: false,
        })
    );
}
