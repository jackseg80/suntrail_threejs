import { plugin as previousPlugin } from '../normal-readiness-local-2026-10-12/assembly.mjs';
export const main = 'D:/Python/suntrail_threejs',
    root =
        main + '/outputs/progressive-terrain/normal-capture-local-2026-10-13';
function once(code, anchor, replacement) {
    if (code.split(anchor).length !== 2)
        throw Error('Raw capture source anchor drift: ' + anchor);
    return code.replace(anchor, replacement);
}
export function plugin() {
    const previous = previousPlugin();
    return {
        ...previous,
        name: 'diagnostic-raw-residence-host-canonicalization',
        transform(code, id) {
            let result = previous.transform(code, id) ?? code;
            const file = id.replaceAll('\\', '/').split('?')[0];
            if (file === main + '/src/modules/tileCache.ts') {
                result = once(
                    result,
                    JSON.stringify(
                        main +
                            '/outputs/progressive-terrain/normal-residency-local-2026-10-12/residency.mjs'
                    ),
                    JSON.stringify(root + '/capture.mjs')
                );
                result = once(
                    result,
                    JSON.stringify(
                        main +
                            '/outputs/progressive-terrain/normal-content-local-2026-10-12/content.mjs'
                    ),
                    JSON.stringify(root + '/content.mjs')
                );
            }
            if (file === main + '/src/modules/terrain/tileQueue.ts') {
                result = once(
                    result,
                    '[...loadQueue].map(t=>t.key).sort()',
                    '[...loadQueue].map(t=>t.key)'
                );
                result = once(
                    result,
                    'buildQueue.map(t=>t.key).sort()',
                    'buildQueue.map(t=>t.key)'
                );
            }
            if (file === main + '/src/modules/terrain.ts') {
                result = once(
                    result,
                    `instrumentedSnapshot as readInstrumentedSnapshot} from ${JSON.stringify(main + '/outputs/progressive-terrain/normal-readiness-local-2026-10-12/runtime.mjs')};`,
                    `} from ${JSON.stringify(main + '/outputs/progressive-terrain/normal-readiness-local-2026-10-12/runtime.mjs')};\nimport {instrumentedSnapshot as readInstrumentedSnapshot} from ${JSON.stringify(root + '/snapshot.mjs')};`
                );
                const anchor = '[...prefetchKeys].sort()';
                if (result.split(anchor).length !== 3)
                    throw Error('Raw prefetch anchor drift');
                result = result.replaceAll(anchor, '[...prefetchKeys]');
            }
            return result !== code ? result : undefined;
        },
    };
}
