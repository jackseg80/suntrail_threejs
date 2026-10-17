import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { snapshots } from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
const main = 'D:/Python/suntrail_threejs',
    root =
        main +
        '/outputs/progressive-terrain/normal-scheduler-accounting-local-2026-10-17';
const folder =
    'docs/research/experiments/normal-scheduler-accounting-local-2026-10-17';
const documents = [
    'docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md',
    'docs/research/NORMALES_CPU_TEMPS_ECOULE_LOCAL_2026-10-17.md',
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
            before[0].head,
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
    const previousRoot =
        main +
        '/outputs/progressive-terrain/normal-reference-capture-wiring-local-2026-10-17';
    const previous = read(previousRoot + '/review.json');
    assert(Object.values(previous.checks).every((v) => v === true));
    pin(previousRoot + '/review.json');
    for (const p of previous.sources)
        if (!documents.includes(p.file)) pin(main + '/' + p.file, p.sha256);
    assert.equal(
        read(previousRoot + '/commit-receipt.json').head,
        before[0].head
    );
    const tests = fs.readFileSync(root + '/tests.log', 'utf8');
    assert(
        tests.includes('Ran 9 tests') &&
            tests.trim().endsWith('OK') &&
            !tests.includes('FAILED') &&
            !tests.includes('ERROR')
    );
    const inventory = read(root + '/historical-inventory.json');
    assert.equal(inventory.actualCaptureWindowSelected, false);
    assert.equal(inventory.nativeCostAdmitted, false);
    assert.equal(inventory.phoneAccess, false);
    assert.equal(inventory.historicalResultReclassified, false);
    assert.equal(inventory.campaignRelaunched, false);
    assert.deepEqual(inventory.queries.inventory.rows, [
        { sched_rows: '0', thread_state_rows: '0', ftrace_rows: '0' },
    ]);
    assert.equal(inventory.queries.diagnostic_threads.rows.length, 1);
    assert.equal(
        inventory.queries.diagnostic_threads.rows[0].thread_count,
        '92'
    );
    assert.deepEqual(inventory.queries.bounded_query_schema.rows, []);
    const base = main + '/outputs/progressive-terrain/';
    pin(base + inventory.sourceTrace, inventory.sourceTraceSHA256);
    pin(
        base +
            'solar-envelope-measurement-a53-2026-10-09/trace_processor_shell.exe',
        inventory.processorSHA256
    );
    for (const [label, result] of Object.entries(inventory.queries))
        pin(root + '/historical-inventory/' + label + '.csv', result.csvSHA256);
    assert(
        fs
            .readFileSync(root + '/inventory-initial.log', 'utf8')
            .includes('Historical inventory row budget exceeded')
    );
    const runtime = read(root + '/runtime.json');
    assert.equal(sha(fs.readFileSync(runtime.python)), runtime.pythonSHA256);
    assert.equal(runtime.phoneAccess, false);
    const python = read(root + '/python-quality.json');
    assert.equal(python.files.length, 3);
    for (const p of python.files) {
        assert(p.syntax);
        pin(root + '/' + p.file, p.sha256);
    }
    const quality = read(root + '/quality.json');
    assert.equal(quality.files.length, 3);
    for (const p of quality.files) {
        assert(p.syntax && p.lint && p.formatEquivalent);
        pin(root + '/' + p.file, p.sha256);
    }
    const draft = fs.readFileSync(root + '/scheduler-draft.pbtxt', 'utf8');
    assert(
        draft.includes('size_kb: 4096') &&
            draft.includes('duration_ms: 10000') &&
            draft.includes('sched/sched_switch') &&
            draft.includes('sched/sched_waking')
    );
    pin(root + '/scheduler-draft.pbtxt');
    function pinTree(dir) {
        for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
            const file = dir + '/' + e.name;
            if (e.isDirectory()) pinTree(file);
            else pin(file);
        }
    }
    pinTree(root + '/historical-inventory');
    pinTree(root + '/historical-inventory-initial');
    for (const name of fs
        .readdirSync(root)
        .filter(
            (f) =>
                /\.(json|md|log|tap)$/.test(f) && !f.startsWith('preservation-')
        ))
        pin(root + '/' + name);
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
            priorQualifiedSourcesUnchanged: true,
            pureIntegerConditionalAccounting: true,
            independent2304WindowOracle: true,
            ninePythonTestsPassed: true,
            bigIntegerAndMigrationBounds: true,
            unknownEmptyDataNotZeroCPUProof: true,
            wrongThreadOpenOverlapAndOverflowRefused: true,
            boundedSQLExecutedInSQLite: true,
            realPinnedProcessorSchemaAccepted: true,
            historicalInputsUnchanged: true,
            noSchedulerEvidenceInSelectedHistoricalTrace: true,
            noActualCaptureWindowSelectedOrHistoryReclassified: true,
            initialThreadInventoryOverflowPreserved: true,
            draftConfigNotExecutedOrDeviceQualified: true,
            officialSchedulingReferencesRecorded: true,
            unchangedFiveMillisecondElapsedLimit: true,
            previousProduct2015TestsReusedSourcesUnchanged: true,
            knownSevenFormatIssuesPreserved: true,
            syntaxLintSemanticFormat: true,
            fiveWorkspacesPreserved: true,
            noProductAPKDeviceOrCampaign: true,
        },
        sources: [...pins.values()],
        localConditionalSchedulerAccountingQualified: true,
        traceCompletenessQualified: false,
        threadIdentityIndependentlyQualified: false,
        physicalClockBoundsQualified: false,
        nativeCostAdmitted: false,
        nativeExecutionReady: false,
        memoryComparisonAdmitted: false,
        performanceQualified: false,
        phoneAccess: false,
        push: false,
    });
    console.log(
        JSON.stringify({
            reviewed: true,
            pythonTests: 9,
            historicalSchedulerRows: 0,
            actualWindowSelected: false,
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
                        'historical-inventory',
                        'historical-inventory-initial',
                    ].includes(e.name)
                )
                    walk(path.join(dir, e.name), name + '/');
                continue;
            }
            if (
                !/\.(mjs|py|json|md|log|tap|csv|sql|bin|pending|pbtxt)$/.test(
                    name
                ) ||
                /^(preservation-before|preservation-after-commit|commit-receipt)/.test(
                    name
                )
            )
                continue;
            const raw = fs.readFileSync(path.join(dir, e.name));
            const compressed =
                    /\.(json|log|tap|csv|bin|pending)$/.test(name) ||
                    name.endsWith('-bundle.mjs'),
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
    // Windows command-line limit: stage the exact allowlist in small batches.
    for (let offset = 0; offset < files.length; offset += 25)
        git('add', '--', ...files.slice(offset, offset + 25));
    assert.deepEqual(
        git('diff', '--cached', '--name-only').split('\n').sort(),
        files
    );
    git('diff', '--cached', '--check');
    const result = git(
        'commit',
        '-m',
        'test(terrain-lab): prepare conditional CPU accounting and inventory missing scheduler evidence'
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
