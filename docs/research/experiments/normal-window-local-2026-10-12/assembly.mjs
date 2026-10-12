import { plugin as contentPlugin } from '../normal-content-local-2026-10-12/assembly.mjs';
export const main = 'D:/Python/suntrail_threejs',
    root = main + '/outputs/progressive-terrain/normal-window-local-2026-10-12';
export function plugin() {
    const previous = contentPlugin();
    return {
        ...previous,
        name: 'diagnostic-measurement-clock',
        transform(code, id) {
            const assembled = previous.transform(code, id) ?? code;
            if (
                id.replaceAll('\\', '/').split('?')[0] ===
                main + '/src/modules/terrain.ts'
            )
                return (
                    assembled +
                    `\nimport {createWindowClock} from ${JSON.stringify(root + '/window-runtime.mjs')};\nif(new URLSearchParams(location.search).get('mode')==='test'){const normalWindowClock=createWindowClock({epoch:crypto.randomUUID()});(globalThis as any).__residencyDiagnostic.clock={sample:normalWindowClock.sample,begin:()=>normalWindowClock.begin({scene:state.scene,renderer:state.renderer,camera:state.camera}),end:normalWindowClock.end,cancel:normalWindowClock.cancel};}\n`
                );
            return assembled !== code ? assembled : undefined;
        },
    };
}
