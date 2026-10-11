/**
 * SunTrail Tile Worker (v5.6.7)
 * Déportation du fetch et du décodage d'images avec support CacheStorage.
 * v5.6.7 : AbortController par task — fetch annulé dès que la tuile est disposée côté main.
 */

import {
    isMapTilerUrl,
    MapTilerBackoff,
    readTileFromWorkerCaches,
} from './tileWorkerCore';
import type {
    TileWorkerRequest,
    TileWorkerResourceTiming,
    TileWorkerResponse,
} from '../types/worker';
import { resampleParentElevation } from '../modules/elevationParentTile';
import { terrainNormalPixels } from './terrainNormals';
import { packTerrainNormalRG } from './terrainNormalPacking';

// v30 : synchronized avec tileLoader.ts pour support seeding
const CACHE_NAME = 'suntrail-tiles-v30';
const OFFLINE_CACHE_NAME = 'suntrail-offline-zones';
let _cacheStorage: Cache | null = null;
let _offlineCacheStorage: Cache | null = null;
async function getCache(): Promise<Cache> {
    if (!_cacheStorage) _cacheStorage = await caches.open(CACHE_NAME);
    return _cacheStorage;
}

async function getOfflineCache(): Promise<Cache> {
    if (!_offlineCacheStorage)
        _offlineCacheStorage = await caches.open(OFFLINE_CACHE_NAME);
    return _offlineCacheStorage;
}

/**
 * AbortControllers actifs par task ID.
 * Permet d'annuler les fetches HTTP en cours quand le main thread envoie { type:'cancel', id }.
 */
const activeControllers = new Map<number, AbortController>();

/**
 * Backoff global MapTiler 429 — protège le quota.
 * Après un 429, on bloque toutes les requêtes MapTiler pendant un délai croissant.
 */
const mapTilerBackoff = new MapTilerBackoff();

// ... (backoff functions unchanged)

