import fs from 'node:fs';
const root = new URL('./', import.meta.url),
    source = new URL(
        '../normal-readiness-apks-prepared-2026-10-12/pilot/readiness-adapter.test.mjs',
        root
    );
let code = fs.readFileSync(source, 'utf8');
const start = code.indexOf('function full(t)'),
    end = code.indexOf('async function setup(');
if (start < 0 || end < start) throw Error('Adapter test anchor drift');
code = code.slice(0, start) + code.slice(end);
code = "import {raw as full} from './fixture.mjs';\n" + code;
code = code
    .replaceAll('/5 ms/', '/transport/')
    .replaceAll("reason.includes('5 ms')", "reason.includes('transport')");
fs.writeFileSync(new URL('pilot/readiness-adapter.test.mjs', root), code, {
    flag: 'wx',
});
