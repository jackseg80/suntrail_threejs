import assert from 'node:assert/strict';
import {
    root,
    pkg,
    dirs,
    dataDirs,
    run,
    shell,
    hash,
    read,
    record,
    storageManifest,
    dataManifest,
    info,
} from './device.mjs';
shell('am force-stop ' + pkg);
assert.equal(shell('run-as ' + pkg + ' pwd').trim(), '/data/user/0/' + pkg);
const p = read('preflight'),
    owned = [];
for (const [kind, expected] of [
    ['settings', p.settingsTarSha256],
    ['data', read('data-backup').sha256],
]) {
    const local = root + '/incoming-' + kind + '-private.tar',
        remote =
            '/data/local/tmp/suntrail-normal-admission-' +
            kind +
            '-1791794398617.tar';
    assert.equal(await hash(local), expected);
    run('push', local, remote);
    owned.push(remote);
    assert.equal(
        shell(`sha256sum '${remote}'`).trim().split(/\s+/)[0],
        expected
    );
    shell(`run-as ${pkg} tar -tf '${remote}'`);
    shell(`run-as ${pkg} tar -xf '${remote}'`);
}
assert.deepEqual(storageManifest(), p.storageManifest);
assert.deepEqual(dataManifest(), p.dataManifest);
assert.equal(info(pkg).sha256, p.before[pkg].sha256);
for (const dir of [...dirs, ...dataDirs])
    shell(`run-as ${pkg} rm -rf '${dir}.normal-admission-1791794398617'`);
shell(
    `run-as ${pkg} rm -rf 'app_webview/Default/Local Storage.normal-admission-1791794401722'`
);
for (const remote of owned) {
    assert(remote.startsWith('/data/local/tmp/suntrail-normal-admission-'));
    shell(`rm '${remote}'`);
}
record('transfer-recovery', {
    at: new Date().toISOString(),
    originalAPK: true,
    settingsExact: true,
    dataExact: true,
    ownQuarantinesRemoved: true,
});
console.log(
    'Exact original APK, settings and data restored; no installation took place.'
);
