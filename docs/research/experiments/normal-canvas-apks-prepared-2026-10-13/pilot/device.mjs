import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
export const root = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    'run-1'
);
export const evidenceRoot = root;
export const adb =
    'C:/Users/jacks/AppData/Local/Android/Sdk/platform-tools/adb.exe';
export const serial = 'R5CT309CGAV',
    pkg = 'com.suntrail.threejs.diagnostic';
export const ids = [
    'com.suntrail.threejs',
    pkg,
    'com.suntrail.threejs.progressive',
];
export const dirs = [
    'app_webview/Default/Local Storage',
    'app_webview/Default/Session Storage',
    'shared_prefs',
];
export const dataDirs = [
    'files',
    'databases',
    'app_webview/Default/IndexedDB',
    'app_webview/Default/File System',
];
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const record = (name, data) =>
    fs.writeFileSync(
        evidenceRoot + '/' + name + '.json',
        JSON.stringify(data, null, 2) + '\n',
        { flag: 'wx' }
    );
export const read = (name) =>
    JSON.parse(fs.readFileSync(root + '/' + name + '.json'));
export const run = (...args) =>
    execFileSync(adb, ['-s', serial, ...args], {
        encoding: 'utf8',
        windowsHide: true,
        timeout: 30000,
        maxBuffer: 8 * 1024 * 1024,
    });
export const shell = (s) => run('shell', s);
export const binary = (...args) =>
    execFileSync(adb, ['-s', serial, ...args], {
        windowsHide: true,
        timeout: 30000,
        maxBuffer: 20 * 1024 * 1024,
    });
