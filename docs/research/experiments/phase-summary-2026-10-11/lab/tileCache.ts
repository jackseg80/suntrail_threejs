// Test-only dependency double. The proposed source patch keeps the real import unchanged.
export interface TileCacheStats {
    entries: number;
    maxEntries: number;
    activeKeys: number;
    cachedActiveEntries: number;
    cachedInactiveEntries: number;
    cachedTextures: number;
    estimatedTextureBytes: number;
    pixelDataBytes: number;
    maxBackgroundPrefetchEntries: number;
}
export function getTileCacheStats(): TileCacheStats {
    return {
        entries: 0,
        maxEntries: 0,
        activeKeys: 0,
        cachedActiveEntries: 0,
        cachedInactiveEntries: 0,
        cachedTextures: 0,
        estimatedTextureBytes: 0,
        pixelDataBytes: 0,
        maxBackgroundPrefetchEntries: 0,
    };
}
