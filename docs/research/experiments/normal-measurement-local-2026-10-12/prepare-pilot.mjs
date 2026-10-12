import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url)),
    donor = path.resolve(root, '../normal-rg8-a53-admission-2026-10-12');
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex'),
    files = [];
for (const name of [
    'device.mjs',
    'preflight.mjs',
    'backup-data.mjs',
    'restore.mjs',
]) {
    let code = fs.readFileSync(donor + '/' + name, 'utf8'),
        original = sha(code);
    if (name === 'preflight.mjs') {
        code = code.replace(
            "'--authorized-install-test'",
            "'--authorized-measurement-admission'"
        );
        code = code.replace(
            "'Human: Oui, installe et teste (12 October 2026)'",
            "'Separate human authorization for measurement admission required at invocation'"
        );
        const anchor =
            "if (!incoming) {\n    incoming = root + '/incoming-diagnostic.apk';";
        assert(code.includes(anchor));
        code = code.replace(
            anchor,
            `if (!incoming) {
    const prior = path.resolve(root, '../normal-rg8-a53-admission-2026-10-12/incoming-diagnostic.apk');
    if (fs.existsSync(prior) && await hash(prior) === before[pkg].sha256) incoming = prior;
}
` + anchor
        );
    }
    fs.writeFileSync(root + '/' + name, code, { flag: 'wx' });
    files.push({
        file: name,
        donorSHA256: original,
        preparedSHA256: sha(code),
    });
}
fs.writeFileSync(
    root + '/pilot-source-reuse.json',
    JSON.stringify(
        {
            at: new Date().toISOString(),
            files,
            newAPK: false,
            deviceAccess: false,
            backupReuseConditionalOnLiveHash: true,
        },
        null,
        2
    ) + '\n',
    { flag: 'wx' }
);
console.log(
    'Fresh-backup pilot helpers prepared without phone access or APK copies.'
);
