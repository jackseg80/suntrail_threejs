import { plugin as previousPlugin } from '../normal-compact-witness-local-2026-10-13/assembly.mjs';
export const main = 'D:/Python/suntrail_threejs',
    root =
        main +
        '/outputs/progressive-terrain/normal-cache-capture-local-2026-10-13';
export function plugin({ lookupProbe = false } = {}) {
    const previous = previousPlugin();
    return {
        ...previous,
        name: 'diagnostic-cache-failure-counts',
        transform(code, id) {
            const result = previous.transform(code, id) ?? code;
            if (
                lookupProbe &&
                id.replaceAll('\\', '/').split('?')[0] ===
                    main + '/src/modules/tileCache.ts'
            ) {
                const anchor = JSON.stringify(
                    main +
                        '/outputs/progressive-terrain/normal-capture-local-2026-10-13/capture.mjs'
                );
                if (result.split(anchor).length !== 2)
                    throw Error('Cache capture anchor drift');
                return result.replace(
                    anchor,
                    JSON.stringify(root + '/capture.mjs')
                );
            }
            if (
                id.replaceAll('\\', '/').split('?')[0] ===
                main + '/src/modules/terrain.ts'
            ) {
                const anchor = JSON.stringify(
                    main +
                        '/outputs/progressive-terrain/normal-capture-local-2026-10-13/snapshot.mjs'
                );
                if (result.split(anchor).length !== 2)
                    throw Error('Cache telemetry anchor drift');
                return result.replace(
                    anchor,
                    JSON.stringify(root + '/snapshot.mjs')
                );
            }
            return result !== code ? result : undefined;
        },
    };
}
