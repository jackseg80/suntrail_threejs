export const main = 'D:/Python/suntrail_threejs',
    root =
        main +
        '/outputs/progressive-terrain/normal-compact-witness-local-2026-10-13';
function once(code, anchor, replacement) {
    if (code.split(anchor).length !== 2)
        throw Error('Raw capture source anchor drift: ' + anchor);
    return code.replace(anchor, replacement);
}
import { plugin as rawPlugin } from '../normal-capture-local-2026-10-13/assembly.mjs';
export function plugin() {
    const previous = rawPlugin();
    return {
        ...previous,
        name: 'diagnostic-canvas-content',
        transform(code, id) {
            const assembled = previous.transform(code, id) ?? code;
            if (
                id.replaceAll('\\', '/').split('?')[0] ===
                main + '/src/modules/tileCache.ts'
            )
                return once(
                    assembled,
                    JSON.stringify(
                        main +
                            '/outputs/progressive-terrain/normal-capture-local-2026-10-13/content.mjs'
                    ),
                    JSON.stringify(root + '/content.mjs')
                );
            return assembled !== code ? assembled : undefined;
        },
    };
}
