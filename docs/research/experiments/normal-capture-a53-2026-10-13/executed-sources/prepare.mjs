import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url)),
    base = path.dirname(root),
    old = base + '/normal-readiness-apks-prepared-2026-10-12',
    files = [];
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
function once(code, anchor, replacement) {
    assert.equal(
        code.split(anchor).length,
        2,
        'Preparation anchor drift: ' + anchor
    );
    return code.replace(anchor, replacement);
}
function copy(name, edit = (x) => x) {
    const source = old + '/' + name,
        raw = fs.readFileSync(source, 'utf8'),
        text = edit(raw);
    fs.mkdirSync(path.dirname(root + '/' + name), { recursive: true });
    fs.writeFileSync(root + '/' + name, text, { flag: 'wx' });
    files.push({
        source: path.relative(base, source),
        originalSHA256: sha(raw),
        file: name,
        generatedSHA256: sha(text),
    });
}
const names = (x) =>
    x
        .replaceAll(
            'normal-readiness-apks-prepared-2026-10-12',
            'normal-capture-apks-prepared-2026-10-13'
        )
        .replaceAll(
            '--authorized-normal-readiness-pilot',
            '--authorized-normal-raw-capture-pilot'
        )
        .replaceAll('normal-readiness-v1-', 'normal-raw-capture-v1-');
copy('assembly.mjs', (x) =>
    names(x)
        .replace(
            '../normal-readiness-local-2026-10-12/assembly.mjs',
            '../normal-capture-local-2026-10-13/assembly.mjs'
        )
        .replaceAll('readiness-bridge', 'raw-capture-bridge')
);
copy('build.mjs', (x) =>
    once(
        names(x),
        "    main + '/outputs/progressive-terrain/normal-readiness-local-2026-10-12',",
        "    main + '/outputs/progressive-terrain/normal-readiness-local-2026-10-12',\n    main + '/outputs/progressive-terrain/normal-capture-local-2026-10-13',"
    ).replaceAll('suntrail-normal-readiness-', 'suntrail-normal-raw-capture-')
);
copy('verify.py');
copy('smoke.mjs', (x) =>
    once(
        x,
        'assert.equal(result.fullSnapshot.schema, 1);',
        'assert.equal(result.fullSnapshot.schema, 2);\n        assert.equal(result.fullSnapshot.cache.schema, 2);'
    )
);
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
    copy('pilot/' + name, (x) => {
        x = names(x);
        if (name === 'native.mjs') {
            x = once(
                x,
                "import { collectQuiescentResidence } from '../../normal-readiness-local-2026-10-12/collector.mjs';",
                "import { collectCapturedResidence } from '../../normal-capture-local-2026-10-13/collector.mjs';\nimport {createCaptureReaders} from './capture-readers.mjs';"
            );
            x = once(
                x,
                '    const residence = () =>\n        evaluate(() => window.__residencyDiagnostic.snapshot());',
                "    const readers=createCaptureReaders({evaluate,record:(name,value)=>record((variant??'incoming')+'-'+name,value),now:()=>Number(process.hrtime.bigint())/1e6});\n    const residence=()=>readers.residence();"
            );
            x = once(
                x,
                'await collectQuiescentResidence({',
                'await collectCapturedResidence({'
            );
            x = once(x, 'readFull: residence,', 'readRaw: ()=>readers.raw(),');
            x = once(
                x,
                'const value = await evaluate(() =>\n            window.__residencyDiagnostic.fingerprint()\n        );',
                'const value = await readers.fingerprint();'
            );
        }
        if (name === 'pilot.mjs')
            x = once(
                x,
                'pilotAdmissionOnly: true,',
                "pilotAdmissionOnly: true,\n        residenceTransportSchema:2,canonicalizationLocation:'host',phoneBudgetScope:'synchronous-raw-capture',nativeTransferCostQualified:false,"
            );
        return x;
    });
}
fs.writeFileSync(
    root + '/source-provenance.json',
    JSON.stringify({ files, phoneAccess: false, newAPK: false }, null, 2) +
        '\n',
    { flag: 'wx' }
);
