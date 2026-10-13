import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { snapshots } from '../../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
import { validateNativeQualification } from './admission.mjs';
import {
    root,
    adb,
    serial,
    pkg,
    ids,
    dirs,
    hash,
    info,
    guard,
    shell,
    run,
    binary,
    storageManifest,
    dataManifest,
    record,
} from './device.mjs';
assert.equal(process.argv[2], '--authorized-normal-camera-pair-pilot');
assert(!fs.existsSync(root + '/preflight.json'), 'Existing preflight');
const qroot = path.resolve(root, '../..');
const q = JSON.parse(fs.readFileSync(qroot + '/qualification-native.json'));
validateNativeQualification(
    q,
    JSON.parse(fs.readFileSync(qroot + '/review.json'))
);
assert.equal(q.driverQualificationSHA256, await hash(qroot + '/review.json'));
assert(
    Object.values(q.checks).every((v) => v === true),
    'APK qualification required'
);
assert.equal(q.reference.variant, 'reference');
assert.equal(q.candidate.variant, 'candidate');
const artifacts = {};
for (const p of [q.reference, q.candidate]) {
    const file = path.resolve(qroot, p.file);
    assert.equal(await hash(file), p.sha256);
    artifacts[p.variant] = { file, sha256: p.sha256 };
}
const ready = guard(),
    before = Object.fromEntries(ids.map((id) => [id, info(id)]));
for (const p of Object.values(before)) {
    assert(/^[a-f0-9]{64}$/.test(p.sha256));
    assert(p.uid && p.firstInstallTime);
}
const forwards = run('forward', '--list'),
    workspaces = snapshots(),
    deviceStorage = shell('df -k /data');
shell('am force-stop ' + pkg);
const settings = binary(
    'exec-out',
    `run-as ${pkg} tar -cf - ${dirs.map((d) => "'" + d + "'").join(' ')}`
);
assert(
    settings.length > 1024 && settings.length < 20 * 1024 * 1024,
    'Settings backup bounds'
);
fs.writeFileSync(root + '/incoming-settings-private.tar', settings, {
    flag: 'wx',
});
let incoming = Object.values(artifacts).find(
    (p) => p.sha256 === before[pkg].sha256
)?.file;
if (!incoming) {
    const old = path.resolve(
        root,
        '../../../normal-rg8-android-prepared-2026-10-12/candidate/suntrail-normal-candidate-diagnostic.apk'
    );
    if (fs.existsSync(old) && (await hash(old)) === before[pkg].sha256)
        incoming = old;
}
if (!incoming) {
    const prior = path.resolve(
        root,
        '../../../normal-rg8-a53-admission-2026-10-12/incoming-diagnostic.apk'
    );
    if (fs.existsSync(prior) && (await hash(prior)) === before[pkg].sha256)
        incoming = prior;
}
if (!incoming) {
    incoming = root + '/incoming-diagnostic.apk';
    execFileSync(adb, ['-s', serial, 'pull', before[pkg].path, incoming], {
        encoding: 'utf8',
        windowsHide: true,
        timeout: 180000,
        maxBuffer: 1024 * 1024,
    });
}
assert.equal(
    await hash(incoming),
    before[pkg].sha256,
    'Incoming APK backup mismatch'
);
record('preflight', {
    at: new Date().toISOString(),
    authorization:
        'Separate human authorization for measurement admission required at invocation',
    ready,
    before,
    artifacts,
    incoming,
    settingsTarSha256: await hash(root + '/incoming-settings-private.tar'),
    settingsTarBytes: settings.length,
    storageManifest: storageManifest(),
    dataManifest: dataManifest(),
    deviceStorage,
    forwards,
    workspaces,
    dataClear: false,
    presentationMeasured: false,
});
console.log(
    JSON.stringify({
        backupVerified: true,
        incomingHash: before[pkg].sha256,
        settingsBackupBytes: settings.length,
        apkReused: !incoming.startsWith(root),
        ready,
    })
);
