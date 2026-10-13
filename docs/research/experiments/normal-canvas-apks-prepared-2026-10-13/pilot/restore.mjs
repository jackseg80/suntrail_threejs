import assert from 'node:assert/strict';
import { snapshots } from '../../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
import {
    pkg,
    ids,
    read,
    record,
    info,
    install,
    restoreDisk,
    run,
    storageManifest,
    dataManifest,
    shell,
} from './device.mjs';
export async function restore() {
    const p = read('preflight'),
        failures = [];
    const attempt = async (name, fn) => {
        try {
            return await fn();
        } catch (e) {
            failures.push({ phase: name, error: String(e.stack ?? e) });
        }
    };
    const apk = await attempt('APK', () => {
        shell('am force-stop ' + pkg);
        if (info(pkg).sha256 !== p.before[pkg].sha256)
            return install(p.incoming, p.before[pkg].sha256, {
                restoring: true,
            });
        return { alreadyOriginal: true };
    });
    const settings = await attempt('settings', restoreDisk);
    const verification = await attempt('verification', () => {
        const after = Object.fromEntries(ids.map((id) => [id, info(id)])),
            workspaces = snapshots(),
            manifest = storageManifest(),
            data = dataManifest();
        const checks = {
            packagesExact: ids.every(
                (id) =>
                    ['sha256', 'uid', 'firstInstallTime', 'versionCode'].every(
                        (k) => p.before[id][k] === after[id][k]
                    ) &&
                    JSON.stringify(p.before[id].hashes) ===
                        JSON.stringify(after[id].hashes)
            ),
            settingsExact:
                JSON.stringify(manifest) === JSON.stringify(p.storageManifest),
            dataFilesExact:
                JSON.stringify(data) === JSON.stringify(p.dataManifest),
            forwardsExact: run('forward', '--list') === p.forwards,
            workspacesExact:
                JSON.stringify(workspaces) === JSON.stringify(p.workspaces),
            diagnosticStopped:
                shell(
                    `if pidof ${pkg} >/dev/null; then echo running; else echo stopped; fi`
                ).trim() === 'stopped',
        };
        record('restoration-checks', {
            at: new Date().toISOString(),
            checks,
            after,
            workspaces,
            dataManifest: data,
        });
        assert(
            Object.values(checks).every(Boolean),
            'Preservation check failed'
        );
        return checks;
    });
    const result = {
        at: new Date().toISOString(),
        completed: failures.length === 0,
        apk,
        settings,
        verification,
        failures,
        dataClear: false,
    };
    record('restoration', result);
    assert(result.completed, 'Restoration failed');
    return result;
}
if (
    import.meta.url ===
    new URL('file:///' + process.argv[1].replaceAll('\\', '/')).href
)
    restore()
        .then((r) => console.log(JSON.stringify({ restored: r.completed })))
        .catch((e) => {
            console.error(e.stack);
            process.exitCode = 1;
        });
