import fs from 'node:fs';
const base = 'outputs/progressive-terrain/',
    root = base + 'normal-dense-cache-local-2026-10-13';
let s = fs.readFileSync(
    base +
        'normal-reference-3d-content-local-2026-10-13/pilot/capture-readers.mjs',
    'utf8'
);
s = s.replace(
    "'./failure-telemetry.mjs'",
    "'../normal-cache-diagnostic-pilot-local-2026-10-13/pilot/failure-telemetry.mjs'"
);
s = s.replace(
    "import {\n    decodeSnapshot,\n    decodeFingerprint,\n} from '../../normal-capture-local-2026-10-13/decode.mjs';",
    "import {decodeSnapshot} from './decode.mjs';\nimport {decodeFingerprint} from '../normal-capture-local-2026-10-13/decode.mjs';"
);
if (s.includes('../../normal-capture'))
    throw Error('Reader import anchor drift');
fs.writeFileSync(root + '/capture-readers.mjs', s, { flag: 'wx' });
