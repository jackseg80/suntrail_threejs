import fs from 'node:fs';
import crypto from 'node:crypto';
import {
    plugins as referencePlugins,
    entries,
    donorRoot,
} from '../normal-rg8-android-prepared-2026-10-12/assembly.mjs';
import { plugins as candidatePlugins } from '../normal-rg8-android-guards-prepared-2026-10-12/assembly.mjs';
import { plugin as measurementPlugin } from '../normal-compact-witness-local-2026-10-13/assembly.mjs';
export { entries, donorRoot };
export const main = 'D:/Python/suntrail_threejs',
    root =
        main +
        '/outputs/progressive-terrain/normal-compact-apks-prepared-2026-10-13';
export const hash = (b) => crypto.createHash('sha256').update(b).digest('hex');
export const readJSON = (f) => JSON.parse(fs.readFileSync(f));
export function plugins(variant, served = []) {
    if (!['reference', 'candidate'].includes(variant))
        throw new Error('Invalid measurement variant');
    const bridge = measurementPlugin();
    return [
        ...(variant === 'candidate'
            ? candidatePlugins(served)
            : referencePlugins('reference', served)),
        {
            ...bridge,
            transform(code, id) {
                const result = bridge.transform(code, id);
                if (result !== undefined)
                    served.push({
                        id,
                        sha256: hash(result),
                        kind: 'compact-witness-bridge',
                    });
                return result;
            },
        },
    ];
}
