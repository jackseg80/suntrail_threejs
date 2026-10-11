import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
const root = path.dirname(fileURLToPath(import.meta.url));
const result = spawnSync(
    process.execPath,
    [
        '--test',
        '--test-concurrency=1',
        root + '/prototype.test.mjs',
        root + '/cache-policy.test.mjs',
    ],
    {
        encoding: 'utf8',
        windowsHide: true,
        timeout: 180000,
        maxBuffer: 2 * 1024 * 1024,
    }
);
fs.writeFileSync(
    root + '/tests.tap',
    (result.stdout ?? '') + (result.stderr ?? ''),
    { flag: 'wx' }
);
fs.writeFileSync(
    root + '/test-receipt.json',
    JSON.stringify(
        {
            at: new Date().toISOString(),
            exitCode: result.status,
            signal: result.signal,
            error: result.error?.message ?? null,
            command: [
                'node',
                '--test',
                '--test-concurrency=1',
                'prototype.test.mjs',
            ],
        },
        null,
        2
    ) + '\n',
    { flag: 'wx' }
);
console.log(
    JSON.stringify({
        exitCode: result.status,
        error: result.error?.message ?? null,
        tail: result.stdout?.split('\n').slice(-12).join('\n'),
    })
);
process.exitCode = result.status ?? 1;
