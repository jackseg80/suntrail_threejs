import {
    plugins as previousPlugins,
    entries,
} from '../normal-render-hooks-wiring-local-2026-10-16/assembly.mjs';
export { entries };
export const main = 'D:/Python/suntrail_threejs';
export const root =
    main +
    '/outputs/progressive-terrain/normal-reference-capture-wiring-local-2026-10-17';
export const revision = 'camera-scratch-checks-v1';
export const originalSnapshot =
    main +
    '/outputs/progressive-terrain/normal-capture-local-2026-10-13/snapshot.mjs';
export const countedSnapshot =
    main +
    '/outputs/progressive-terrain/normal-cache-capture-local-2026-10-13/snapshot.mjs';
export const actualCache =
    main +
    '/outputs/progressive-terrain/normal-capture-local-2026-10-13/capture.mjs';
export function replaceSnapshotImport(code) {
    const anchor = JSON.stringify(originalSnapshot);
    if (
        code.split(anchor).length !== 2 ||
        code.includes(JSON.stringify(countedSnapshot))
    )
        throw Error('Snapshot import ownership/anchor drift');
    return code.replace(anchor, JSON.stringify(countedSnapshot));
}
export function plugins(variant, served = []) {
    if (!['reference', 'candidate'].includes(variant))
        throw Error('Explicit diagnostic variant required');
    return [
        ...previousPlugins(variant, served),
        {
            name: 'diagnostic-reference-failure-counts',
            enforce: 'pre',
            transform(code, id) {
                if (
                    id.replaceAll('\\', '/').split('?')[0] !==
                    main + '/src/modules/terrain.ts'
                )
                    return;
                return replaceSnapshotImport(code);
            },
        },
    ];
}
