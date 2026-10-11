// Independent offline PNG reconstruction, evidence validation and bounded archive.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { inflateSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { hash, assertInputs } from './prepare.mjs';
const root = path.dirname(fileURLToPath(import.meta.url));
const main = 'D:/Python/suntrail_threejs';
const dest =
    main + '/docs/research/experiments/early-continuity-visual-2026-10-11';
const read = (file) => JSON.parse(fs.readFileSync(root + '/' + file));
assert(
    !fs.existsSync(root + '/qualification-final.json'),
    'Preserve final review'
);
const inputs = assertInputs();
assert(read('local-checks.json').checks.every(check => check.exit_code === 0));
const q = read('visual-v4/results.json');
assert.equal(q.checks.length, 75);
assert(q.checks.every((check) => check.passed));
assert.deepEqual(q.errors, []);
assert.deepEqual(q.external, []);
assert.equal(q.visualHoleFreeQualified, false);
assert.deepEqual(
    q.continuityGuards.map((guard) => [guard.actualWhitePixels, guard.passed]),
    [
        [3309, false],
        [0, true],
        [600, false],
    ]
);
assert(q.continuityGuards.every((guard) => guard.requiredWhitePixels === 0));
assert(q.cleanup.browserClosed && q.cleanup.serverClosed);
const first = read('visual-v1/results.json'),
    second = read('visual-v2/results.json'),
    third = read('visual-v3/results.json');
