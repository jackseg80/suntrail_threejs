/* global window */
import { it, expect, vi } from 'vitest';
it('exposes the residence bridge only in diagnostic mode and reads the actual assembled modules', async () => {
    window.history.replaceState({}, '', '/');
    delete globalThis.__residencyDiagnostic;
    vi.resetModules();
    await import('../../../src/modules/terrain');
    expect(globalThis.__residencyDiagnostic).toBeUndefined();
    window.history.replaceState({}, '', '/?mode=test');
    vi.resetModules();
    const terrain = await import('../../../src/modules/terrain'),
        cache = await import('../../../src/modules/tileCache'),
        { state } = await import('../../../src/modules/state');
    state.isProcessingTiles = false;
    const bridge = globalThis.__residencyDiagnostic;
    expect(bridge.schema).toBe(1);
    const before = cache.getTileCacheStats(),
        seen = bridge.snapshot();
    expect(seen.schema).toBe(1);
    expect(seen.cache).toEqual(cache.__residencyCache());
    expect(seen.active).toHaveLength(terrain.activeTiles.size);
    expect(seen.fading).toHaveLength(terrain.fadingOutTiles.size);
    expect(seen.workers.tasks).toBe(0);
    expect(seen.processing).toBe(false);
    expect(seen.profile.shadows).toBe(state.SHADOWS);
    expect(cache.getTileCacheStats()).toEqual(before);
});
