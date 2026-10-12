import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
    plugins as previousPlugins,
    hash,
    main,
    entries,
    bridge,
    donorRoot,
} from '../normal-rg8-android-prepared-2026-10-12/assembly.mjs';
import { extendShadowTargetGuard } from '../normal-rg8-shadows-local-2026-10-12/patch.mjs';
export { hash, main, entries, donorRoot };
export const root = path
    .dirname(fileURLToPath(import.meta.url))
    .replaceAll('\\', '/');
export const previous =
    main +
    '/outputs/progressive-terrain/normal-rg8-android-prepared-2026-10-12';
export const readJSON = (file) => JSON.parse(fs.readFileSync(file));
export const save = (file, data) =>
    fs.writeFileSync(root + '/' + file, JSON.stringify(data, null, 2) + '\n', {
        flag: 'wx',
    });
export const revisionBridge = `
if(new URLSearchParams(location.search).get('mode')==='test') (globalThis as any).__normalDiagnostic.cleanupGuardRevision=2;
`;
export const fullBridge = () => bridge('candidate') + revisionBridge;
export function plugins(served = []) {
    return [
        ...previousPlugins('candidate', served),
        {
            name: 'qualified-shadow-geometry-guards',
            enforce: 'pre',
            transform(code, id) {
                const file = id.replaceAll('\\', '/').split('?')[0];
                if (
                    file ===
                    main + '/node_modules/three/build/three.module.js'
                ) {
                    const source = extendShadowTargetGuard(code);
                    served.push({
                        id,
                        sha256: hash(source),
                        kind: 'shadow-geometry-guards',
                    });
                    return source;
                }
                if (file === main + '/src/modules/terrain.ts') {
                    const source = code + revisionBridge;
                    served.push({
                        id,
                        sha256: hash(source),
                        kind: 'revision-bridge',
                    });
                    return source;
                }
            },
        },
    ];
}