assert.equal(first.checks.length, 0);
assert(first.errors[0].failure.includes('Actual Tile.buildMesh required'));
assert.equal(second.checks.length, 33);
assert(second.errors[0].failure.includes('3309 !== 0'));
assert.equal(third.checks.length, 72);
assert(third.errors[0].failure.includes('blended.counts.other'));
assert.deepEqual(third.continuityGuards, q.continuityGuards);
const evidence = [];
function scan(folder, prefix = '') {
    for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
        const relative = prefix + entry.name;
        if (entry.isDirectory())
            scan(folder + '/' + entry.name, relative + '/');
        else
            evidence.push({
                file: relative,
                sha256: hash(folder + '/' + entry.name),
                bytes: fs.statSync(folder + '/' + entry.name).size,
            });
    }
}
for (const version of [1, 2, 3, 4]) {
    const name = 'visual-v' + version,
        pre = read(name + '/preflight.json');
    for (const item of pre.dependencies) {
        const file =
            version === 4
                ? root + '/' + item.file
                : root + '/' + name + '/source/' + item.file;
        assert.equal(hash(file), item.sha256, name + '/' + item.file);
    }
    scan(root + '/' + name, name + '/');
}
function png(file) {
    const b = fs.readFileSync(root + '/visual-v4/' + file);
    assert.equal(b.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    const chunks = [];
    let width, height;
    for (let offset = 8; offset < b.length;) {
        const length = b.readUInt32BE(offset),
            type = b.toString('ascii', offset + 4, offset + 8);
        const chunk = b.subarray(offset + 8, offset + 8 + length);
        if (type === 'IHDR') {
            width = chunk.readUInt32BE(0);
            height = chunk.readUInt32BE(4);
            assert.equal(chunk[8], 8);
            assert.equal(chunk[9], 6);
            assert.equal(chunk[12], 0);
        } else if (type === 'IDAT') chunks.push(chunk);
        offset += length + 12;
    }
    assert.equal(width, 300);
    assert.equal(height, 300);
    const raw = inflateSync(Buffer.concat(chunks)),
        stride = width * 4;
    assert.equal(raw.length, (stride + 1) * height);
    const pixels = Buffer.alloc(stride * height);
    function paeth(a, b, c) {
        const p = a + b - c,
            pa = Math.abs(p - a),
            pb = Math.abs(p - b),
            pc = Math.abs(p - c);
        return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
    }
    for (let y = 0; y < height; y++) {
        const filter = raw[y * (stride + 1)];
        assert(filter <= 4);
        for (let x = 0; x < stride; x++) {
            const index = y * stride + x;
            const a = x >= 4 ? pixels[index - 4] : 0,
                b = y > 0 ? pixels[index - stride] : 0;
            const c = y > 0 && x >= 4 ? pixels[index - stride - 4] : 0;
            const prediction =
                filter === 0
                    ? 0
                    : filter === 1
                      ? a
                      : filter === 2
                        ? b
                        : filter === 3
                          ? Math.floor((a + b) / 2)
                          : paeth(a, b, c);
            pixels[index] = (raw[y * (stride + 1) + 1 + x] + prediction) & 255;
        }
    }
    return pixels;
}
function classify(pixels) {
    const counts = { white: 0, red: 0, blue: 0, other: 0 };
    const occupied = [];
    for (let index = 0; index < pixels.length; index += 4) {
        const r = pixels[index],
            g = pixels[index + 1],
            b = pixels[index + 2];
        assert.equal(pixels[index + 3], 255);
        const kind =
            r > 245 && g > 245 && b > 245
                ? 'white'
                : r > b + 100 && r > g + 100
                  ? 'red'
                  : b > r + 100 && b > g + 100
                    ? 'blue'
                    : 'other';
        counts[kind]++;
        occupied.push(kind !== 'white');
    }
    return { counts, occupied };
}
const comparisons = [];
for (const scenario of [
    'sparse',
    'covered',
    'covered-flat',
    'covered-positive',
]) {
    const a = q.results[scenario].reference,
        b = q.results[scenario].candidate;
    for (const variant of [a, b])
        for (const key of ['initial', 'pending', 'partial', 'final', 'reset']) {
            const stage = variant[key];
            assert.equal(
                hash(root + '/visual-v4/' + stage.pngFile),
                stage.pngSHA256
            );
            assert.deepEqual(
                classify(png(stage.pngFile)).counts,
                stage.counts,
                stage.pngFile
            );
        }
    const initial = classify(png(b.initial.pngFile)),
        pending = classify(png(b.pending.pngFile));
    assert(
        pending.occupied.every(
            (occupied, i) => !occupied || initial.occupied[i]
        )
    );
    assert.equal(a.initial.pngSHA256, b.initial.pngSHA256);
    assert.equal(a.final.pngSHA256, b.final.pngSHA256);
    assert.deepEqual(a.final.physicalData, b.final.physicalData);
    assert.deepEqual(a.final.heights, b.final.heights);
    assert.equal(a.pending.counts.white, 90000);
    assert.equal(b.pending.counts.white, b.initial.counts.white);
    assert.equal(a.partial.counts.blue, b.partial.counts.blue);
    assert.equal(b.final.retained, 0);
    assert(b.reset.owners.every((owner) => owner.releases === 1));
    comparisons.push({
        scenario,
        initialLoaded2D: b.initial.initialPopulation.loaded,
        initialWhitePixels: b.initial.counts.white,
        referencePendingWhitePixels: a.pending.counts.white,
        candidatePendingWhitePixels: b.pending.counts.white,
        referencePartialWhitePixels: a.partial.counts.white,
        candidatePartialWhitePixels: b.partial.counts.white,
        visibleReal3DPixelsBoth: b.partial.counts.blue,
        finalImageExactlyEqual: true,
        finalPhysicalOutputsExactlyEqual: true,
    });
}
for (const [reason, value] of Object.entries(q.results.cleanup)) {
    assert.equal(value.cleanup.retained, 0, reason);
    assert.equal(value.cleanup.oldAlive, 0, reason);
    assert.equal(value.reset.active + value.reset.retained, 0);
    assert(value.reset.owners.every((owner) => owner.releases === 1));
}
assert.equal(q.results.cycles.length, 8);
assert(
    q.results.cycles.every(
        (cycle) =>
            cycle.textureCount === 1 &&
            cycle.owners.every((owner) => owner.releases === 1)
    )
);
assert(q.results.blend.counts.other > 5000);
assert.equal(q.results.blend.retained, 1);
const result = {
    at: new Date().toISOString(),
    inputs,
    decision: 'CLOSE_CURRENT_3D_CONTINUITY_PROTOTYPE_NO_PROMOTION',
    mechanismChecksPassed: 75,
    requiredVisualContinuityPassed: false,
    failedContinuityGuards: q.continuityGuards.filter((guard) => !guard.passed),
    comparisons,
    checks: {
        independentPNGCountsExact: true,
        existingImageOnlyNoInventedCoverage: true,
        initialPosesAndPixelsPaired: true,
        finalPixelsAndPhysicalOutputsExact: true,
        requestedManualGridsExact: true,
        sixCleanupPathsPassed: true,
        eightPartialGridGPUCyclesBounded: true,
        realNegativeElevationBlendingPassed: true,
        previousFailedAttemptsPreserved: true,
        qualifiedProductInputsUnchanged: true,
        browserAndServerClosed: true,
    },
    visualReview: {
        sparseCandidatePending: true,
        coveredNegativePartial: true,
        coveredPositivePartial: true,
        coveredFinal: true,
    },
    evidence,
    nativeTest: false,
    newSourceCopy: false,
    newAPKOrPack: false,
    productIntegrated: false,
    nativeComparisonRecommendedForCurrentPrototype: false,
    globalPerformanceQualified: false,
    limits: [
        'Synthetic 1x1 rasters, manual 45-tile 9x5 grid and fixed 300x300 camera viewport; not a reproduction of the native pose or physical pack.',
        'No storage/worker loading comparison. Grid parity and identical manual supply are not measured native network/request parity.',
        'Virtual 20-second waits, synchronous raster readback and SwiftShader; no native speed, presented frames, PSS peak, memory savings or energy proof.',
        'Height-only local counterfactuals and source release-by-key logic support a projected coverage limitation; complex real terrain, gestures and other views remain unqualified.',
        'Zero-hole criterion remains failed at -200m (3309 white pixels) and +200m (600), succeeds at 0m. Exit code1 is preserved; no relaxation or general adoption.',
    ],
    next: 'Keep accepted camera/2D zoom. Close this prototype version; next independent local step is ownership/representation audit for resident parent DEM sharing (plan step4), without building another APK.',
};
assert(Object.values(result.checks).every((value) => value === true));
fs.writeFileSync(
    root + '/qualification-final.json',
    JSON.stringify(result, null, 2) + '\n',
    { flag: 'wx' }
);
const selected = [
    'fixture.html',
    'fixture.mjs',
    'run.mjs',
    'prepare.mjs',
    'review.mjs',
    'commit.mjs',
    'eslint.config.mjs',
    'inputs.json',
    'local-checks.json',
    'qualification-final.json',
    ...evidence.map((item) => item.file),
];
assert(!fs.existsSync(dest), 'Preserve archive');
fs.mkdirSync(dest, { recursive: true });
const manifest = [];
for (const file of selected) {
    assert(!file.includes('..'));
    fs.mkdirSync(path.dirname(dest + '/' + file), { recursive: true });
    fs.copyFileSync(
        root + '/' + file,
        dest + '/' + file,
        fs.constants.COPYFILE_EXCL
    );
    manifest.push({
        file,
        bytes: fs.statSync(dest + '/' + file).size,
        sha256: hash(dest + '/' + file),
    });
}
fs.writeFileSync(
    dest + '/manifest.json',
    JSON.stringify(manifest, null, 2) + '\n',
    { flag: 'wx' }
);
console.log(
    JSON.stringify({
        decision: result.decision,
        functional: 75,
        continuityPassed: false,
        comparisons,
        archivedFiles: manifest.length,
        archiveBytes: manifest.reduce((n, item) => n + item.bytes, 0),
    })
);