self.onmessage = async (e: MessageEvent<TileWorkerRequest>) => {
    const {
        id,
        type,
        tileX,
        tileY,
        elevUrl,
        colorUrl,
        overlayUrl,
        isOffline,
        zoom,
        elevSourceZoom,
        elevationParentZoom,
        is2D,
        elevBlob,
        colorBlob,
        overlayBlob,
        useCompactNormalmap,
        useRGNormalTexture,
        blobSources,
        diagnostics,
    } = e.data;

    // --- ANNULATION ---
    if (type === 'cancel') {
        const ctrl = activeControllers.get(id);
        if (ctrl) ctrl.abort();
        activeControllers.delete(id);
        return;
    }

    // Créer un AbortController pour cette task — annulable via message 'cancel'
    const controller = new AbortController();
    activeControllers.set(id, controller);
    const { signal } = controller;

    try {
        const workerStartedAt = diagnostics ? performance.now() : 0;
        const results: TileWorkerResponse = {
            id,
            cacheHits: 0,
            networkRequests: 0,
        };
        const transferables: Transferable[] = [];

        // --- EXÉCUTION PARALLÈLE ---
        const [elevRes, colorRes, overlayRes] = await Promise.all([
            elevUrl || elevBlob
                ? fetchTile(
                      elevUrl ?? '',
                      isOffline,
                      signal,
                      elevBlob || undefined,
                      blobSources?.elevation,
                      diagnostics,
                      Boolean(elevUrl) && elevationParentZoom === undefined,
                  )
                : Promise.resolve(null),
            colorUrl
                ? fetchTile(
                      colorUrl,
                      isOffline,
                      signal,
                      colorBlob || undefined,
                      blobSources?.color,
                      diagnostics,
                  )
                : Promise.resolve(null),
            overlayUrl
                ? fetchTile(
                      overlayUrl,
                      isOffline,
                      signal,
                      overlayBlob || undefined,
                      blobSources?.overlay,
                      diagnostics,
                  )
                : Promise.resolve(null),
        ]);

        if (diagnostics) {
            results.resourceTimings = {};
            if (elevRes?.timing)
                results.resourceTimings.elevation = elevRes.timing;
            if (colorRes?.timing)
                results.resourceTimings.color = colorRes.timing;
            if (overlayRes?.timing)
                results.resourceTimings.overlay = overlayRes.timing;
        }

        // Si la task a été annulée pendant les fetches, ne pas répondre
        if (!activeControllers.has(id)) return;

        if (elevRes) {
            if (elevRes.forbidden) results.forbidden = true;
            if (elevRes.rateLimited) results.rateLimited = true;
            if (elevRes.networkError) results.networkError = true;
            if (elevRes.fromCache) results.cacheHits++;
            else results.networkRequests++;
            if (elevRes.bitmap) {
                const { width, height } = elevRes.bitmap;
                const canvas = new OffscreenCanvas(width, height);
                const ctx = canvas.getContext('2d', { alpha: false });
                if (ctx) {
                    ctx.drawImage(elevRes.bitmap, 0, 0);
                    const imageData = ctx.getImageData(0, 0, width, height);
                    let data = imageData.data;
                    let sampleParentHeight:
                        ((x: number, y: number) => number) | undefined;
                    if (elevationParentZoom !== undefined) {
                        const targetZoom = Math.min(zoom, 14);
                        const ratio = 2 ** (zoom - targetZoom);
                        const parentRaster = resampleParentElevation(
                            data,
                            width,
                            height,
                            targetZoom,
                            Math.floor((tileX ?? 0) / ratio),
                            Math.floor((tileY ?? 0) / ratio),
                            elevationParentZoom,
                        );
                        data = parentRaster.pixels;
                        sampleParentHeight = parentRaster.sampleHeight;
                        ctx.putImageData(
                            new ImageData(
                                new Uint8ClampedArray(data),
                                width,
                                height,
                            ),
                            0,
                            0,
                        );
                        results.elevBitmap = canvas.transferToImageBitmap();
                        elevRes.bitmap.close();
                    } else {
                        results.elevBitmap = elevRes.bitmap;
                    }
                    results.pixelData = data.buffer;
                    transferables.push(results.pixelData);

                    // --- GÉNÉRATION NORMAL MAP (Sautée en 2D pour économiser ~15% CPU) ---
                    if (!is2D) {
                        const sourceZ =
                            elevationParentZoom === undefined
                                ? elevSourceZoom || zoom || 14
                                : Math.min(zoom, 14);

                        // v5.40.18 : Optimisation mathématique — EARTH_CIRCUMFERENCE / 2^z
                        // v5.40.30 : Correction latitude pour précision des pentes hors équateur
                        const equatorTileSize = 40075016.686 / (1 << sourceZ);
                        let latFactor = 1.0;
                        if (tileY !== undefined) {
                            const n = Math.pow(2, zoom);
                            const latRad = Math.atan(
                                Math.sinh(
                                    Math.PI * (1 - (2 * (tileY + 0.5)) / n),
                                ),
                            );
                            latFactor = Math.cos(latRad);
                        }
                        const tileSizeMeters = equatorTileSize * latFactor;
                        const pixelSize = tileSizeMeters / width;
                        const normalStartedAt = diagnostics
                            ? performance.now()
                            : 0;
                        const normalData = terrainNormalPixels(
                            data,
                            width,
                            height,
                            pixelSize,
                            Boolean(useCompactNormalmap),
                            sampleParentHeight,
                        );
                        const normalComputeMs = diagnostics
                            ? performance.now() - normalStartedAt
                            : 0;
                        const representationStartedAt = diagnostics
                            ? performance.now()
                            : 0;
                        if (useRGNormalTexture && useCompactNormalmap) {
                            const normal = packTerrainNormalRG(
                                normalData,
                                width,
                                height,
                            );
                            results.normalPixels = {
                                data: normal.buffer,
                                width,
                                height,
                            };
                            transferables.push(normal.buffer);
                        } else {
                            const nCanvas = new OffscreenCanvas(width, height);
                            const nCtx = nCanvas.getContext('2d');
                            if (nCtx) {
                                nCtx.putImageData(
                                    new ImageData(normalData, width, height),
                                    0,
                                    0,
                                );
                                const normalBitmap =
                                    nCanvas.transferToImageBitmap();
                                results.normalBitmap = normalBitmap;
                                transferables.push(normalBitmap);
                            }
                        }
                        if (diagnostics)
                            results.normalTimings = {
                                computeMs: normalComputeMs,
                                representationMs:
                                    performance.now() - representationStartedAt,
                            };
                    }
                } else if (elevationParentZoom !== undefined) {
                    throw new Error('Canvas unavailable for parent elevation');
                }
                if (results.elevBitmap) transferables.push(results.elevBitmap);
            }
        }

        if (colorRes) {
            if (colorRes.forbidden) results.forbidden = true;
            if (colorRes.rateLimited) results.rateLimited = true;
            if (colorRes.networkError) results.networkError = true;
            if (colorRes.fromCache) results.cacheHits++;
            else results.networkRequests++;
            if (colorRes.bitmap) {
                results.colorBitmap = colorRes.bitmap;
                transferables.push(colorRes.bitmap);
            }
        }

        if (overlayRes) {
            if (overlayRes.forbidden) results.forbidden = true;
            if (overlayRes.rateLimited) results.rateLimited = true;
            if (overlayRes.networkError) results.networkError = true;
            if (overlayRes.fromCache) results.cacheHits++;
            else results.networkRequests++;
            if (overlayRes.bitmap) {
                results.overlayBitmap = overlayRes.bitmap;
                transferables.push(overlayRes.bitmap);
            }
        }

        if (diagnostics)
            results.workerDurationMs = performance.now() - workerStartedAt;
        (self as any).postMessage(results, transferables);
    } catch (err: any) {
        // AbortError = annulation normale, ne pas signaler comme erreur
        if (err.name !== 'AbortError')
            self.postMessage({ id, error: err.message });
    } finally {
        activeControllers.delete(id);
    }
};

