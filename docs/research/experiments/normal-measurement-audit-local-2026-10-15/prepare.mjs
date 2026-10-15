import fs from 'node:fs';
import { snapshots } from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
const root = new URL('./', import.meta.url);
const before = snapshots();
if (before[0].head !== '59265b34c615c072991df188b6b5e1e206bc6083')
    throw Error('Unexpected starting revision');
if (before.some((v) => v.index)) throw Error('Nonempty index');
fs.writeFileSync(
    new URL('preservation-before.json', root),
    JSON.stringify(before, null, 2) + '\n',
    { flag: 'wx' }
);
console.log(
    JSON.stringify({ workspaces: before.length, head: before[0].head })
);
