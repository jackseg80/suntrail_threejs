import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { snapshots } from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
const main = 'D:/Python/suntrail_threejs',
    root =
        main + '/outputs/progressive-terrain/normal-settings-local-2026-10-16';
const folder = 'docs/research/experiments/normal-settings-local-2026-10-16';
const documents = [
    'docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md',
    'docs/research/NORMALES_PREPARATION_REGLAGES_LOCALE_2026-10-16.md',
];
const read = (file) => JSON.parse(fs.readFileSync(file));
const save = (file, data) =>
    fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n', {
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
    const contract = read(root + '/profile-contract.json');
    for (const p of contract.sourcePins) pin(main + '/' + p.file, p.sha256);
    assert(
        contract.storageKey === 'suntrail_settings' &&
            contract.settingsVersion === '5.10.0' &&
            contract.preset === 'balanced'
    );
    const priorRoot = path.resolve(
        root,
        '../normal-render-hooks-wiring-local-2026-10-16'
    );
    const prior = read(priorRoot + '/review.json');
    assert(Object.values(prior.checks).every((v) => v === true));
    pin(priorRoot + '/review.json');
    for (const p of prior.sources)
        if (!documents.includes(p.file)) pin(main + '/' + p.file, p.sha256);
    const quality = read(root + '/quality.json');
    for (const p of quality.files) {
        assert(p.syntax && p.lint && p.formatEquivalent);
        pin(root + '/' + p.file, p.sha256);
    }
    const tap = fs.readFileSync(root + '/tests-node.tap', 'utf8');
    assert(
        tap.includes('# tests 16') &&
            tap.includes('# pass 16') &&
            tap.includes('# fail 0') &&
            !tap.includes('not ok ')
    );
    const integration = read(root + '/tests-integration-final.json');
    assert(
        integration.success &&
            integration.numTotalTests === 2 &&
            integration.numPassedTests === 2 &&
            integration.numFailedTests === 0
    );
    const first = read(root + '/tests-integration.json');
    assert(
        first.numTotalTests === 0 &&
            first.testResults.some((t) => t.message.includes('scheme file'))
    );
    const reused = read(root + '/reused-builds.json');
    assert.equal(reused.builds.length, 2);
    assert(!reused.rebuild && !reused.APKCreated);
    for (const build of reused.builds) {
        pin(build.directory + '/manifest.json', build.manifestSHA256);
        const manifest = read(build.directory + '/manifest.json');
        for (const p of manifest.files)
            pin(build.directory + '/dist/' + p.file, p.sha256);
        for (const p of manifest.sourcePins) pin(main + '/' + p.file, p.sha256);
    }
    const browser = read(root + '/browser.json');
    assert.equal(browser.cases, 6);
    assert.equal(browser.results.length, 6);
    assert.deepEqual(browser.errors, []);
    assert(
        browser.existingBuildsReused &&
            !browser.nativeExecutionReady &&
            !browser.nativeFilesRestored &&
            !browser.performanceQualified &&
            !browser.memoryComparisonAdmitted
    );
    const names = [];
    for (const r of browser.results) {
        const name = 'case-' + r.variant + '-' + r.incomingFixture;
        assert.deepEqual(read(root + '/' + name + '.json'), r);
        names.push(name);
        assert(
            r.admission.profileMatched &&
                r.admission.fieldsChecked === 30 &&
                Object.keys(r.admission.actual).length === 30
        );
        assert.equal(
            r.admission.actual.SHOW_BUILDINGS,
            contract.balanced.SHOW_BUILDINGS
        );
        assert.equal(
            r.admission.actual.SHOW_WEATHER,
            contract.balanced.SHOW_WEATHER
        );
        assert(
            r.restoration.restored &&
                r.restoration.exactDOMString &&
                r.restoration.verifiedAfterNeutralReload &&
                r.restoration.protectedOtherKeysExact &&
                r.restoration.applicationDocumentUnloaded &&
                !r.restoration.nativeFilesRestored
        );
        assert.deepEqual(r.pageErrors, []);
        assert(
            r.existingMinifiedApp &&
                r.profileInitializedBeforeApplication &&
                !r.persistentInitScript &&
                !r.rebuild &&
                !r.APKCreated &&
                !r.phoneAccess
        );
        assert.equal(r.rejectionObserved, r.incomingFixture === 'invalid');
    }
    assert.equal(new Set(names).size, 6);
    pin(root + '/CONTRACT.md');
    for (const file of fs
        .readdirSync(root)
        .filter(
            (file) =>
                /\.(json|tap|log)$/.test(file) &&
                !file.startsWith('preservation-')
        ))
        pin(root + '/' + file);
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
            settingsVersionAndBalancedExtractedFromAST: true,
            node16: true,
            realLoaderAndPreset2: true,
            conflictsAndWriteFailuresHandled: true,
            rollbackDoesNotOverwriteUnknownValue: true,
            oneKeyOnlyNoProWriteOrClear: true,
            all30EffectiveFieldsRequired: true,
            sixExistingMinifiedAppContexts: true,
            originalsAbsentInvalidUnicodeRestored: true,
            twoDeliberateProfileRejectionsRestored: true,
            applicationUnloadedBeforeRestore: true,
            noPersistentInitScript: true,
            neutralReloadAndProtectedMarkersVerified: true,
            previousBuildsAndProductSourcesUnchanged: true,
            syntaxLintSemanticFormat: true,
            initialHarnessErrorsKept: true,
            fiveWorkspacesPreserved: true,
            noBuildAPKDeviceOrCampaign: true,
        },
        sources: [...pins.values()],
        localSettingsPreparationQualified: true,
        DOMStringRestorationQualified: true,
        nativeFilesRestored: false,
        nativeDriverWired: false,
        nativeExecutionReady: false,
        APKReady: false,
        performanceQualified: false,
        memoryComparisonAdmitted: false,
        phoneAccess: false,
        push: false,
    });
    console.log(
        JSON.stringify({
            reviewed: true,
            nodeTests: 16,
            realModuleTests: 2,
            browserContexts: 6,
            effectiveFields: 30,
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
                if (e.name === 'sources-before-format')
                    walk(path.join(dir, e.name), name + '/');
                continue;
            }
            if (
                !/\.(mjs|json|md|log|tap)$/.test(name) ||
                /^(preservation-before|preservation-after-commit|commit-receipt)/.test(
                    name
                )
            )
                continue;
            const raw = fs.readFileSync(path.join(dir, e.name));
            const compressed = /\.(json|log|tap)$/.test(name),
                file = name + (compressed ? '.gz' : ''),
                bytes = compressed
                    ? zlib.gzipSync(raw, { level: 9, mtime: 0 })
                    : raw;
            fs.mkdirSync(path.dirname(target + '/' + file), {
                recursive: true,
            });
            fs.writeFileSync(target + '/' + file, bytes, { flag: 'wx' });
            assert.equal(
                sha(compressed ? zlib.gunzipSync(bytes) : bytes),
                sha(raw)
            );
            files.push({
                file,
                bytes: bytes.length,
                sha256: sha(bytes),
                rawSHA256: sha(raw),
            });
        }
    }
    walk(root);
    save(target + '/manifest.json', {
        files,
        realPrivateSettingsAndNativeBinariesExcluded: true,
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
        'test(terrain-lab): qualify structured settings admission and exact local restoration'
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
