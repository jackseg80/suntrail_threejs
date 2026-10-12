import fs from 'node:fs';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { transform } from 'esbuild';
import { root, main, hash, readJSON, save, entries } from './assembly.mjs';
import { archive, folder, documents } from './archive.mjs';
import { snapshots } from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
const read = (file) => readJSON(root + '/' + file);
const before = read('preservation-before.json');
const strip = (rows) =>
    rows.map((row) =>
        row.cwd === main
            ? {
                  ...row,
                  status: row.status
                      .split('\n')
                      .filter(
                          (line) =>
                              !documents.some((f) => line.endsWith(' ' + f)) &&
                              !line.includes(' ' + folder + '/')
                      )
                      .join('\n'),
                  files: row.files.filter(
                      (f) =>
                          !documents.includes(f.file) &&
                          !f.file.startsWith(folder + '/')
                  ),
              }
            : row
    );
assert.deepEqual(strip(snapshots()), before);
assert.deepEqual(
    before,
    readJSON(
        main +
            '/outputs/progressive-terrain/normal-sampler-pool-local-2026-10-11/preservation-after-commit.json'
    )
);
for (const pin of read('main-source-pins.json'))
    assert.equal(
        hash(fs.readFileSync(main + '/' + pin.file)),
        pin.sha256,
        pin.file
    );
for (const pin of read('public-pins.json'))
    assert.equal(hash(fs.readFileSync(pin.file)), pin.sha256, pin.file);
for (const pin of read('native-source-reuse.json').verifiedSourcePins)
    assert.equal(
        hash(fs.readFileSync(main + '/' + pin.file)),
        pin.sha256,
        pin.file
    );
assert.equal(entries('candidate').size, 8);
assert.equal(entries('reference').size, 0);
for (const variant of ['reference', 'candidate']) {
    assert.deepEqual(read('typecheck-' + variant + '.json').diagnostics, []);
    const smoke = read('smoke-' + variant + '.json');
    assert.deepEqual(smoke.pageErrors, []);
    assert(smoke.result.ready);
    assert(smoke.result.snapshot.observerMs <= 5);
    const served = read(variant + '/served.json');
    if (variant === 'reference') assert.equal(served.length, 1);
    else {
        assert(served.some((p) => p.kind === 'deletion-guard'));
        assert(
            served.some(
                (p) =>
                    p.id.replaceAll('\\', '/').split('?')[0] ===
                    main + '/src/modules/materialPool.ts'
            )
        );
        for (const [file, source] of entries(variant))
            if (!file.startsWith('src/types/'))
                assert(
                    served.some(
                        (p) =>
                            p.id.replaceAll('\\', '/').split('?')[0] ===
                                main + '/' + file && p.sha256 === hash(source)
                    ),
                    file
                );
    }
    const stage = read(variant + '/web-stage.json');
    assert.equal(stage.code, 0);
    assert(
        fs
            .readFileSync(root + '/' + variant + '/budget.log', 'utf8')
            .includes('Bundle budget passed')
    );
    assert(
        fs
            .readFileSync(root + '/' + variant + '/assets.log', 'utf8')
            .includes('Build Capacitor valide')
    );
    const packaging = read(variant + '/packaging.json');
    assert(
        packaging.alignment16KB && packaging.packStored && !packaging.installed
    );
    assert(
        fs
            .readFileSync(
                root + '/' + variant + '/signature-verify.log',
                'utf8'
            )
            .includes(packaging.certificateSha256)
    );
    assert(
        fs
            .readFileSync(root + '/' + variant + '/manifest-verify.log', 'utf8')
            .includes("name='com.suntrail.threejs.diagnostic'")
    );
    assert(!fs.existsSync(root + '/' + variant + '/unsigned.apk'));
    assert(!fs.existsSync(root + '/' + variant + '/aligned.apk'));
}
const tests = read('tests-full-v2.json');
assert(
    tests.success && tests.numFailedTests === 0 && tests.numPassedTests === 2015
);
const first = read('tests-full-v1.json');
assert.equal(first.numPassedTests, 2008);
assert.equal(first.numFailedTests, 2);
const pair = read('independent-apk-check.json');
assert(
    pair.webAssetsExact &&
        pair.nativePayloadsExact &&
        pair.workersChangedOnlyInCandidate
);
const artifact = read('apk-verification.json');
assert.equal(artifact.variants.length, 2);
for (const variant of artifact.variants) {
    assert.equal(fs.statSync(root + '/' + variant.file).size, variant.bytes);
    assert.equal(variant.bytes, 654676369);
}
const incomplete = root + '/candidate/unsigned-v1-incomplete.apk';
assert(
    incomplete.startsWith(root + '/candidate/') &&
        incomplete.endsWith('/unsigned-v1-incomplete.apk')
);
if (fs.existsSync(incomplete)) {
    save('packaging-first-failure.json', {
        reason: 'ZipInfo.header_offset was mutated by writestr; second donor read failed before candidate completion',
        donorUnchanged: true,
        partial: {
            file: 'candidate/unsigned-v1-incomplete.apk',
            bytes: fs.statSync(incomplete).size,
            sha256: hash(fs.readFileSync(incomplete)),
        },
        referenceSHA256: artifact.variants[0].sha256,
        partialRemovedAfterVerification: true,
    });
    fs.unlinkSync(incomplete);
} else {
    assert(
        read('packaging-first-failure.json').partialRemovedAfterVerification
    );
}
const active = [
    'assembly.mjs',
    'build.mjs',
    'typecheck.mjs',
    'vitest.config.mjs',
    'smoke.mjs',
    'format.mjs',
    'qualify.mjs',
    'archive.mjs',
    'commit.mjs',
    'eslint.config.mjs',
];
// Compare consumed application tools with a syntax-based whitespace normalization.
// Review/archive/commit tools themselves may be repaired while qualifying the lot.
const canonical = async (source) =>
    (
        await transform(source, {
            loader: 'js',
            format: 'esm',
            target: 'esnext',
            minifyWhitespace: true,
            minifySyntax: true,
            legalComments: 'none',
        })
    ).code;
