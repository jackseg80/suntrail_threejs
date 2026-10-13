import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
export async function startFrameTrace({ folder, label, durationMs, io }) {
    if (
        !/^normal-compact-witness-v1-(reference|candidate)$/.test(label) ||
        ![20000, 70000].includes(durationMs)
    )
        throw Error('Exact bounded capture label/duration required');
    const remote = '/data/misc/perfetto-traces/suntrail-' + label + '.pftrace',
        local = path.join(folder, label + '.pftrace'),
        log = path.join(folder, label + '-capture.json');
    if (fs.existsSync(local) || fs.existsSync(log))
        throw Error('Existing capture evidence');
    if (io.exists(remote))
        throw Error('Remote evidence exists; never overwrite');
    const config =
        'buffers { size_kb: 8192 fill_policy: DISCARD }\nduration_ms: ' +
        durationMs +
        '\ndata_sources { config { name: "android.surfaceflinger.frametimeline" } }\ndata_sources { config { name: "linux.process_stats" process_stats_config { scan_all_processes_on_start: true } } }\n';
    let stdout = '',
        stderr = '',
        ended = false,
        ready = false,
        finishing;
    const started = io.now(),
        child = io.spawn(config, remote);
    const done = new Promise((resolve) => {
        const deadline = setTimeout(() => {
            ended = true;
            resolve({
                code: null,
                error: 'Owned capture exceeded its duration plus 15 seconds',
            });
            child.kill();
        }, durationMs + 15000);
        child.stdout.on('data', (b) => {
            stdout += b;
            ready ||= stdout.includes(
                'Connected to the Perfetto traced service'
            );
        });
        child.stderr.on('data', (b) => {
            stderr += b;
            ready ||= stderr.includes(
                'Connected to the Perfetto traced service'
            );
        });
        child.on('error', (e) => {
            clearTimeout(deadline);
            ended = true;
            resolve({ code: null, error: String(e) });
        });
        child.on('close', (code, signal) => {
            clearTimeout(deadline);
            ended = true;
            resolve({ code, signal });
        });
    });
    child.stdin.end(config);
    const finish = () =>
        (finishing ??= (async () => {
            const result = await done;
            fs.writeFileSync(
                log,
                JSON.stringify(
                    {
                        started,
                        ended: io.now(),
                        durationMs,
                        ready,
                        stdout,
                        stderr,
                        ...result,
                        remote,
                        configViaStdin: true,
                    },
                    null,
                    2
                ) + '\n',
                { flag: 'wx' }
            );
            if (result.code !== 0 || result.error)
                throw Error('Owned Perfetto capture failed; raw log retained');
            io.pull(remote, local);
            const bytes = fs.readFileSync(local);
            if (bytes.length < 16)
                throw Error('Truncated trace pull; remote preserved');
            io.remove(remote);
            return {
                label,
                durationMs,
                local,
                bytes: bytes.length,
                sha256: crypto.createHash('sha256').update(bytes).digest('hex'),
                ownedRemoteRemoved: true,
                ready,
                exitCode: result.code,
            };
        })());
    for (let i = 0; i < 20 && !ready && !ended; i++) await io.wait(250);
    if (!ready || ended) {
        await finish().catch(() => {});
        throw Error('Trace not live/ready before motion; evidence retained');
    }
    return { label, started, finish };
}
