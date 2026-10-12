import { plugin as residencePlugin } from '../normal-residency-local-2026-10-12/assembly.mjs';
export const main = 'D:/Python/suntrail_threejs',
    root =
        main + '/outputs/progressive-terrain/normal-content-local-2026-10-12';
export function plugin() {
    const previous = residencePlugin();
    return {
        ...previous,
        name: 'diagnostic-residence-content',
        transform(code, id) {
            const assembled = previous.transform(code, id) ?? code,
                file = id.replaceAll('\\', '/').split('?')[0];
            if (file === main + '/src/modules/tileCache.ts')
                return (
                    assembled +
                    `\nimport {fingerprintResidence as residentFingerprint} from ${JSON.stringify(root + '/content.mjs')};\nexport async function __residencyContent(snapshot:()=>any){return residentFingerprint(()=>dataCache.entries(),snapshot);}\n`
                );
            if (file === main + '/src/modules/terrain.ts')
                return (
                    assembled +
                    `\nimport {__residencyContent} from './tileCache';\nif(new URLSearchParams(location.search).get('mode')==='test') (globalThis as any).__residencyDiagnostic.fingerprint=()=>__residencyContent(()=>(globalThis as any).__residencyDiagnostic.snapshot());\n`
                );
            return assembled !== code ? assembled : undefined;
        },
    };
}
