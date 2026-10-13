import fs from 'node:fs';
import crypto from 'node:crypto';
const base = 'outputs/progressive-terrain/',
    root = base + 'normal-specialized-snapshot-local-2026-10-13',
    previous = base + 'normal-cache-capture-local-2026-10-13';
const files = [];
for (const name of [
    'vitest.config.mjs',
    'integration.test.mjs',
    'typecheck.mjs',
]) {
    const raw = fs.readFileSync(previous + '/' + name, 'utf8');
    const code = raw
        .replaceAll(
            'normal-cache-capture-local-2026-10-13/integration.test.mjs',
            'normal-specialized-snapshot-local-2026-10-13/integration.test.mjs'
        )
        .replaceAll('CACHE_VARIANT', 'SPECIALIZED_VARIANT');
    fs.writeFileSync(root + '/' + name, code, { flag: 'wx' });
    const hash = (s) => crypto.createHash('sha256').update(s).digest('hex');
    files.push({
        file: name,
        originalSHA256: hash(raw),
        generatedSHA256: hash(code),
    });
}
fs.writeFileSync(
    root + '/integration-provenance.json',
    JSON.stringify(files, null, 2),
    { flag: 'wx' }
);
