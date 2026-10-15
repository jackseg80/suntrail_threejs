import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { snapshots } from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const main = 'D:/Python/suntrail_threejs';
const folder =
    'docs/research/experiments/normal-measurement-audit-local-2026-10-15';
const documents = [
    'docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md',
    'docs/research/NORMALES_AUDIT_METHODE_MESURE_2026-10-15.md',
];
const read = (dir, name) =>
    JSON.parse(fs.readFileSync(path.join(dir, name + '.json')));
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
const own = (file) => documents.includes(file) || file.startsWith(folder + '/');
const before = read(root, 'preservation-before');
const strip = (rows) =>
    rows.map((row, i) =>
        i
            ? row
            : {
                  ...row,
                  status: row.status
                      .split('\n')
                      .filter((line) => !own(line.slice(3)))
                      .join('\n'),
                  files: row.files.filter((f) => !own(f.file)),
              }
    );
if (process.argv[2] === 'review') {
    const after = strip(snapshots());
    assert.deepEqual(after, before);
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
    const audit = read(root, 'audit'),
        quality = read(root, 'quality');
    for (const pin of [...audit.sources, ...audit.evidence, ...audit.documents])
        assert.equal(
            sha(fs.readFileSync(path.join(main, pin.file))),
            pin.sha256,
            pin.file
        );
    for (const pin of quality.files) {
        assert(pin.syntax && pin.lint && pin.formatEquivalent);
        assert.equal(
            sha(fs.readFileSync(path.join(root, pin.file))),
            pin.sha256
        );
    }
    assert(quality.documentFormatted);
    const previous = path.resolve(
        root,
        '../normal-compact-witness-local-2026-10-13'
    );
    const prior = read(previous, 'review');
    const priorPins = [];
    for (const name of ['content.mjs', 'reader.mjs', 'sync-sha.mjs']) {
        const pin = prior.sources.find(
            (p) =>
                path.resolve(previous, p.file) === path.resolve(previous, name)
        );
        assert(pin, name);
        assert.equal(
            sha(fs.readFileSync(path.resolve(previous, pin.file))),
            pin.sha256
        );
        priorPins.push({
            file: path
                .relative(main, path.resolve(previous, pin.file))
                .replaceAll(path.sep, '/'),
            sha256: pin.sha256,
        });
    }
    assert.equal(audit.censusCases.length, 6);
    assert(
        audit.censusCases.every(
            (c) =>
                c.snapshots === c.predictedSnapshots &&
                c.enumerations === c.snapshots - 1 &&
                c.readerCloses === 1 &&
                !c.timingQualified
        )
    );
    assert.equal(audit.hookAudit.submissions, 100);
    assert.equal(audit.hookAudit.vectorArrayCalls, 900);
    assert.equal(audit.hookAudit.distinctPoseRecords, 100);
    assert.equal(audit.hookAudit.clockReads, 102);
    assert(Object.values(audit.hookAudit.stopped).every((v) => v === true));
    assert.equal(audit.savedReference.inferredInternalFullSnapshots, 440);
    assert.equal(
        audit.savedReference.nativeInternalSnapshotDurationsRecorded,
        false
    );
    assert(Object.values(audit.conclusions).every((v) => v === true));
    for (const key of [
        'phoneAccess',
        'newAPK',
        'campaignRelaunched',
        'runtimeChanged',
        'thresholdsChanged',
        'nativeExecutionReady',
        'nativeMethodAdmitted',
        'performanceQualified',
        'memoryComparisonAdmitted',
    ])
        assert.equal(audit[key], false);
    save(path.join(root, 'preservation.json'), {
        at: new Date().toISOString(),
        workspaces: before.map((p) => ({
            cwd: p.cwd,
            head: p.head,
            foreignFiles: p.files.length,
        })),
        fiveWorkspacesExact: true,
        indexEmpty: true,
        productSourcesUnchanged: true,
    });
    save(path.join(root, 'review.json'), {
        at: new Date().toISOString(),
        checks: {
            auditedSourcesAndHistoricalEvidencePinned: true,
            contentSourcesMatchPriorQualification: true,
            sixFingerprintCallCensuses: true,
            composed100CallbacksRestored: true,
            native440ExplicitlyInferredNotMeasured: true,
            budgetsAndFailuresKept: true,
            syntaxAndLintAndFormat: true,
            fiveWorkspacesPreserved: true,
            productSourcesUnchanged: true,
            noDeviceOrAPKOrCampaign: true,
        },
        sources: [
            ...audit.sources,
            ...audit.evidence,
            ...audit.documents,
            ...quality.files.map((p) => ({
                file: path
                    .relative(main, path.join(root, p.file))
                    .replaceAll(path.sep, '/'),
                sha256: p.sha256,
            })),
        ],
        priorPins,
        nativeExecutionReady: false,
        performanceQualified: false,
        memoryComparisonAdmitted: false,
        push: false,
    });
    console.log(
        JSON.stringify({
            reviewPassed: true,
            countedFixtures: 6,
            callbacks: 100,
            workspaces: 5,
        })
    );
}
if (process.argv[2] === 'archive') {
    assert(Object.values(read(root, 'review').checks).every((v) => v === true));
    const target = path.join(main, folder);
    assert(!fs.existsSync(target));
    fs.mkdirSync(target, { recursive: true });
    const files = [];
    for (const file of [
        'prepare.mjs',
        'audit.mjs',
        'finish.mjs',
        'audit.json',
        'quality.json',
        'review.json',
        'preservation.json',
        'HANDOFF.md',
    ]) {
        const bytes = fs.readFileSync(path.join(root, file));
        fs.writeFileSync(path.join(target, file), bytes, { flag: 'wx' });
        files.push({ file, bytes: bytes.length, sha256: sha(bytes) });
    }
    save(path.join(target, 'manifest.json'), {
        files,
        binariesAndPrivateDataExcluded: true,
    });
    console.log(
        JSON.stringify({
            files: files.length,
            bytes: files.reduce((n, f) => n + f.bytes, 0),
        })
    );
}
if (process.argv[2] === 'commit') {
    const review = read(root, 'review');
    assert(Object.values(review.checks).every((v) => v === true));
    assert.deepEqual(strip(snapshots()), before);
    assert.equal(git('rev-parse', 'HEAD'), before[0].head);
    assert.equal(git('diff', '--cached', '--name-only'), '');
    for (const p of review.sources)
        assert.equal(sha(fs.readFileSync(path.join(main, p.file))), p.sha256);
    const manifest = read(path.join(main, folder), 'manifest');
    for (const p of manifest.files)
        assert.equal(
            sha(fs.readFileSync(path.join(main, folder, p.file))),
            p.sha256
        );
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
        'docs(terrain-lab): audit measurement costs and preserve native admission failures'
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
    save(path.join(root, 'commit-receipt.json'), {
        head,
        result,
        files: files.length,
        fiveWorkspacesPreserved: true,
        push: false,
    });
    save(path.join(root, 'preservation-after-commit.json'), after);
    console.log(
        JSON.stringify({
            head,
            files: files.length,
            fiveWorkspacesPreserved: true,
            push: false,
        })
    );
}
