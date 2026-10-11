import { test, expect } from '@playwright/test';
import { dismissFirstLaunch } from './app';

test('real built API preserves the full snapshot and reads exact compact phases @phase-api', async ({ page }) => {
    await page.goto('/app.html?mode=test&tileDiagnostics=1', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => (window as any).suntrailReady === true);
    await dismissFirstLaunch(page);
    await page.waitForFunction(() => (window as any).suntrailTileDiagnostics?.snapshot().traces.length > 0);
    const proof = await page.evaluate(() => {
        const api = (window as any).suntrailTileDiagnostics;
        const before = api.snapshot();
        const traces = before.traces.slice(0, 128);
        const ids = traces.map((t: any) => t.id);
        const summary = api.phaseSummary(ids);
        const bits: Record<string, number> = { 'load-started': 1, 'memory-cache-hit': 2, 'worker-dispatched': 4, 'worker-completed': 8, failed: 16, disposed: 32 };
        const expected = traces.map((t: any) => ({ id: t.id, key: t.key, mode: t.mode, cacheOnly: t.cacheOnly,
            phaseMask: t.events.reduce((mask: number, e: any) => mask | (bits[e.phase] ?? 0), 0) }));
        const exact = JSON.stringify(summary.traces) === JSON.stringify(expected);
        const fullUnchanged = JSON.stringify(api.snapshot().traces) === JSON.stringify(before.traces);
        summary.traces[0].key = 'detached-test';
        const detached = api.phaseSummary(ids).traces[0].key === traces[0].key;
        let missingRefused = false, boundsRefused = false;
        try { api.phaseSummary([Number.MAX_SAFE_INTEGER]); } catch { missingRefused = true; }
        try { api.phaseSummary(Array(129).fill(ids[0])); } catch { boundsRefused = true; }
        api.disable();
        const disabled = api.phaseSummary(ids);
        api.enable();
        return { count: ids.length, schema: summary.schemaVersion, exact, fullUnchanged, detached, missingRefused, boundsRefused,
            scalarShape: Object.keys(summary).sort().join(',') === 'enabled,schemaVersion,traces',
            disabled: disabled.enabled === false && disabled.traces.length === 0 };
    });
    expect(proof.count).toBeGreaterThan(0);
    expect(proof.schema).toBe(1);
    for (const key of ['exact', 'fullUnchanged', 'detached', 'missingRefused', 'boundsRefused', 'scalarShape', 'disabled'])
        expect(proof[key as keyof typeof proof], key).toBe(true);
});