export async function hash(file) {
    const h = crypto.createHash('sha256');
    for await (const b of fs.createReadStream(file)) h.update(b);
    return h.digest('hex');
}
export function info(id) {
    const paths = shell('pm path ' + id)
        .trim()
        .split(/\r?\n/)
        .map((v) => v.replace(/^package:/, ''));
    if (id === pkg)
        assert.equal(paths.length, 1, 'Diagnostic split APK unsupported');
    const hashes = paths.map((file) => ({
        name: path.posix.basename(file),
        sha256: shell("sha256sum '" + file + "'")
            .trim()
            .split(/\s+/)[0],
    }));
    const dump = shell('dumpsys package ' + id);
    return {
        id,
        path: paths[0],
        sha256: hashes[0].sha256,
        hashes,
        uid: dump.match(/(?:userId|appId)=(\d+)/)?.[1],
        firstInstallTime: dump.match(/firstInstallTime=([^\r\n]+)/)?.[1],
        versionCode: dump.match(/versionCode=(\d+)/)?.[1],
    };
}
export function guard() {
    assert.equal(shell('getprop ro.product.model').trim(), 'SM-A536B');
    assert(
        !/showing=true/.test(shell('dumpsys window policy')),
        'Unlock required'
    );
    for (const id of ids)
        assert(
            !/RecordingService|GuidanceService|:tracking/.test(
                shell('dumpsys activity services ' + id)
            ),
            'Active session ' + id
        );
    const thermal = Number(
        shell('dumpsys thermalservice').match(/Thermal Status:\s*(\d+)/)?.[1]
    );
    assert.equal(thermal, 0, 'Thermal gate');
    return {
        thermal,
        batteryTemperatureDeciC: Number(
            shell('dumpsys battery').match(/^\s*temperature:\s*(\d+)/m)?.[1]
        ),
    };
}
export function storageManifest() {
    return shell(
        `run-as ${pkg} sh -c 'find "app_webview/Default/Local Storage" "app_webview/Default/Session Storage" shared_prefs -type f -exec sha256sum {} \\;'`
    )
        .trim()
        .split(/\r?\n/)
        .sort();
}
export function dataManifest() {
    return shell(
        `run-as ${pkg} sh -c 'find files databases "app_webview/Default/IndexedDB" "app_webview/Default/File System" -type f -exec sha256sum {} \\;'`
    )
        .trim()
        .split(/\r?\n/)
        .sort();
}
export async function connect() {
    let browser, port;
    try {
        shell(`am start -n ${pkg}/com.suntrail.threejs.MainActivity`);
        let pid;
        for (let i = 0; i < 40; i++) {
            try {
                pid = shell('pidof ' + pkg).trim();
            } catch {
                // PID can be absent while the native process starts.
            }
            if (
                pid &&
                shell('cat /proc/net/unix').includes(
                    '@webview_devtools_remote_' + pid
                )
            )
                break;
            await wait(250);
        }
        assert(/^\d+$/.test(pid ?? ''), 'Exact PID absent');
        port = run(
            'forward',
            'tcp:0',
            'localabstract:webview_devtools_remote_' + pid
        ).trim();
        browser = await chromium.connectOverCDP('http://127.0.0.1:' + port, {
            timeout: 15000,
        });
        let page;
        for (let i = 0; i < 40; i++) {
            page = browser
                .contexts()
                .flatMap((c) => c.pages())
                .find((p) => p.url().startsWith('https://localhost/app.html'));
            if (page) break;
            await wait(250);
        }
        assert(page, 'Exact Diagnostic page absent');
        await page
            .context()
            .route('**/*', (r) =>
                new URL(r.request().url()).hostname === 'localhost'
                    ? r.continue()
                    : r.abort('blockedbyclient')
            );
        return { browser, page, port, pid };
    } catch (e) {
        await browser?.close().catch(() => {});
        if (port) run('forward', '--remove', 'tcp:' + port);
        throw e;
    }
}
export async function close(
    c,
    { runCommand = run, shellCommand = shell } = {}
) {
    const errors = [];
    for (const action of [
        () => c?.browser?.close(),
        () => c?.port && runCommand('forward', '--remove', 'tcp:' + c.port),
        () => shellCommand('am force-stop ' + pkg),
    ]) {
        try {
            await action();
        } catch (e) {
            errors.push(e);
        }
    }
    if (errors.length)
        throw new AggregateError(
            errors,
            'Diagnostic connection cleanup failed'
        );
}
export function install(file, expected, { restoring = false } = {}) {
    if (restoring) {
        assert.equal(shell('getprop ro.product.model').trim(), 'SM-A536B');
        for (const id of ids)
            assert(
                !/RecordingService|GuidanceService|:tracking/.test(
                    shell('dumpsys activity services ' + id)
                ),
                'Active native session during restoration'
            );
    } else guard();
    const result = execFileSync(adb, ['-s', serial, 'install', '-r', file], {
        encoding: 'utf8',
        windowsHide: true,
        timeout: 180000,
        maxBuffer: 1024 * 1024,
    });
    assert(/Success/.test(result));
    const after = info(pkg);
    assert.equal(after.sha256, expected);
    return { result, after };
}
export async function restoreDisk() {
    shell('am force-stop ' + pkg);
    assert.equal(shell('run-as ' + pkg + ' pwd').trim(), '/data/user/0/' + pkg);
    const backup = root + '/incoming-settings-private.tar';
    assert.equal(await hash(backup), read('preflight').settingsTarSha256);
    const dataBackup = root + '/incoming-data-private.tar';
    assert.equal(await hash(dataBackup), read('data-backup').sha256);
    const allDirs = [...dirs, ...dataDirs],
        stamp = 'normal-admission-' + Date.now();
    const archives = [
        {
            file: backup,
            hash: read('preflight').settingsTarSha256,
            remote: '/data/local/tmp/suntrail-' + stamp + '-settings.tar',
        },
        {
            file: dataBackup,
            hash: read('data-backup').sha256,
            remote: '/data/local/tmp/suntrail-' + stamp + '-data.tar',
        },
    ];
    for (const a of archives) {
        run('push', a.file, a.remote);
        assert.equal(
            shell(`sha256sum '${a.remote}'`).trim().split(/\s+/)[0],
            a.hash
        );
        shell(`run-as ${pkg} tar -tf '${a.remote}'`);
    }
    for (const dir of allDirs) shell(`run-as ${pkg} test -d '${dir}'`);
    for (const dir of allDirs)
        shell(`run-as ${pkg} mv '${dir}' '${dir}.${stamp}'`);
    for (const a of archives) shell(`run-as ${pkg} tar -xf '${a.remote}'`);
    assert.deepEqual(
        storageManifest(),
        read('preflight').storageManifest,
        'Settings raw files differ'
    );
    assert.deepEqual(
        dataManifest(),
        read('preflight').dataManifest,
        'Data raw files differ'
    );
    for (const dir of allDirs) {
        const owned = dir + '.' + stamp;
        assert(owned.startsWith(dir + '.normal-admission-'));
        shell(`run-as ${pkg} rm -rf '${owned}'`);
    }
    for (const a of archives) {
        assert(
            a.remote.startsWith('/data/local/tmp/suntrail-normal-admission-')
        );
        shell(`rm '${a.remote}'`);
    }
    return { exactRawFiles: true, restoredDirectories: allDirs };
}
