import fs from 'node:fs';
import assert from 'node:assert/strict';
const root = new URL('./', import.meta.url);
let text = fs.readFileSync(
    new URL('../normal-readiness-apks-prepared-2026-10-12/finish.mjs', root),
    'utf8'
);
const once = (anchor, replacement) => {
    assert.equal(
        text.split(anchor).length,
        2,
        'Finish anchor drift: ' + anchor
    );
    text = text.replace(anchor, replacement);
};
text = text
    .replaceAll(
        'normal-readiness-apks-prepared-2026-10-12',
        'normal-capture-apks-prepared-2026-10-13'
    )
    .replaceAll(
        'NORMALES_APK_ATTENTE_PREPARES_2026-10-12.md',
        'NORMALES_APK_CAPTURE_PC_PREPARES_2026-10-13.md'
    )
    .replaceAll("'readiness-bridge'", "'raw-capture-bridge'")
    .replaceAll('pilotNode35', 'pilotNode41')
    .replaceAll('tests 35', 'tests 41')
    .replaceAll('pass 35', 'pass 41')
    .replaceAll('35 Node', '41 Node')
    .replaceAll(
        'test(terrain): package quiet-work controls and fresh A53 pilot',
        'test(terrain): prepare raw-capture Diagnostic APKs and host pilot'
    );
once(
    "readiness = root + '/../normal-readiness-local-2026-10-12';",
    "readiness = root + '/../normal-capture-local-2026-10-13';"
);
once(
    "const oldAPKRoot = root + '/../normal-measurement-apks-2026-10-12',",
    "const oldAPKRoot = root + '/../normal-readiness-apks-prepared-2026-10-12',"
);
once(
    'assert.equal(smoke.result.fullSnapshot.schema, 1);',
    'assert.equal(smoke.result.fullSnapshot.schema, 2);\n        assert.equal(smoke.result.fullSnapshot.cache.schema,2);\n        assert(smoke.result.hostCanonicalizationPassed);'
);
once(
    "'readiness-adapter.test.mjs',",
    "'readiness-adapter.test.mjs',\n                'capture-readers.test.mjs',"
);
once(
    'const deps = [',
    "const deps = [\n        '../normal-capture-local-2026-10-13/capture.mjs',\n        '../normal-capture-local-2026-10-13/snapshot.mjs',\n        '../normal-capture-local-2026-10-13/decode.mjs',\n        '../normal-capture-local-2026-10-13/content.mjs',\n        '../normal-capture-local-2026-10-13/collector.mjs',\n        '../normal-capture-local-2026-10-13/assembly.mjs',\n        '../normal-capture-local-2026-10-13/qualification.json',"
);
once(
    'freshPilotPrepared: true,',
    'freshPilotPrepared: true,\n            rawSchemaAndCanonicalReconstruction:true,hostCostAndTransferRecorded:true,shared60sDeadlineRetained:true,\n            rawCapture5msBudgetRetained:true,contentStatesCanonicalizedBeforeAdmission:true,'
);
once(
    'installed: false,\n        phoneAccess: false,',
    "installed: false,\n        residenceTransportSchema:2,canonicalizationLocation:'host',phoneBudgetScope:'synchronous-raw-capture',\n        nativeSerializationTransferCostQualified:false,\n        phoneAccess: false,"
);
fs.writeFileSync(new URL('finish.mjs', root), text, { flag: 'wx' });
