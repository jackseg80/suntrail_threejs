import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url)),
    dir = root + '/native-v2';
assert(JSON.parse(fs.readFileSync(root + '/restoration.json')).completed);
assert(!JSON.parse(fs.readFileSync(root + '/native-admission.json')).completed);
assert(!fs.existsSync(dir));
fs.mkdirSync(dir);
for (const name of [
    'device.mjs',
    'preflight.mjs',
    'backup-data.mjs',
    'restore.mjs',
    'native-pilot.mjs',
]) {
    let source = fs.readFileSync(root + '/' + name, 'utf8');
    source = source
        .replaceAll(
            '../loading-pilot-prepared-local-2026-10-09',
            '../../loading-pilot-prepared-local-2026-10-09'
        )
        .replaceAll('../normal-rg8-', '../../normal-rg8-');
    if (name === 'native-pilot.mjs') {
        source = source
            .replace("from './fixed-view.mjs'", "from '../fixed-view.mjs'")
            .replace("from './coverage.mjs'", "from '../coverage.mjs'");
        source = "import { enter3D } from '../enter-3d.mjs';\n" + source;
        const start = source.indexOf(
            '        await c.page.waitForFunction(\n            () => {\n                const s = window.__normalDiagnostic.state;\n                return !s.IS_2D_MODE && !s.isFlyingTo && !s.isUserInteracting;'
        );
        assert(start >= 0);
        const end = source.indexOf('\n        const origin', start);
        assert(end > start);
        source =
            source.slice(0, start) +
            "        await enter3D(c.page, (name, value) => record('native-' + variant + '-' + name, value));" +
            source.slice(end);
        source = source.replace('IS_2D_MODE: false,', 'IS_2D_MODE: true,');
    }
    fs.writeFileSync(dir + '/' + name, source, { flag: 'wx' });
}
console.log(
    'Native-v2 prepared: explicit UI transition, one unchanged 30s deadline, fresh backups.'
);