async function fetchTile(
    url: string,
    isOffline: boolean,
    signal?: AbortSignal,
    providedBlob?: Blob,
    providedSource?: TileWorkerResourceTiming['source'],
    diagnostics: boolean = false,
    cacheProvidedBlob: boolean = true,
): Promise<{
    bitmap: ImageBitmap | null;
    fromCache: boolean;
    forbidden?: boolean;
    rateLimited?: boolean;
    networkError?: boolean;
    timing?: TileWorkerResourceTiming;
} | null> {
    const startedAt = diagnostics ? performance.now() : 0;
    try {
        const cacheStartedAt = diagnostics ? performance.now() : 0;
        const [offlineCache, cache] = await Promise.all([
            getOfflineCache(),
            getCache(),
        ]);
        const cacheOpenMs = diagnostics
            ? performance.now() - cacheStartedAt
            : 0;

        // 1. Priorité au Blob fourni (seeding direct via postMessage)
        if (providedBlob) {
            // v5.29.35 : On l'injecte dans le cache worker pour les futurs accès standards (fetch)
            if (cacheProvidedBlob && providedSource !== 'offline-cache')
                cache.put(url, new Response(providedBlob.slice()));
            const decodeStartedAt = diagnostics ? performance.now() : 0;
            const bitmap = await createImageBitmap(providedBlob, {
                colorSpaceConversion: 'none',
            });
            return {
                bitmap,
                fromCache: true,
                timing: diagnostics
                    ? {
                          source: providedSource ?? 'navigation-cache',
                          durationMs: performance.now() - startedAt,
                          sizeBytes: providedBlob.size,
                          cacheLookupMs: cacheOpenMs,
                          decodeMs: performance.now() - decodeStartedAt,
                      }
                    : undefined,
            };
        }

        const lookupStartedAt = diagnostics ? performance.now() : 0;
        const cached = await readTileFromWorkerCaches(url, offlineCache, cache);
        const cacheLookupMs = diagnostics
            ? cacheOpenMs + performance.now() - lookupStartedAt
            : 0;
        if (cached) {
            const decodeStartedAt = diagnostics ? performance.now() : 0;
            const bitmap = await createImageBitmap(cached.blob, {
                colorSpaceConversion: 'none',
            });
            return {
                bitmap,
                fromCache: true,
                timing: diagnostics
                    ? {
                          source: cached.source,
                          durationMs: performance.now() - startedAt,
                          sizeBytes: cached.blob.size,
                          cacheLookupMs,
                          decodeMs: performance.now() - decodeStartedAt,
                      }
                    : undefined,
            };
        }
        if (isOffline) return null;
        // Backoff MapTiler : skip les requêtes pendant la période de cooldown
        if (isMapTilerUrl(url) && mapTilerBackoff.isActive()) {
            return { bitmap: null, fromCache: false, rateLimited: true };
        }
        const networkStartedAt = diagnostics ? performance.now() : 0;
        const response = await fetch(url, {
            mode: 'cors',
            referrerPolicy: 'same-origin',
            signal,
        });
        if (response.status === 403)
            return { bitmap: null, fromCache: false, forbidden: true };
        if (response.status === 429) {
            mapTilerBackoff.trigger();
            return { bitmap: null, fromCache: false, rateLimited: true };
        }
        if (!response.ok) return null;
        // Requête MapTiler réussie → reset le backoff
        if (isMapTilerUrl(url)) mapTilerBackoff.reset();
        const responseReceivedAt = diagnostics ? performance.now() : 0;
        const blob = await response.blob();
        const blobReadAt = diagnostics ? performance.now() : 0;
        cache.put(url, new Response(blob.slice()));
        const decodeStartedAt = diagnostics ? performance.now() : 0;
        const bitmap = await createImageBitmap(blob, {
            colorSpaceConversion: 'none',
        });
        return {
            bitmap,
            fromCache: false,
            timing: diagnostics
                ? {
                      source: 'network',
                      durationMs: performance.now() - startedAt,
                      sizeBytes: blob.size,
                      cacheLookupMs,
                      networkMs: responseReceivedAt - networkStartedAt,
                      readMs: blobReadAt - responseReceivedAt,
                      decodeMs: performance.now() - decodeStartedAt,
                  }
                : undefined,
        };
    } catch (e: any) {
        if (e.name === 'AbortError') throw e; // Propager pour que le handler principal sorte proprement
        return {
            bitmap: null,
            fromCache: false,
            networkError: true,
            timing: diagnostics
                ? {
                      source: 'error',
                      durationMs: performance.now() - startedAt,
                  }
                : undefined,
        };
    }
}
