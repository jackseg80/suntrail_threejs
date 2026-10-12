import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url)),
    base = path.dirname(root);
const apkSource = base + '/normal-measurement-apks-2026-10-12';
const pilotSource = base + '/normal-measurement-pilot-prepared-2026-10-12';
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex'),
    files = [];
function save(source, file, edit = (x) => x) {
    const raw = fs.readFileSync(source, 'utf8'),
        text = edit(raw);
    fs.mkdirSync(path.dirname(root + '/' + file), { recursive: true });
    fs.writeFileSync(root + '/' + file, text, { flag: 'wx' });
    files.push({
        source: path.relative(base, source),
        originalSHA256: sha(raw),
        file,
        generatedSHA256: sha(text),
    });
}
save(apkSource + '/assembly.mjs', 'assembly.mjs', (text) =>
    text
        .replaceAll(
            'normal-measurement-apks-2026-10-12',
            'normal-readiness-apks-prepared-2026-10-12'
        )
        .replace(
            '../normal-window-local-2026-10-12/assembly.mjs',
            '../normal-readiness-local-2026-10-12/assembly.mjs'
        )
        .replaceAll('measurement-bridge', 'readiness-bridge')
);
save(apkSource + '/build.mjs', 'build.mjs', (text) => {
    const anchor =
        "    main + '/outputs/progressive-terrain/normal-window-local-2026-10-12',";
    assert(text.includes(anchor));
    return text
        .replace(
            anchor,
            anchor +
                "\n    main + '/outputs/progressive-terrain/normal-readiness-local-2026-10-12',"
        )
        .replaceAll(
            'suntrail-normal-measurement-',
            'suntrail-normal-readiness-'
        );
});
save(apkSource + '/verify.py', 'verify.py');
save(apkSource + '/smoke.mjs', 'smoke.mjs', (text) => {
    const anchor =
        '                residenceSnapshotFunction: typeof m.snapshot,';
    assert(text.includes(anchor));
    text = text.replace(
        anchor,
        anchor +
            '\n                readinessFunction: typeof m.ready,\n                readiness: m.ready(),\n                fullSnapshot: m.snapshot(),'
    );
    const assertion =
        "        assert.equal(result.residenceSnapshotFunction, 'function');";
    assert(text.includes(assertion));
    return text
        .replace(
            assertion,
            assertion +
                "\n        assert.equal(result.readinessFunction, 'function');\n        assert.equal(result.readiness.schema, 1);\n        assert.equal(result.readiness.residenceAdmitted, false);\n        assert(!('cache' in result.readiness));\n        assert.equal(result.fullSnapshot.schema, 1);"
        )
        .replace('/* global window */\n', '');
});
for (const name of [
    'device.mjs',
    'preflight.mjs',
    'backup-data.mjs',
    'restore.mjs',
    'pilot.mjs',
    'run.mjs',
    'native.mjs',
    'settle.mjs',
    'trace-capture.mjs',
    'analyze.py',
    'pilot.test.mjs',
    'native.test.mjs',
    'trace.test.mjs',
    'test_analyze.py',
]) {
    save(pilotSource + '/' + name, 'pilot/' + name, (text) => {
        text = text
            .replaceAll("from '../", "from '../../")
            .replaceAll(
                '--authorized-normal-controls-pilot',
                '--authorized-normal-readiness-pilot'
            )
            .replaceAll('normal-controls-v1-', 'normal-readiness-v1-');
        if (name === 'preflight.mjs') {
            text = text
                .replace('../../normal-measurement-apks-2026-10-12', '../..')
                .replaceAll('../../normal-rg8-', '../../../normal-rg8-');
        }
        if (name === 'analyze.py')
            text = text.replace(
                'BASE = ROOT.parent',
                'BASE = ROOT.parent.parent'
            );
        if (name === 'run.mjs')
            text = text
                .replace(
                    "root + '/qualification.json'",
                    "root + '/../qualification-prepared.json'"
                )
                .replace(
                    'path.resolve(root, pin.file)',
                    'path.resolve(root, "..", pin.file)'
                );
        if (name === 'native.mjs') {
            text = text.replace('    collectResidence,\n', '');
            const anchor = "} from './settle.mjs';";
            assert(text.includes(anchor));
            text = text.replace(
                anchor,
                anchor +
                    "\nimport { collectQuiescentResidence } from '../../normal-readiness-local-2026-10-12/collector.mjs';"
            );
            text = text.replace(
                'await collectResidence({\n            read: residence,',
                'await collectQuiescentResidence({\n            readReady: () => evaluate(() => window.__residencyDiagnostic.ready()),\n            readFull: residence,'
            );
            assert(text.includes('readReady: () => evaluate('));
            text = text.replace(
                'window.__residencyDiagnostic?.clock,',
                "window.__residencyDiagnostic?.clock && typeof window.__residencyDiagnostic.ready === 'function',"
            );
            text = text
                .replaceAll('#btn-accept-wall', '#aw-accept-btn')
                .replaceAll('#btn-skip-onboarding', '#ob-skip');
        }
        return text;
    });
}
fs.writeFileSync(
    root + '/source-provenance.json',
    JSON.stringify({ files, phoneAccess: false, newAPK: false }, null, 2) +
        '\n',
    { flag: 'wx' }
);
