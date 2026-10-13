import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import zlib from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { snapshots } from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
const root = path.dirname(fileURLToPath(import.meta.url)),
    main = 'D:/Python/suntrail_threejs';
const folder = 'docs/research/experiments/normal-dense-cache-local-2026-10-13';
const documents = [
    'docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md',
    'docs/research/NORMALES_TRANSPORT_DENSE_LOCAL_2026-10-13.md',
];
const read = (dir, name) =>
    JSON.parse(fs.readFileSync(dir + '/' + name + '.json'));
const save = (file, value) =>
    fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n', {
        flag: 'wx',
    });
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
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
const own = (f) => documents.includes(f) || f.startsWith(folder + '/');
const strip = (rows) =>
    rows.map((r, i) =>
        i
            ? r
            : {
                  ...r,
                  status: r.status
                      .split('\n')
                      .filter((l) => !own(l.slice(3)))
                      .join('\n'),
                  files: r.files.filter((f) => !own(f.file)),
              }
    );
const before = read(root, 'preservation-before');
if (process.argv[2] === 'review') {
    assert.deepEqual(strip(snapshots()), before);
    assert.equal(
        git('diff', '--name-only', 'HEAD', '--', 'src', 'android'),
        ''
    );
    const previous =
            main +
            '/outputs/progressive-terrain/normal-cache-capture-local-2026-10-13',
        q = read(previous, 'review'),
        pins = [];
    assert(Object.values(q.checks).every((v) => v === true));
    for (const p of q.sources) {
        const file = path.resolve(previous, p.file);
        assert.equal(sha(fs.readFileSync(file)), p.sha256, p.file);
        pins.push({
            file: path.relative(root, file).replaceAll(path.sep, '/'),
            sha256: p.sha256,
        });
    }
    const source =
            main +
            '/outputs/progressive-terrain/normal-compact-witness-local-2026-10-13',
        content = read(source, 'review');
    for (const p of content.sources) {
        const file = path.resolve(source, p.file);
        assert.equal(sha(fs.readFileSync(file)), p.sha256, p.file);
        pins.push({
            file: path.relative(root, file).replaceAll(path.sep, '/'),
            sha256: p.sha256,
        });
    }
    const local = fs
        .readdirSync(root)
        .filter((f) => f.endsWith('.mjs') && f !== 'browser-bundle.mjs');
    for (const file of local)
        pins.push({ file, sha256: sha(fs.readFileSync(root + '/' + file)) });
    const tap = fs.readFileSync(root + '/tests-final.tap', 'utf8'),
        staticChecks = read(root, 'static-review'),
        format = read(root, 'format-review');
    assert(
        tap.includes('# tests 13') &&
            tap.includes('# pass 13') &&
            tap.includes('# fail 0') &&
            !tap.includes('not ok ')
    );
    assert(staticChecks.syntax && staticChecks.eslint);
    assert(
        format.every(
            (v) =>
                v.semanticEquivalent &&
                v.syntax &&
                sha(fs.readFileSync(root + '/' + v.file)) === v.finalSHA256
        )
    );
    const sizes = read(root, 'size-proof');
    assert.equal(sizes.rows.length, 9);
    for (const p of sizes.rows) {
        assert.equal(sha(fs.readFileSync(main + '/' + p.file)), p.sha256);
        assert(
            p.allFieldsReconstructed &&
                p.denseSnapshotBytes < p.oldSnapshotBytes
        );
    }
    const benchmark = read(root, 'browser'),
        bundle = read(root, 'bundle-proof');
    assert.equal(benchmark.results.length, 120);
    assert.deepEqual(benchmark.errors, []);
    assert(Object.values(benchmark.checks).every((v) => v === true));
    assert(
        benchmark.results.every(
            (v) =>
                v.fullOutputCompared &&
                !v.coldRefused &&
                v.hotRefusals.every((x) => x === 0)
        )
    );
    assert.equal(
        sha(fs.readFileSync(root + '/browser-bundle.mjs')),
        bundle.sha256
    );
    for (const p of bundle.sources) {
        const f = format.find(
            (f) => path.resolve(main, p.file) === path.resolve(root, f.file)
        );
        assert.equal(
            f ? f.originalSHA256 : sha(fs.readFileSync(main + '/' + p.file)),
            p.sha256,
            p.file
        );
    }
    const observed = benchmark.summary.filter((v) =>
        v.label.startsWith('observed-')
    );
    assert.equal(observed.length, 6);
    assert(observed.every((v) => v.coldRatio > 1 && v.hotRatio > 1));
    assert(!fs.existsSync(root + '/qualification-native.json'));
    assert(!fs.existsSync(root + '/pilot'));
    save(root + '/preservation.json', {
        before,
        after: strip(snapshots()),
        fiveWorkspacesExact: true,
    });
    save(root + '/review.json', {
        at: new Date().toISOString(),
        checks: {
            node13: true,
            thousandPopulationRoundTrips: true,
            nineNativeSavedFramesReconstructed: true,
            allBindingsAndLRUAndAliasesKept: true,
            undefinedNullTagsPortable: true,
            invalidScalarsRejectedAfterJSON: true,
            unsupportedOwnersNotSerialized: true,
            legacyAndDenseSchemasMutuallyRejected: true,
            strictDenseVectorsAndTags: true,
            hardenedAliasUndefinedNullCollision: true,
            eightClocksAnd5msKept: true,
            inertHostAdapterAnd4MiBBound: true,
            contentFingerprintLegacyUnchanged: true,
            smallerPacketsMeasured: true,
            minifiedFreshContexts120: true,
            CPURegressionsRetained: true,
            formatSemanticEquality: true,
            syntax: true,
            eslint: true,
            priorQualifiedSourcesUnchanged: true,
            noNativeAccessOrAPK: true,
            noNativeBindingOrPilot: true,
            fiveWorkspacesPreserved: true,
            productSourcesUnchanged: true,
        },
        sources: pins,
        summary: benchmark.summary,
        sizeProof: sizes.rows,
        protocol: 'cache-row-35-v1',
        functionalPrototypeQualified: true,
        selectedForAPK: false,
        selectionReason:
            'Smaller wire packets but slower first and repeated capture calls on all six observed-shape cases',
        realApplicationIntegrationQualified: false,
        nativeExecutionReady: false,
        installationAuthorized: false,
        nativeControlCostQualified: false,
        memoryComparisonAdmitted: false,
        performanceQualified: false,
        phoneAccess: false,
        newAPK: false,
        push: false,
    });
    console.log(
        JSON.stringify({
            reviewPassed: true,
            nodeTests: 13,
            nativeSavedFrames: 9,
            benchmarkContexts: 120,
            selectedForAPK: false,
            phoneAccess: false,
        })
    );
}
if (process.argv[2] === 'archive') {
    assert(Object.values(read(root, 'review').checks).every((v) => v === true));
    const target = main + '/' + folder;
    assert(!fs.existsSync(target));
    fs.mkdirSync(target, { recursive: true });
    const files = [];
    function walk(dir, rel = '') {
        for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
            const name = rel + e.name;
            if (e.isDirectory()) {
                if (
                    e.name === 'executed-sources' ||
                    e.name === 'checked-encoder-stage' ||
                    e.name === 'sources-before-format' ||
                    rel.startsWith('executed-sources/') ||
                    rel.startsWith('sources-before-format/') ||
                    rel.startsWith('checked-encoder-stage/')
                )
                    walk(dir + '/' + e.name, name + '/');
                continue;
            }
            if (
                !/\.(mjs|py|json|md|tap|log)$/.test(name) ||
                name.includes('private')
            )
                continue;
            const raw = fs.readFileSync(dir + '/' + e.name),
                compressed =
                    name.endsWith('.json') ||
                    name.endsWith('.tap') ||
                    name.endsWith('.log') ||
                    name.endsWith('-bundle.mjs'),
                file = name + (compressed ? '.gz' : ''),
                stored = compressed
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
        binariesAndPrivateDataExcluded: true,
    });
    save(root + '/archive-receipt.json', {
        files: files.length,
        bytes: files.reduce((n, f) => n + f.bytes, 0),
    });
}
if (process.argv[2] === 'commit') {
    assert(Object.values(read(root, 'review').checks).every((v) => v === true));
    assert.equal(git('rev-parse', 'HEAD'), before[0].head);
    assert.equal(git('diff', '--cached', '--name-only'), '');
    assert.deepEqual(strip(snapshots()), before);
    const manifest = JSON.parse(
        fs.readFileSync(main + '/' + folder + '/manifest.json')
    );
    for (const f of manifest.files) {
        const b = fs.readFileSync(main + '/' + folder + '/' + f.file);
        assert.equal(sha(b), f.sha256);
        assert.equal(
            sha(f.file.endsWith('.gz') ? zlib.gunzipSync(b) : b),
            f.rawSHA256
        );
    }
    const files = [
        ...documents,
        folder + '/manifest.json',
        ...manifest.files.map((f) => folder + '/' + f.file),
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
            'test(terrain-lab): qualify dense cache transport and retain CPU regressions'
        ),
        head = git('rev-parse', 'HEAD'),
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
        files: files.length,
        result,
        foreignWorkspacesPreserved: true,
        push: false,
    });
    save(root + '/preservation-after-commit.json', after);
    console.log(
        JSON.stringify({
            head,
            files: files.length,
            foreignWorkspacesPreserved: true,
            push: false,
        })
    );
}
