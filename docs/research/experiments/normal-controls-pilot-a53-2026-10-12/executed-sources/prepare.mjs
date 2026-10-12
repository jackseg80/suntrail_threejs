import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url)),
    base = path.dirname(root);
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const files = [];
for (const name of [
    'device.mjs',
    'preflight.mjs',
    'backup-data.mjs',
    'restore.mjs',
]) {
    const source =
        base + '/normal-measurement-local-2026-10-12/native-v3/' + name;
    let text = fs.readFileSync(source, 'utf8');
    const originalSHA256 = sha(text);
    if (name === 'device.mjs') {
        const old = `export const root = path.dirname(fileURLToPath(import.meta.url));
const attempt = process.env.SUNTRAIL_ADMISSION_ATTEMPT;
if (attempt) assert(/^attempt-[2-9]\\d*$/.test(attempt));
export const evidenceRoot = attempt ? root + '/' + attempt : root;`;
        assert(text.includes(old));
        text = text.replace(
            old,
            `export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'run-1');
export const evidenceRoot = root;`
        );
        const oldClose = `export async function close(c) {
    await c?.browser?.close().catch(() => {});
    if (c?.port) run('forward', '--remove', 'tcp:' + c.port);
    shell('am force-stop ' + pkg);
}`;
        assert(text.includes(oldClose));
        text = text.replace(
            oldClose,
            `export async function close(c, { runCommand = run, shellCommand = shell } = {}) {
    const errors = [];
    for (const action of [
        () => c?.browser?.close(),
        () => c?.port && runCommand('forward', '--remove', 'tcp:' + c.port),
        () => shellCommand('am force-stop ' + pkg),
    ]) {
        try { await action(); } catch (e) { errors.push(e); }
    }
    if (errors.length) throw new AggregateError(errors, 'Diagnostic connection cleanup failed');
}`
        );
    }
    text = text.replaceAll(
        "'../../loading-pilot-prepared-local-2026-10-09/workspaces.mjs'",
        "'../loading-pilot-prepared-local-2026-10-09/workspaces.mjs'"
    );
    text = text.replaceAll(
        '--authorized-measurement-admission',
        '--authorized-normal-controls-pilot'
    );
    if (name === 'preflight.mjs') {
        assert(
            text.includes('../../normal-rg8-android-guards-prepared-2026-10-12')
        );
        text = text.replace(
            '../../normal-rg8-android-guards-prepared-2026-10-12',
            '../../normal-measurement-apks-2026-10-12'
        );
        text = text.replace(
            'const artifacts = {};',
            `assert(Object.values(q.checks).every(v => v === true), 'APK qualification required');
assert.equal(q.reference.variant, 'reference');
assert.equal(q.candidate.variant, 'candidate');
const artifacts = {};`
        );
    }
    if (name === 'backup-data.mjs')
        text = text.replace(
            'assert.deepEqual(dataManifest()',
            "assert.equal(process.argv[2], '--authorized-normal-controls-pilot');\nassert.deepEqual(dataManifest()"
        );
    fs.writeFileSync(root + '/' + name, text, { flag: 'wx' });
    files.push({
        source: path.relative(base, source),
        originalSHA256,
        file: name,
        sha256: sha(text),
    });
}
const source =
    base +
    '/solar-envelope-alignment-prepared-local-2026-10-09/trace-capture.mjs';
let text = fs.readFileSync(source, 'utf8');
const originalSHA256 = sha(text);
text = text.replace(
    '/^(alignment-v[1-9]\\d*-a|pair[1-5]-[am]-navigation)$/',
    '/^normal-controls-v1-(reference|candidate)$/'
);
assert(text.includes('/^normal-controls-v1-(reference|candidate)$/'));
fs.writeFileSync(root + '/trace-capture.mjs', text, { flag: 'wx' });
files.push({
    source: path.relative(base, source),
    originalSHA256,
    file: 'trace-capture.mjs',
    sha256: sha(text),
});
fs.writeFileSync(
    root + '/helper-provenance.json',
    JSON.stringify({ files, phoneAccess: false }, null, 2) + '\n',
    { flag: 'wx' }
);
