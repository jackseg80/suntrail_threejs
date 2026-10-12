import * as THREE from 'three';
import { state } from '../../../src/modules/state';
import * as cache from '../../../src/modules/tileCache';
import { residenceSnapshot } from '../normal-residency-local-2026-10-12/residency.mjs';
import { admitContentPair, bitmapReader } from './content.mjs';
const checks = [],
    check = (name, condition) => {
        checks.push({ name, passed: !!condition });
        if (!condition) throw Error(name);
    };
const variant = new URLSearchParams(location.search).get('variant');
const sourcePixels = new Uint8ClampedArray([
    10, 20, 30, 255, 40, 50, 60, 255, 70, 80, 90, 255, 100, 110, 120, 255,
]);
let bitmap;
const activeTiles = new Map(),
    fadingOutTiles = new Set();
try {
    bitmap = await createImageBitmap(new ImageData(sourcePixels, 2, 2), {
        premultiplyAlpha: 'none',
        colorSpaceConversion: 'none',
    });
    const elev = new THREE.Texture(bitmap),
        color = new THREE.Texture(bitmap),
        normal =
            variant === 'candidate'
                ? new THREE.DataTexture(
                      new Uint8Array(8).fill(127),
                      2,
                      2,
                      THREE.RGFormat
                  )
                : new THREE.Texture(bitmap);
    cache.disposeAllCachedTiles();
    activeTiles.clear();
    fadingOutTiles.clear();
    state.isProcessingTiles = false;
    const heightBytes = new Uint8ClampedArray(sourcePixels);
    cache.addToCache('visible', elev, heightBytes, color, null, normal);
    cache.addToCache('warm', elev, null, color, null, null);
    cache.markCacheKeyActive('visible');
    activeTiles.set('visible', {
        key: 'visible',
        cacheKey: 'visible',
        status: 'loaded',
        zoom: 14,
    });
    const snapshot = () =>
        residenceSnapshot({
            state,
            active: activeTiles,
            fading: fadingOutTiles,
            cache: () => cache.__residencyCache(),
            queue: () => ({
                loadKeys: [],
                buildKeys: [],
                loading: 0,
                processingLoad: false,
                processingBuild: false,
            }),
            workers: () => ({
                tasks: 0,
                pending: 0,
                inFlight: 0,
                dispatched: 0,
                busyWorkers: 0,
            }),
            prefetch: () => [],
        });
    const bridge = {
            snapshot,
            fingerprint: () => cache.__residencyContent(snapshot),
        },
        stats = cache.getTileCacheStats(),
        manifest = cache.__residencyCache();
    const fingerprint = await bridge.fingerprint();
    check(
        'assembled actual cache exposes the fingerprint function',
        typeof cache.__residencyContent === 'function'
    );
    check(
        'hashes active and inactive decoded rasters',
        fingerprint.entries.length === 2 &&
            fingerprint.entries.every(
                (e) =>
                    e.elev.method === 'bitmap-canvas-srgb-rgba' &&
                    e.color.method === 'bitmap-canvas-srgb-rgba'
            )
    );
    const expected = Array.from(
        new Uint8Array(await crypto.subtle.digest('SHA-256', sourcePixels)),
        (b) => b.toString(16).padStart(2, '0')
    ).join('');
    check(
        'decoded opaque RGBA hashes match source bytes',
        fingerprint.entries.every(
            (e) => e.elev.sha256 === expected && e.color.sha256 === expected
        )
    );
    check(
        'resident CPU heights hash separately',
        fingerprint.entries[0].pixelData.sha256 === expected
    );
    check(
        'does not restore purged inactive CPU heights',
        fingerprint.entries[1].pixelData === null &&
            cache.__residencyCache().entries[1].pixelDataBytes === 0
    );
    check(
        'deduplicates shared bitmap pixels',
        fingerprint.hashedResources === 2 && fingerprint.hashedBytes === 32
    );
    check(
        'original bitmap remains open',
        bitmap.width === 2 && bitmap.height === 2
    );
    check(
        'no stats or LRU mutation',
        JSON.stringify(stats) === JSON.stringify(cache.getTileCacheStats()) &&
            JSON.stringify(manifest) ===
                JSON.stringify(cache.__residencyCache())
    );
    const samples = [bridge.snapshot()];
    await new Promise((resolve) => setTimeout(resolve, 501));
    samples.push(bridge.snapshot());
    await new Promise((resolve) => setTimeout(resolve, 501));
    samples.push(bridge.snapshot());
    const self = admitContentPair(fingerprint, fingerprint, samples, samples);
    check(
        'stable content admits only input equality',
        self.contentMatched &&
            !self.memoryComparisonAdmitted &&
            !self.performanceAdmitted
    );
    const scratch = bitmapReader();
    scratch.read(bitmap);
    scratch.close();
    check('reader cleanup leaves original bitmap open', bitmap.width === 2);
    const bad = new THREE.Texture(
        await createImageBitmap(
            new ImageData(
                new Uint8ClampedArray(
                    sourcePixels.map((v, i) => (i === 0 ? v + 1 : v))
                ),
                2,
                2
            ),
            { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }
        )
    );
    cache.addToCache('warm', elev, null, bad, null, null);
    const changed = await bridge.fingerprint();
    check(
        'inactive raster change is reflected in its digest',
        changed.entries[1].color.sha256 !== fingerprint.entries[1].color.sha256
    );
    bad.image.close();
    window.contentProbe = {
        completed: true,
        variant,
        checks,
        fingerprint,
        samples,
        self,
        changedDigest: changed.entries[1].color.sha256,
        browserNativeMemoryMeasured: false,
    };
} catch (e) {
    window.contentProbe = {
        completed: false,
        variant,
        checks,
        error: e.stack ?? e.message,
    };
} finally {
    cache.disposeAllCachedTiles();
    activeTiles.clear();
    fadingOutTiles.clear();
    bitmap?.close();
}
