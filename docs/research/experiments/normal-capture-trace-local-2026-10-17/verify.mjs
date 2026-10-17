import fs from 'node:fs';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
const root =
    'outputs/progressive-terrain/normal-capture-trace-local-2026-10-17';
const sha = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex');
const runtime = JSON.parse(fs.readFileSync(root + '/runtime.json'));
if (sha(fs.readFileSync(runtime.python)) !== runtime.pythonSHA256)
    throw Error('Python executable changed');
const files = ['analyze.py', 'test_analyze.py', 'inspect_trace.py'].map(
    (file) => {
        execFileSync(
            runtime.python,
            [
                '-B',
                '-c',
                'import pathlib,sys; p=pathlib.Path(sys.argv[1]); compile(p.read_text(encoding="utf-8"), str(p), "exec")',
                root + '/' + file,
            ],
            { windowsHide: true }
        );
        return {
            file,
            sha256: sha(fs.readFileSync(root + '/' + file)),
            syntax: true,
        };
    }
);
fs.writeFileSync(
    root + '/python-quality.json',
    JSON.stringify({ files, noNewToolInstalled: true }, null, 2) + '\n',
    { flag: 'wx' }
);
console.log(JSON.stringify({ pythonFiles: files.length, syntax: true }));
