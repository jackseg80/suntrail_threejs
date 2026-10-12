import { plugin as previousPlugin } from '../normal-readiness-local-2026-10-12/assembly.mjs';
export const main = 'D:/Python/suntrail_threejs',
    root =
        main + '/outputs/progressive-terrain/normal-manifest-local-2026-10-12';
export function plugin() {
    const previous = previousPlugin();
    return {
        ...previous,
        name: 'diagnostic-compact-cache-manifest',
        transform(code, id) {
            let assembled = previous.transform(code, id) ?? code;
            if (
                id.replaceAll('\\', '/').split('?')[0] ===
                main + '/src/modules/tileCache.ts'
            ) {
                const anchor = `import {cacheManifest as residencyCacheManifest} from ${JSON.stringify(main + '/outputs/progressive-terrain/normal-residency-local-2026-10-12/residency.mjs')};`;
                if (assembled.split(anchor).length !== 2)
                    throw Error('Manifest source anchor drift');
                assembled = assembled.replace(
                    anchor,
                    `import {cacheManifest as residencyCacheManifest} from ${JSON.stringify(root + '/manifest.mjs')};`
                );
            }
            if (
                id.replaceAll('\\', '/').split('?')[0] ===
                main + '/src/modules/terrain.ts'
            ) {
                const anchor = `instrumentedSnapshot as readInstrumentedSnapshot} from ${JSON.stringify(main + '/outputs/progressive-terrain/normal-readiness-local-2026-10-12/runtime.mjs')};`;
                if (assembled.split(anchor).length !== 2)
                    throw Error('Snapshot source anchor drift');
                assembled = assembled.replace(
                    anchor,
                    `} from ${JSON.stringify(main + '/outputs/progressive-terrain/normal-readiness-local-2026-10-12/runtime.mjs')};\nimport {instrumentedSnapshot as readInstrumentedSnapshot} from ${JSON.stringify(root + '/snapshot.mjs')};`
                );
            }
            return assembled !== code ? assembled : undefined;
        },
    };
}
