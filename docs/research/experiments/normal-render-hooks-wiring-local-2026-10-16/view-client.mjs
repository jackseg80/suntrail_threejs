// Pure browser adapter. No native, installation, filesystem or pilot entry point.
import { revision } from './assembly.mjs';
export function startView(page, pose) {
    return page.evaluate(
        ({ pose, revision }) => {
            const view = window.__residencyDiagnostic?.view;
            if (!view || view.schema !== 1 || view.revision !== revision)
                throw Error('Qualified view bridge required');
            return view.start(pose);
        },
        { pose, revision }
    );
}
export function stopView(page) {
    return page.evaluate((revision) => {
        const view = window.__residencyDiagnostic?.view;
        if (!view || view.schema !== 1 || view.revision !== revision)
            throw Error('Qualified view bridge required');
        return view.stop();
    }, revision);
}
