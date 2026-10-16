import {
    plugins as previousPlugins,
    entries,
} from '../normal-compact-apks-prepared-2026-10-13/assembly.mjs';
export { entries };
export const main = 'D:/Python/suntrail_threejs';
export const root =
    main +
    '/outputs/progressive-terrain/normal-render-hooks-wiring-local-2026-10-16';
export const revision = 'camera-scratch-checks-v1';
export function plugins(variant, served = []) {
    return [
        ...previousPlugins(variant, served),
        {
            name: 'diagnostic-view-scratch-bridge',
            enforce: 'pre',
            transform(code, id) {
                if (
                    id.replaceAll('\\', '/').split('?')[0] !==
                    main + '/src/modules/terrain.ts'
                )
                    return;
                if (code.includes('__normalScratchStart'))
                    throw Error('View bridge already assembled');
                return (
                    code +
                    `
import {startFixedView as __normalScratchStart,stopFixedView as __normalScratchStop} from ${JSON.stringify(main + '/outputs/progressive-terrain/normal-render-hooks-local-2026-10-16/candidate.mjs')};
if(new URLSearchParams(location.search).get('mode')==='test'){
 const viewBridge=(globalThis as any).__residencyDiagnostic;
 if(!viewBridge||!viewBridge.clock||viewBridge.view)throw new Error('View bridge ownership/dependency drift');
 viewBridge.view=Object.freeze({schema:1,revision:${JSON.stringify(revision)},start:__normalScratchStart,stop:__normalScratchStop});
}
`
                );
            },
        },
    ];
}
