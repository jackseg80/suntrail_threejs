import { plugin as previousPlugin } from '../normal-cache-capture-local-2026-10-13/assembly.mjs';
export const main = 'D:/Python/suntrail_threejs',
    root =
        main +
        '/outputs/progressive-terrain/normal-specialized-snapshot-local-2026-10-13';
export function plugin() {
    const previous = previousPlugin();
    return {
        ...previous,
        name: 'diagnostic-specialized-snapshot',
        transform(code, id) {
            const result = previous.transform(code, id) ?? code;
            if(id.replaceAll('\\','/').split('?')[0]===main+'/src/modules/tileCache.ts'){
                const anchor=JSON.stringify(main+'/outputs/progressive-terrain/normal-capture-local-2026-10-13/capture.mjs'),call='residencyCacheManifest(dataCache.entries(),activeCacheKeys)';
                if(typeof result!=='string'||result.split(anchor).length!==2||result.split(call).length!==2)throw Error('Native Map capture injection anchor drift');
                return result.replace(anchor,JSON.stringify(root+'/capture.mjs')).replace(call,'residencyCacheManifest(dataCache,activeCacheKeys)');
            }
            if (
                id.replaceAll('\\', '/').split('?')[0] ===
                main + '/src/modules/terrain.ts'
            ) {
                const anchor = JSON.stringify(
                    main +
                        '/outputs/progressive-terrain/normal-cache-capture-local-2026-10-13/snapshot.mjs'
                );
                if (
                    typeof result !== 'string' ||
                    result.split(anchor).length !== 2
                )
                    throw Error('Snapshot injection anchor drift');
                return result.replace(
                    anchor,
                    JSON.stringify(root + '/snapshot.mjs')
                );
            }
            return result !== code ? result : undefined;
        },
    };
}
