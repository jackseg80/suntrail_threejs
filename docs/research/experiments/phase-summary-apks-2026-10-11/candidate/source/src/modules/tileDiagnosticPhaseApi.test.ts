import { beforeEach, expect, it, vi } from 'vitest';
import {
    beginTileTrace,
    clearTileDiagnostics,
    disableTileDiagnostics,
    enableTileDiagnostics,
    getTileDiagnosticPhaseSummary,
    getTileDiagnosticSnapshot,
    markTileTrace,
    recordTileResource,
} from './tileDiagnostics';
import { getTileCacheStats } from './tileCache';
vi.mock('./tileCache', () => ({ getTileCacheStats: vi.fn(() => ({})) }));
const start = (key = 'a') =>
    beginTileTrace({
        key,
        tx: 1,
        ty: 2,
        zoom: 14,
        cacheOnly: false,
        is2D: true,
        preset: 'balanced',
    });
beforeEach(() => {
    clearTileDiagnostics();
    enableTileDiagnostics();
    vi.mocked(getTileCacheStats).mockClear();
});
it('exposes compact phases without consulting cache stats or changing the full snapshot', () => {
    const id = start()!;
    markTileTrace(id, 'load-started');
    markTileTrace(id, 'worker-dispatched');
    recordTileResource(id, {
        resource: 'color',
        source: 'network',
        durationMs: 2,
        sizeBytes: 2048,
    });
    const before = getTileDiagnosticSnapshot();
    vi.mocked(getTileCacheStats).mockClear();
    const summary = window.suntrailTileDiagnostics!.phaseSummary([id]);
    expect(summary.traces[0].phaseMask).toBe(5);
    expect(getTileCacheStats).not.toHaveBeenCalled();
    expect(getTileDiagnosticSnapshot().traces).toEqual(before.traces);
    expect(summary.traces[0]).not.toHaveProperty('events');
    expect(summary.traces[0]).not.toHaveProperty('resources');
});
it('reflects newly marked phases and disables without leaking earlier data', () => {
    const id = start()!;
    expect(getTileDiagnosticPhaseSummary([id]).traces[0].phaseMask).toBe(0);
    markTileTrace(id, 'failed');
    expect(getTileDiagnosticPhaseSummary([id]).traces[0].phaseMask).toBe(16);
    disableTileDiagnostics();
    expect(getTileDiagnosticPhaseSummary([id]).enabled).toBe(false);
    expect(getTileDiagnosticPhaseSummary([id]).traces).toEqual([]);
});
it('refuses trace IDs removed by the existing 2000-trace retention limit', () => {
    const first = start()!;
    for (let i = 0; i < 2000; i++) start(String(i));
    expect(() => getTileDiagnosticPhaseSummary([first])).toThrow(
        /Exact live trace/
    );
    expect(getTileDiagnosticPhaseSummary([2001]).traces[0].id).toBe(2001);
});
