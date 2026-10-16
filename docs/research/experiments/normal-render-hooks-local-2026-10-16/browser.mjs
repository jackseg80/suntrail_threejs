import fs from 'node:fs';
import http from 'node:http';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { chromium } from 'playwright';
const root = 'outputs/progressive-terrain/normal-render-hooks-local-2026-10-16';
const output =
    process.argv[2] === 'installed-browser'
        ? root + '/installed-browser'
        : root;
if (output !== root) {
    assert(!fs.existsSync(output), 'Existing measurement evidence');
    fs.mkdirSync(output);
}
const sha = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex');
const save = (file, data) =>
    fs.writeFileSync(
        output + '/' + file + '.json',
        JSON.stringify(data, null, 2) + '\n',
        { flag: 'wx' }
    );
const contract = fs.readFileSync(root + '/PROTOCOL.md');
const proof = await build({
    entryPoints: [root + '/browser-entry.mjs'],
    bundle: true,
    minify: true,
    format: 'esm',
    platform: 'browser',
    target: 'es2022',
    outfile: root + '/browser-bundle.mjs',
    metafile: true,
});
const bundle = fs.readFileSync(root + '/browser-bundle.mjs');
save('bundle-proof', {
    sha256: sha(bundle),
    protocolSHA256: sha(contract),
    sources: Object.keys(proof.metafile.inputs).map((file) => ({
        file,
        sha256: sha(fs.readFileSync(file)),
    })),
});
const server = http.createServer((req, res) => {
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
    if (req.url === '/bundle.mjs') {
        res.setHeader('Content-Type', 'text/javascript');
        res.end(bundle);
    } else {
        res.setHeader('Content-Type', 'text/html');
        res.end('<!doctype html><title>Local render-hook measurement</title>');
    }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const rows = [],
    errors = [],
    modes = [
        'pose',
        'clock',
        'old',
        'old-clock',
        'candidate',
        'candidate-clock',
    ];
let browser;
try {
    browser = await chromium.launch({ headless: true });
    for (const scenario of ['callbacks', 'webgl'])
        for (let repetition = 0; repetition < 5; repetition++) {
            const offset = (repetition * 2) % 6;
            let order = modes.slice(offset).concat(modes.slice(0, offset));
            if (repetition % 2) order = order.reverse();
            for (const mode of order) {
                const context = await browser.newContext(),
                    page = await context.newPage();
                page.on('pageerror', (e) => errors.push(String(e)));
                try {
                    await page.goto(
                        'http://127.0.0.1:' + server.address().port
                    );
                    const value = await page.evaluate(
                        async ({ scenario, mode }) => {
                            if (!crossOriginIsolated)
                                throw Error('Isolated browser clock required');
                            const { measure } = await import('/bundle.mjs');
                            return measure({ scenario, mode });
                        },
                        { scenario, mode }
                    );
                    rows.push({ repetition, order, ...value });
                    save(
                        'case-' + scenario + '-' + repetition + '-' + mode,
                        rows.at(-1)
                    );
                } finally {
                    await context.close();
                }
            }
            console.log(
                JSON.stringify({
                    scenario,
                    repetition,
                    completedCases: rows.length,
                })
            );
        }
    assert.deepEqual(errors, []);
    for (const scenario of ['callbacks', 'webgl']) {
        const group = rows.filter((r) => r.scenario === scenario);
        for (const row of group) {
            assert.deepEqual(row.actualPose, group[0].actualPose);
            assert.equal(row.raster, group[0].raster);
        }
    }
    const median = (values) =>
        [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
    const summary = [],
        comparisons = [];
    for (const scenario of ['callbacks', 'webgl']) {
        for (const mode of modes) {
            const group = rows.filter(
                (r) => r.scenario === scenario && r.mode === mode
            );
            assert.equal(group.length, 5);
            summary.push({
                scenario,
                mode,
                coldMedianMs: median(group.map((r) => r.coldMs)),
                steadyMedianMs: median(group.map((r) => r.medianMs)),
                steadyRangeMs: [
                    Math.min(...group.map((r) => r.medianMs)),
                    Math.max(...group.map((r) => r.medianMs)),
                ],
            });
        }
        for (const [label, first, second] of [
            ['clockOnlyVsPose', 'pose', 'clock'],
            ['legacyComposedVsPose', 'pose', 'old-clock'],
            ['candidateComposedVsLegacy', 'old-clock', 'candidate-clock'],
        ]) {
            const pairs = Array.from({ length: 5 }, (_, i) => {
                const find = (mode) =>
                    rows.find(
                        (r) =>
                            r.scenario === scenario &&
                            r.mode === mode &&
                            r.repetition === i
                    );
                const a = find(first),
                    b = find(second);
                return {
                    repetition: i,
                    deltaMs: b.medianMs - a.medianMs,
                    ratio: b.medianMs / a.medianMs,
                };
            });
            comparisons.push({
                scenario,
                label,
                first,
                second,
                pairs,
                medianDeltaMs: median(pairs.map((p) => p.deltaMs)),
                medianRatio: median(pairs.map((p) => p.ratio)),
                negativePairs: pairs.filter((p) => p.deltaMs < 0).length,
            });
        }
    }
    const selected = comparisons
        .filter((c) => c.label === 'candidateComposedVsLegacy')
        .every((c) => c.medianDeltaMs < 0 && c.negativePairs >= 4);
    save('browser', {
        at: new Date().toISOString(),
        protocolSHA256: sha(contract),
        browserVersion: browser.version(),
        rows,
        errors,
        summary,
        comparisons,
        candidateSelectedForFurtherLocalPreparation: selected,
        nativeQualified: false,
        APKReady: false,
        memoryComparisonAdmitted: false,
        performanceQualified: false,
    });
    console.log(
        JSON.stringify({
            completedCases: rows.length,
            selectedForFurtherLocalPreparation: selected,
            comparisons,
        })
    );
} catch (e) {
    save('browser-failure', { error: String(e.stack ?? e), rows, errors });
    throw e;
} finally {
    if (browser) await browser.close();
    await new Promise((resolve) => server.close(resolve));
}
