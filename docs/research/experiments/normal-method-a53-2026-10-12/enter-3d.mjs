/* global window */
// One 30s preparation deadline; capture the actual guard instead of a bare timeout.
export async function enter3D(page, record, now = () => performance.now()) {
    const start = now(),
        budget = () => Math.max(1, 30000 - (now() - start));
    const state = () =>
        page.evaluate(() => {
            const s = window.__normalDiagnostic.state;
            return {
                is2D: s.IS_2D_MODE,
                flying: s.isFlyingTo,
                interacting: s.isUserInteracting,
                zoom: s.ZOOM,
                processing: s.isProcessingTiles,
                active: window.__normalDiagnostic.activeTiles.size,
            };
        });
    const initial = await state();
    record('initial-3d-guard', initial);
    if (typeof initial.is2D !== 'boolean') throw Error('Invalid mode guard');
    try {
        await page.waitForFunction(
            () => {
                const s = window.__normalDiagnostic.state;
                return !s.isFlyingTo && !s.isUserInteracting;
            },
            null,
            { timeout: budget() }
        );
        const quiet = await state();
        if (quiet.is2D) {
            await page.locator('#nav-2d-toggle').click({ timeout: budget() });
        }
        await page.waitForFunction(
            () => {
                const s = window.__normalDiagnostic.state;
                return !s.IS_2D_MODE && !s.isFlyingTo && !s.isUserInteracting;
            },
            null,
            { timeout: budget() }
        );
        const final = await state();
        record('final-3d-guard', { ...final, elapsedMs: now() - start });
        return final;
    } catch (e) {
        record('failed-3d-guard', {
            ...(await state()),
            elapsedMs: now() - start,
            error: e.message,
        });
        throw e;
    }
}