for (const file of [
    'assembly.mjs',
    'build.mjs',
    'typecheck.mjs',
    'vitest.config.mjs',
    'smoke.mjs',
]) {
    const source = fs.readFileSync(root + '/consumed-sources/' + file, 'utf8');
    const normalized =
        file === 'build.mjs'
            ? source.replace("import path from 'node:path';\n", '')
            : source;
    assert.equal(
        hash(await canonical(normalized)),
        hash(await canonical(fs.readFileSync(root + '/' + file, 'utf8'))),
        file + ': normalized build tools differ'
    );
}
const quality = [];
const check = (label, command, args) => {
    const result = spawnSync(command, args, {
        cwd: root,
        encoding: 'utf8',
        windowsHide: true,
        timeout: 30000,
    });
    quality.push({
        label,
        status: result.status,
        error: result.error?.message ?? null,
        stdout: result.stdout,
        stderr: result.stderr,
    });
    if (result.status !== 0) {
        save('quality-failure-' + Date.now() + '.json', quality);
        assert.fail(label);
    }
};
for (const file of active)
    check('node ' + file, process.execPath, ['--check', root + '/' + file]);
check('scoped prettier', process.execPath, [
    main + '/node_modules/prettier/bin/prettier.cjs',
    '--check',
    ...active.map((f) => root + '/' + f),
    root + '/HANDOFF.md',
    root + '/PROTOCOL.md',
    ...documents.map((f) => main + '/' + f),
]);
check('scoped eslint', process.execPath, [
    main + '/node_modules/eslint/bin/eslint.js',
    '--config',
    root + '/eslint.config.mjs',
    ...active.map((f) => root + '/' + f),
]);
check('packaging regression', 'python', [
    '-m',
    'unittest',
    'test_packaging.py',
]);
check('Python syntax', 'python', [
    '-c',
    "import ast,pathlib; [ast.parse(p.read_text()) for p in pathlib.Path('.').glob('*.py')]",
]);
save('quality.json', quality);
const deps = [
    'assembly.mjs',
    'build.mjs',
    'typecheck.mjs',
    'vitest.config.mjs',
    'smoke.mjs',
    'package_apks.py',
    'test_packaging.py',
    'verify_pair.py',
    'PROTOCOL.md',
    'main-source-pins.json',
    'public-pins.json',
];
save('qualification-prepared.json', {
    at: new Date().toISOString(),
    decision: 'TWO_DIAGNOSTIC_APKS_QUALIFIED_LOCAL_NO_DEVICE_ACCESS',
    checks: {
        completeCandidateTests2015: true,
        twoFullTypechecks: true,
        twoBuiltShellSmokes: true,
        webBudgetsAndAssets: true,
        eightCandidateSourcesAndGuardServed: true,
        sameNativeDonorPayloads546: true,
        matchedSignatureAlignmentAndPack: true,
        workerDeltaVerified: true,
        productAndDependenciesUnchanged: true,
        fiveWorkspacesPreserved: true,
        exactCurrentSourcesAndArtifactsPinned: true,
        temporaryAPKFilesRemoved: true,
        packagingRegressionAndScopeQuality: true,
    },
    reference: artifact.variants[0],
    candidate: artifact.variants[1],
    dependencies: deps.map((file) => ({
        file,
        sha256: hash(fs.readFileSync(root + '/' + file)),
    })),
    mainSourcePins: read('main-source-pins.json'),
    documentPins: documents.map((file) => ({
        file,
        sha256: hash(fs.readFileSync(main + '/' + file)),
    })),
    deviceAccess: false,
    installed: false,
    installationAuthorized: false,
    nativeCoverageQualified: false,
    nativeObserverCostQualified: false,
    framesPresentedQualified: false,
    PSSQualified: false,
    productIntegrated: false,
    push: false,
});
const manifest = archive();
assert.deepEqual(strip(snapshots()), before);
save('preservation-qualified.json', snapshots());
console.log(
    JSON.stringify({
        archiveFiles: manifest.length,
        archiveBytes:
            manifest.reduce((n, p) => n + p.bytes, 0) +
            fs.statSync(main + '/' + folder + '/manifest.json').size,
        tests: 2015,
        APKBytes: artifact.variants.reduce((n, p) => n + p.bytes, 0),
        fiveWorkspacesPreserved: true,
        readyToCommit: true,
    })
);
