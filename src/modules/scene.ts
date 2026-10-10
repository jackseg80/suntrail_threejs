import * as THREE from 'three';
import Stats from 'three/examples/jsm/libs/stats.module.js';
import { state, saveLastView } from './state';
import { eventBus } from './eventBus';
import { updateSunPosition } from './sun';
import { getAltitudeAt, resetAnalysisCache } from './analysis';
import {
    loadTerrain,
    updateVisibleTiles,
    repositionAllTiles,
    animateTiles,
    resetTerrain,
    autoSelectMapSource,
    terrainUniforms,
    prefetchAdjacentLODs,
    refreshTracks,
} from './terrain';
import { sharedFrustum } from './terrain';
import { disposeAllCachedTiles } from './tileCache';
import { disposeAllGeometries } from './geometryCache';
import {
    EARTH_CIRCUMFERENCE,
    lngLatToTile,
    worldToLngLat,
    clampTargetToBounds,
    haversineDistance,
    getPow2,
} from './geo';
import { throttle, debounce } from './utils';
import { showToast } from './toast';
import { i18n } from '../i18n/I18nService';
import { getViewportBBox } from './ZoneSelector';
import { initVegetationResources } from './vegetation';
import {
    initWeatherSystem,
    updateWeatherSystem,
    tickWeatherTime,
    fetchWeather,
    disposeWeatherSystem,
} from './weather';
import {
    initCompass,
    disposeCompass,
    renderCompass,
    updateCompassAnimation,
    isCompassAnimating,
} from './compass';
import { centerOnUser } from './location';
import { getCameraTiltLimit } from './cameraTilt';
import { initTouchControls } from './touchControls';
import {
    initCamera,
    initControls,
    flyTo,
    onWindowResize,
} from './cameraManager';
import { isFeatureEnabled } from './featureFlags';
import { checkPerformanceThrottle } from './performance';
import { resetAutoHideTimer } from './ui/autoHide';
import {
    initEnvironment,
    updateEnvironment,
    createGroundPlane,
    disposeEnvironment,
} from './environment';

export { flyTo };

// Handler de visibilité : suspend le GPU quand l'app passe en arrière-plan (v5.11)
let visibilityChangeHandler: (() => void) | null = null;
let sceneResumeHandler: (() => void) | null = null;
let sceneResizeHandler: (() => void) | null = null;
let tileDiagnosticPanHandler: ((event: Event) => void) | null = null;
let renderWatchdogId: number | null = null;
let contextRecoveryTimeout: number | null = null;

/** Réveille explicitement le rendu après une mutation de caméra hors interaction. */
export function requestSceneRender(): void {
    sceneResumeHandler?.();
}

eventBus.on('sceneRenderRequested', requestSceneRender);

// v5.40.18 : Objets statiques partagés pour éviter le Garbage Collection (Zero-Allocation Pattern)
const _sharedMatrix = new THREE.Matrix4();

// Ground plane — empêche le vide blanc quand la caméra voit sous le terrain au tilt max
let groundPlane: THREE.Mesh | null = null;

/**
 * Force une mise à jour immédiate du LOD (v5.28.25).
 * Ignore le throttle de 800ms pour éviter la "bouillie de pixels" après un flyTo.
 */
export function forceImmediateLODUpdate(): void {
    if (!state.camera || !state.controls) return;

    const dx = state.controls.target.x;
    const dz = state.controls.target.z;
    const dist = computeEffectiveDistance();

    const targetZoom = computeTargetZoom(dist);
    if (targetZoom !== state.ZOOM) {
        state.ZOOM = targetZoom;
    }

    const gpsCenter = worldToLngLat(dx, dz, state.originTile);
    autoSelectMapSource(gpsCenter.lat, gpsCenter.lon);

    void updateVisibleTiles(gpsCenter.lat, gpsCenter.lon, dist, dx, dz, true);
}

// Références pour le nettoyage des listeners (v5.28.25)
let currentThrottledUpdate: (() => void) | null = null;
let currentThrottledSunUpdate: (() => void) | null = null;

export async function disposeScene(): Promise<void> {
    if (state.controls) {
        if (currentThrottledUpdate)
            state.controls.removeEventListener(
                'change',
                currentThrottledUpdate
            );
        if (currentThrottledSunUpdate)
            state.controls.removeEventListener(
                'change',
                currentThrottledSunUpdate
            );
    }

    resetTerrain();
    disposeAllCachedTiles();
    disposeAllGeometries();
    resetAnalysisCache();
    if (state.renderer) {
        state.renderer.setAnimationLoop(null);
        state.renderer.dispose();
        state.renderer.domElement.remove();
        state.renderer = null;
    }
    disposeCompass();
    disposeWeatherSystem();
    disposeEnvironment();
    if (state.camera) {
        if (state.scene) state.scene.remove(state.camera);
        state.camera = null;
    }
    if (state.controls) {
        state.controls.dispose();
        state.controls = null;
    }
    if (groundPlane) {
        groundPlane.geometry.dispose();
        (groundPlane.material as THREE.MeshBasicMaterial).dispose();
        groundPlane = null;
    }
    if (state.stats?.dom) {
        state.stats.dom.remove();
        state.stats = null;
    }
    if (state.scene) state.scene.clear();
    state.scene = null;
    if (visibilityChangeHandler) {
        document.removeEventListener(
            'visibilitychange',
            visibilityChangeHandler
        );
        visibilityChangeHandler = null;
    }
    sceneResumeHandler = null;
    if (renderWatchdogId !== null) {
        window.clearInterval(renderWatchdogId);
        renderWatchdogId = null;
    }
    if (contextRecoveryTimeout !== null) {
        window.clearTimeout(contextRecoveryTimeout);
        contextRecoveryTimeout = null;
    }
    if (sceneResizeHandler) {
        window.removeEventListener('resize', sceneResizeHandler);
        sceneResizeHandler = null;
    }
    if (tileDiagnosticPanHandler) {
        window.removeEventListener(
            'suntrail:tileDiagnosticPan',
            tileDiagnosticPanHandler
        );
        tileDiagnosticPanHandler = null;
    }

    currentThrottledUpdate = null;
    currentThrottledSunUpdate = null;
}

function getIdealZoom(dist: number, currentZoom: number): number {
    const boost =
        state.MAP_SOURCE === 'satellite'
            ? 2.0
            : state.MAP_SOURCE === 'swisstopo'
              ? 1.0
              : 1.2;

    let effectiveDist = dist;
    if (state.controls && !state.IS_2D_MODE) {
        const polar = state.controls.getPolarAngle();
        const tiltFactor = Math.max(0, (polar - 0.6) * 0.5);
        effectiveDist *= 1.0 + tiltFactor;
    }

    const getThresh = (base: number, z: number) => {
        if (currentZoom === z) return base * 1.1;
        return base;
    };

    if (effectiveDist < getThresh(800 * boost, 18)) return 18;
    if (effectiveDist < getThresh(1800 * boost, 17)) return 17;
    if (effectiveDist < getThresh(4000 * boost, 16)) return 16;
    if (effectiveDist < getThresh(9000 * boost, 15)) return 15;
    if (effectiveDist < getThresh(22000, 14)) return 14;
    if (effectiveDist < getThresh(45000, 13)) return 13;
    if (effectiveDist < getThresh(90000, 12)) return 12;
    if (effectiveDist < getThresh(180000, 11)) return 11;
    if (effectiveDist < getThresh(350000, 10)) return 10;
    if (effectiveDist < getThresh(700000, 9)) return 9;
    if (effectiveDist < getThresh(1200000, 8)) return 8;
    if (effectiveDist < getThresh(2000000, 7)) return 7;
    if (effectiveDist < getThresh(3200000, 6)) return 6;
    return 5;
}

function computeEffectiveDistance(): number {
    if (!state.controls || !state.camera) return 45000;
    const rawDist = state.camera.position.distanceTo(state.controls.target);
    const cameraGroundH = state.IS_2D_MODE
        ? 0
        : getAltitudeAt(state.camera.position.x, state.camera.position.z);
    const heightAboveGround = Math.max(
        45,
        state.camera.position.y - cameraGroundH
    );
    if (state.IS_2D_MODE) return heightAboveGround;
    const polar = state.controls.getPolarAngle();
    const tiltBlend = THREE.MathUtils.clamp(polar / 1.2, 0, 1);
    return THREE.MathUtils.lerp(heightAboveGround, rawDist, tiltBlend * 0.5);
}

function computeTargetZoom(dist: number, announceLimit = false): number {
    const idealZoom = getIdealZoom(dist, state.ZOOM);
    const hasHighDetail = isFeatureEnabled('lod_high');
    const effectiveMaxZoom = hasHighDetail
        ? state.MAX_ALLOWED_ZOOM || 18
        : Math.min(state.MAX_ALLOWED_ZOOM || 18, 14);
    const isLimited = !hasHighDetail && idealZoom > effectiveMaxZoom;
    const enteredLimitedZoom = isLimited && !state.isMapDetailLimited;
    if (state.isMapDetailLimited !== isLimited) {
        state.isMapDetailLimited = isLimited;
    }
    if (enteredLimitedZoom && announceLimit) {
        showToast(i18n.t('upsell.lod'), 10000);
    }
    return Math.min(idealZoom, effectiveMaxZoom);
}

export async function initScene(): Promise<void> {
    await disposeScene();
    const container = document.getElementById('canvas-container');
    if (!container) return;

    state.originTile = lngLatToTile(
        state.TARGET_LON,
        state.TARGET_LAT,
        state.ZOOM
    );
    state.scene = new THREE.Scene();

    // v5.40.19 : Isolation de l'environnement (Sky, Fog, Lights)
    initEnvironment(state.scene);

    const isMobile =
        window.innerWidth <= 768 || /Mobi|Android/i.test(navigator.userAgent);
    const useAntialias = !isMobile && state.PERFORMANCE_PRESET !== 'eco';

    state.renderer = new THREE.WebGLRenderer({
        antialias: useAntialias,
        logarithmicDepthBuffer: true,
        alpha: true,
    });
    state.renderer.setSize(window.innerWidth, window.innerHeight, false);
    state.renderer.setPixelRatio(state.PIXEL_RATIO_LIMIT);
    state.renderer.shadowMap.enabled = state.SHADOWS && !state.IS_2D_MODE;
    state.renderer.shadowMap.type = THREE.PCFShadowMap;
    state.renderer.toneMapping = THREE.NoToneMapping;
    container.appendChild(state.renderer.domElement);

    state.renderer.domElement.addEventListener(
        'webglcontextlost',
        (event) => {
            event.preventDefault();
            console.error('[WebGL] Contexte perdu !');
            showToast(i18n.t('common.errorWebglLost'), 5000);
            if (contextRecoveryTimeout !== null) {
                window.clearTimeout(contextRecoveryTimeout);
            }
            contextRecoveryTimeout = window.setTimeout(
                () => window.location.reload(),
                3000
            );
        },
        false
    );
    state.renderer.domElement.addEventListener(
        'webglcontextrestored',
        () => {
            if (contextRecoveryTimeout !== null) {
                window.clearTimeout(contextRecoveryTimeout);
                contextRecoveryTimeout = null;
            }
            requestSceneRender();
        },
        false
    );

    state.renderer.domElement.setAttribute('role', 'img');
    state.renderer.domElement.setAttribute(
        'aria-label',
        i18n.t('a11y.canvas3d')
    );

    state.stats = new Stats();
    container.appendChild(state.stats.dom);
    state.stats.dom.style.top = '80px';
    state.stats.dom.style.display = 'none';
    state.vramPanel?.setVisible(state.SHOW_STATS);

    initCompass();

    groundPlane = createGroundPlane();
    state.scene.add(groundPlane);

    initCamera();
    initControls(state.camera!, state.renderer.domElement);

    tileDiagnosticPanHandler = (event: Event) => {
        if (
            document.documentElement.dataset.tileDiagnostics !== 'enabled' ||
            !state.camera ||
            !state.controls
        )
            return;
        const detail = (
            event as CustomEvent<{
                axis?: 'x' | 'z';
                direction?: number;
            }>
        ).detail;
        if (
            (detail?.axis !== 'x' && detail?.axis !== 'z') ||
            (detail.direction !== 1 && detail.direction !== -1)
        )
            return;
        const step = (EARTH_CIRCUMFERENCE / getPow2(state.ZOOM)) * 3;
        state.camera.position[detail.axis] += step * detail.direction;
        state.controls.target[detail.axis] += step * detail.direction;
        state.controls.update();
        forceImmediateLODUpdate();
        requestSceneRender();
    };
    window.addEventListener(
        'suntrail:tileDiagnosticPan',
        tileDiagnosticPanHandler
    );

    let wheelHideTimer: ReturnType<typeof setTimeout> | null = null;
    let hideOnMoveTimer: ReturnType<typeof setTimeout> | null = null;

    state.controls!.addEventListener('start', () => {
        state.isUserInteracting = true;
        if (state.HIDE_UI_ON_MOVE) {
            if (hideOnMoveTimer) clearTimeout(hideOnMoveTimer);
            hideOnMoveTimer = setTimeout(() => {
                document.body.classList.add('ui-moving');
            }, 200);
        }
        if (isMobile && state.renderer) {
            if (dprRestoreTimer) {
                clearTimeout(dprRestoreTimer);
                dprRestoreTimer = null;
            }
            state.renderer.setPixelRatio(1.0);
        }
    });
    state.controls!.addEventListener('end', () => {
        state.isUserInteracting = false;
        lastInteractionTime = performance.now();
        if (state.HIDE_UI_ON_MOVE) {
            if (hideOnMoveTimer) {
                clearTimeout(hideOnMoveTimer);
                hideOnMoveTimer = null;
            }
            document.body.classList.remove('ui-moving');
            resetAutoHideTimer();
        }

        if (state.camera && state.controls) {
            const dx = state.controls.target.x,
                dz = state.controls.target.z;
            const dist = computeEffectiveDistance();
            const targetZoom = computeTargetZoom(dist);

            if (targetZoom !== state.ZOOM) {
                state.ZOOM = targetZoom;
                void refreshTracks();
            }

            void updateVisibleTiles(
                state.TARGET_LAT,
                state.TARGET_LON,
                dist,
                dx,
                dz,
                true
            );
        }

        if (isMobile && state.renderer) {
            dprRestoreTimer = setTimeout(() => {
                if (state.renderer)
                    state.renderer.setPixelRatio(state.PIXEL_RATIO_LIMIT);
                dprRestoreTimer = null;
            }, 200);
        }
    });

    initTouchControls(
        state.camera!,
        state.controls!,
        state.renderer.domElement,
        () => {
            state.isUserInteracting = true;
            if (state.HIDE_UI_ON_MOVE) {
                if (hideOnMoveTimer) clearTimeout(hideOnMoveTimer);
                hideOnMoveTimer = setTimeout(() => {
                    document.body.classList.add('ui-moving');
                }, 200);
            }
        },
        () => {
            state.isUserInteracting = false;
            lastInteractionTime = performance.now();
            if (state.HIDE_UI_ON_MOVE) {
                if (hideOnMoveTimer) {
                    clearTimeout(hideOnMoveTimer);
                    hideOnMoveTimer = null;
                }
                document.body.classList.remove('ui-moving');
                resetAutoHideTimer();
            }
        }
    );
    state.renderer.domElement.addEventListener('wheel', () => {
        if (!state.HIDE_UI_ON_MOVE) return;
        document.body.classList.add('ui-moving');
        if (wheelHideTimer) clearTimeout(wheelHideTimer);
        wheelHideTimer = setTimeout(() => {
            document.body.classList.remove('ui-moving');
            resetAutoHideTimer();
            wheelHideTimer = null;
        }, 250);
    });

    let lastRecenterTime = 0;

    const debouncedFetchWeather = debounce((lat: number, lon: number) => {
        state.lastWeatherLat = lat;
        state.lastWeatherLon = lon;
        fetchWeather(lat, lon);
    }, 1000);

    const throttledUpdate = throttle(() => {
        if (!state.controls || !state.camera) return;

        const clamped = clampTargetToBounds(
            state.controls.target.x,
            state.controls.target.z,
            state.originTile
        );
        if (
            clamped.x !== state.controls.target.x ||
            clamped.z !== state.controls.target.z
        ) {
            const cdx = clamped.x - state.controls.target.x;
            const cdz = clamped.z - state.controls.target.z;
            state.controls.target.x = clamped.x;
            state.controls.target.z = clamped.z;
            state.camera.position.x += cdx;
            state.camera.position.z += cdz;
        }

        const dx = state.controls.target.x,
            dz = state.controls.target.z;
        const dist = computeEffectiveDistance();

        const targetZoom = computeTargetZoom(dist, true);

        const newZoom = targetZoom;

        const currentZoom = state.ZOOM;
        if (newZoom !== state.ZOOM) {
            state.ZOOM = newZoom;
            lastPrefetchTime = 0;
            void refreshTracks();
        }

        const gpsCenter = worldToLngLat(dx, dz, state.originTile);
        autoSelectMapSource(gpsCenter.lat, gpsCenter.lon);

        const distToLastWeather = haversineDistance(
            gpsCenter.lat,
            gpsCenter.lon,
            state.lastWeatherLat,
            state.lastWeatherLon
        );
        if (distToLastWeather > 3)
            debouncedFetchWeather(gpsCenter.lat, gpsCenter.lon);

        const distFromOrigin = Math.sqrt(dx * dx + dz * dz);

        if (distFromOrigin > 35000) {
            const timeSinceLast = Date.now() - lastRecenterTime;
            if (
                state.ZOOM >= 12 &&
                !state.isUserInteracting &&
                !state.isFlyingTo &&
                newZoom === currentZoom &&
                timeSinceLast > 5000
            ) {
                const newTile = lngLatToTile(
                    gpsCenter.lon,
                    gpsCenter.lat,
                    state.originTile.z
                );
                if (!isNaN(newTile.x) && !isNaN(newTile.y)) {
                    const unit = 1.0 / getPow2(state.originTile.z);
                    const oldXN = (state.originTile.x + 0.5) * unit;
                    const oldYN = (state.originTile.y + 0.5) * unit;
                    const newXN = (newTile.x + 0.5) * unit;
                    const newYN = (newTile.y + 0.5) * unit;
                    const offsetX = (oldXN - newXN) * EARTH_CIRCUMFERENCE;
                    const offsetZ = (oldYN - newYN) * EARTH_CIRCUMFERENCE;

                    if (
                        Math.abs(offsetX) < 250000 &&
                        Math.abs(offsetZ) < 250000
                    ) {
                        state.originTile = newTile;
                        lastRecenterTime = Date.now();
                        state.camera!.position.x += offsetX;
                        state.camera!.position.z += offsetZ;
                        state.controls!.target.x += offsetX;
                        state.controls!.target.z += offsetZ;

                        if (state.sunLight) {
                            state.sunLight.position.x += offsetX;
                            state.sunLight.position.z += offsetZ;
                            state.sunLight.target.position.x += offsetX;
                            state.sunLight.target.position.z += offsetZ;
                            state.sunLight.target.updateMatrixWorld();
                        }

                        if (groundPlane) {
                            groundPlane.position.x += offsetX;
                            groundPlane.position.z += offsetZ;
                        }

                        if (state.userMarker) {
                            state.userMarker.position.x += offsetX;
                            state.userMarker.position.z += offsetZ;
                        }

                        state.gpxLayers.forEach((layer) => {
                            if (layer.mesh)
                                layer.mesh.geometry.translate(
                                    offsetX,
                                    0,
                                    offsetZ
                                );
                            layer.points.forEach((p) => {
                                p.x += offsetX;
                                p.z += offsetZ;
                            });
                        });

                        if (state.recordedMesh) {
                            state.recordedMesh.geometry.translate(
                                offsetX,
                                0,
                                offsetZ
                            );
                        }

                        if (state.hasLastClicked) {
                            state.lastClickedCoords.x += offsetX;
                            state.lastClickedCoords.z += offsetZ;
                        }
                        if (state.clickMarker) {
                            state.clickMarker.position.x += offsetX;
                            state.clickMarker.position.z += offsetZ;
                        }

                        state.controls!.update();
                        repositionAllTiles();
                        state.lastWeatherLat = gpsCenter.lat;
                        state.lastWeatherLon = gpsCenter.lon;
                        fetchWeather(gpsCenter.lat, gpsCenter.lon);
                    }
                }
            }
        }
        updateVisibleTiles(
            state.TARGET_LAT,
            state.TARGET_LON,
            dist,
            state.controls!.target.x,
            state.controls!.target.z
        );
    }, 50);

    currentThrottledUpdate = throttledUpdate;
    state.controls!.addEventListener('change', currentThrottledUpdate);

    const throttledSunUpdate = throttle(() => {
        const mins = state.simDate.getHours() * 60 + state.simDate.getMinutes();
        updateSunPosition(mins);
    }, 1000);
    currentThrottledSunUpdate = throttledSunUpdate;
    state.controls!.addEventListener('change', currentThrottledSunUpdate);

    initVegetationResources();
    initWeatherSystem(state.scene);

    eventBus.on(
        'flyTo',
        ({ worldX, worldZ, targetElevation, targetDistance }) => {
            flyTo(worldX, worldZ, targetElevation, targetDistance);
        }
    );

    state.lastWeatherLat = state.TARGET_LAT;
    state.lastWeatherLon = state.TARGET_LON;
    fetchWeather(state.TARGET_LAT, state.TARGET_LON);

    const initialMins =
        state.simDate.getHours() * 60 + state.simDate.getMinutes();
    updateSunPosition(initialMins);

    const clock = new THREE.Clock();
    let tileAnimationDelta = 0;
    let lastRenderTime = 0;
    // Sur Android WebView, un resize peut invalider le framebuffer alors que la boucle de rendu
    // économe n'a aucune autre raison de peindre. Réarmer explicitement la scène évite le canvas
    // noir après rotation portrait/paysage, sans attendre un geste utilisateur.
    sceneResizeHandler = () => {
        onWindowResize();
        // Le nouveau frustum peut révéler des zones qui n'étaient pas visibles
        // dans l'orientation précédente. Une rotation ne déclenche aucun
        // événement `change` de MapControls : sans cette mise à jour, ces tuiles
        // ne sont demandées qu'au premier geste et le fond reste blanc entre-temps.
        // Le throttling normal et la file de chargement restent inchangés.
        throttledUpdate();
        requestSceneRender();
    };
    window.addEventListener('resize', sceneResizeHandler);

    let needsInitialRender = 20;
    let tilesFading = true;
    let lastInteractionTime = 0;
    let prevWasFlyingTo = false;

    let fpsFrameCount = 0;
    let fpsLastTime = performance.now();
    let fpsHadDemandLimitedFrames = false;

    const WATER_THROTTLE_MS = 50;
    let waterTimeAccum = 0;

    const WEATHER_THROTTLE_MS = 50;
    let weatherTimeAccum = 0;
    let weatherAccumDelta = 0;
    let weatherWasActive = false;

    let dprRestoreTimer: ReturnType<typeof setTimeout> | null = null;

    let lastPrefetchTime = 0;
    let lastCompassTime = 0;
    let lastInteracting = false;
    // Animation solaire : timer indépendant du frame-rate pour une progression constante
    let lastSunAnimTime = 0;
    let sunAnimFractMins = 0;

    let autoTiltManualLimit: number | null = null;
    let autoTiltPending = false;

    function updateAutoTilt(distToTarget: number): boolean {
        autoTiltManualLimit = null;
        if (!state.controls) return false;

        const targetH =
            state.ZOOM >= 14 && !state.IS_2D_MODE
                ? getAltitudeAt(
                      state.controls.target.x,
                      state.controls.target.z
                  )
                : 0;
        const tiltCap = getCameraTiltLimit(state.ZOOM, targetH);

        const interacting = state.isUserInteracting;
        const currentTilt = state.controls.getPolarAngle();
        if (state.isFlyingTo) return false;

        if (state.IS_2D_MODE || state.ZOOM <= 10) {
            if (state.isTiltTransitioning && currentTilt > 0.005) {
                const newTilt = THREE.MathUtils.lerp(currentTilt, 0, 0.06);
                state.controls.minPolarAngle = 0;
                state.controls.maxPolarAngle = Math.max(0, newTilt);
                return true;
            } else {
                state.controls.minPolarAngle = 0;
                state.controls.maxPolarAngle = 0;
                if (state.isTiltTransitioning)
                    state.isTiltTransitioning = false;
                return false;
            }
        } else if (interacting) {
            // Manual navigation owns the camera as soon as a gesture starts.
            state.isTiltTransitioning = false;
            state.controls.minPolarAngle = 0.05;
            state.controls.maxPolarAngle = tiltCap;
            return false;
        } else if (state.isTiltTransitioning) {
            autoTiltManualLimit = tiltCap;
            const desiredTilt = THREE.MathUtils.clamp(
                Math.max(tiltCap * 0.85, 0.5),
                0.05,
                tiltCap
            );
            if (Math.abs(currentTilt - desiredTilt) > 0.01) {
                const newTilt = THREE.MathUtils.lerp(
                    currentTilt,
                    desiredTilt,
                    0.07
                );
                // Clamp to the interpolated angle. A band containing the
                // current angle leaves MapControls stationary indefinitely.
                const nextTilt = THREE.MathUtils.clamp(newTilt, 0.05, tiltCap);
                state.controls.minPolarAngle = nextTilt;
                state.controls.maxPolarAngle = nextTilt;
                return true;
            } else {
                state.isTiltTransitioning = false;
                state.controls.minPolarAngle = desiredTilt;
                state.controls.maxPolarAngle = desiredTilt;
                return true;
            }
        } else {
            autoTiltManualLimit = tiltCap;
            const hFactor = THREE.MathUtils.clamp(
                (distToTarget - 2000) / 100000,
                0,
                1
            );
            let desiredTilt = THREE.MathUtils.lerp(
                tiltCap * 0.95,
                0.05,
                Math.pow(hFactor, 0.4)
            );
            if (state.ZOOM <= 11)
                desiredTilt = Math.min(desiredTilt, tiltCap * 0.9);
            if (Math.abs(currentTilt - desiredTilt) > 0.005) {
                const newTilt = THREE.MathUtils.lerp(
                    currentTilt,
                    desiredTilt,
                    0.02
                );
                const nextTilt = THREE.MathUtils.clamp(newTilt, 0.05, tiltCap);
                state.controls.minPolarAngle = nextTilt;
                state.controls.maxPolarAngle = nextTilt;
                return true;
            }
            // Finish once at the target, then stop requesting idle renders.
            // The interaction branch restores the manual range before updates.
            state.controls.minPolarAngle = desiredTilt;
            state.controls.maxPolarAngle = desiredTilt;
            return Math.abs(currentTilt - desiredTilt) > 0.000001;
        }
    }

    function releaseAutoTiltConstraints(): void {
        if (autoTiltManualLimit !== null && state.controls) {
            // The temporary clamp belongs to this one update; gestures and
            // other camera owners retain the ordinary range between frames.
            state.controls.minPolarAngle = 0.05;
            state.controls.maxPolarAngle = autoTiltManualLimit;
        }
        autoTiltManualLimit = null;
    }

    function updateTerrainPhysics(interacting: boolean): void {
        if (!state.camera || !state.controls) return;
        const groundH = state.IS_2D_MODE
            ? 0
            : getAltitudeAt(state.camera.position.x, state.camera.position.z);
        if (!state.isFlyingTo && !state.isFollowingUser) {
            const targetGroundH = state.IS_2D_MODE
                ? 0
                : getAltitudeAt(
                      state.controls.target.x,
                      state.controls.target.z
                  );
            const diff = targetGroundH - state.controls.target.y;
            if (Math.abs(diff) > 0.1) {
                const trackLerp = interacting ? 0.08 : 0.03;
                const yDelta = diff * trackLerp;
                state.controls.target.y += yDelta;
                state.camera.position.y += yDelta;
            }
        }
        if (state.camera.position.y < groundH + 45) {
            state.camera.position.y = THREE.MathUtils.lerp(
                state.camera.position.y,
                groundH + 45,
                0.2
            );
            state.controls.update();
        }
        state.controls.minDistance = Math.max(100, groundH * 0.1);
    }

    const renderLoopFn = () => {
        if (!state.renderer || !state.camera || !state.scene || !state.controls)
            return;

        const now = performance.now();
        const delta = clock.getDelta();
        tileAnimationDelta += delta;

        waterTimeAccum += delta * 1000;
        const waterFrameDue = waterTimeAccum >= WATER_THROTTLE_MS;
        if (waterFrameDue)
            waterTimeAccum = Math.max(0, waterTimeAccum - WATER_THROTTLE_MS);

        weatherTimeAccum += delta * 1000;
        weatherAccumDelta += delta;
        const weatherFrameDue = weatherTimeAccum >= WEATHER_THROTTLE_MS;
        if (weatherFrameDue)
            weatherTimeAccum = Math.max(
                0,
                weatherTimeAccum - WEATHER_THROTTLE_MS
            );

        tickWeatherTime(delta);

        if (
            isMobile &&
            state.PERFORMANCE_PRESET !== 'ultra' &&
            now - lastRenderTime < 16.0
        )
            return;
        if (state.isFollowingUser && now - lastRenderTime < 33) return;

        // Grace period : évite le throttle idle immédiatement après la fin d'un flyTo
        if (prevWasFlyingTo && !state.isFlyingTo) {
            lastInteractionTime = now;
        }
        prevWasFlyingTo = state.isFlyingTo;

        const isWeatherActive =
            !state.IS_2D_MODE &&
            state.RESOLUTION > 2 &&
            state.SHOW_WEATHER &&
            state.currentWeather !== 'clear' &&
            state.WEATHER_DENSITY > 0;
        const weatherStateChanged = isWeatherActive !== weatherWasActive;
        if (weatherStateChanged) weatherWasActive = isWeatherActive;
        const idleTime = now - lastInteractionTime;
        const isIdleMode =
            !state.isUserInteracting &&
            !state.isProcessingTiles &&
            !tilesFading &&
            !state.isFlyingTo &&
            !state.isFollowingUser &&
            !state.isTiltTransitioning &&
            !autoTiltPending &&
            !state.isSunAnimating &&
            !state.isInteractingWithUI &&
            !(isWeatherActive && weatherFrameDue) &&
            idleTime >= 800;

        if (isIdleMode) fpsHadDemandLimitedFrames = true;

        if (isIdleMode && idleTime > 30000) {
            if (now - lastRenderTime < 650) return;
        } else if (isIdleMode && now - lastRenderTime < 50) {
            return;
        }

        lastRenderTime = now;

        updateCompassAnimation();

        if (state.sunLight) {
            const shadowsActive = state.SHADOWS && !state.IS_2D_MODE;
            state.sunLight.castShadow = shadowsActive;
            if (state.renderer) {
                if (state.renderer.shadowMap.enabled !== shadowsActive) {
                    state.renderer.shadowMap.enabled = shadowsActive;
                }
            }
        }

        const interacting = state.isUserInteracting;
        const distToTarget = state.camera.position.distanceTo(
            state.controls.target
        );

        if (!interacting && lastInteracting) {
            saveLastView();
            if (state.renderer && state.SHADOWS) {
                state.renderer.shadowMap.needsUpdate = true;
            }
        }
        lastInteracting = interacting;

        // En suivi, centerOnUser est l'unique propriétaire de la caméra. Ne pas
        // appliquer en parallèle l'auto-tilt et un second update amorti de
        // MapControls : deux solveurs concurrents créaient des retours rapides
        // et des fluctuations visuelles sur Android.
        const cameraFollowActive = state.isFollowingUser && !interacting;
        const tiltAnimating = cameraFollowActive
            ? false
            : updateAutoTilt(distToTarget);
        autoTiltPending = tiltAnimating;

        const controlsDirty = cameraFollowActive
            ? false
            : state.controls.update();
        releaseAutoTiltConstraints();
        const needsUpdate =
            (controlsDirty &&
                (state.isUserInteracting || now - lastInteractionTime < 800)) ||
            state.isFlyingTo ||
            state.isTiltTransitioning ||
            tiltAnimating ||
            (!state.IS_2D_MODE && state.SHOW_HYDROLOGY && waterFrameDue) ||
            state.isSunAnimating ||
            state.isInteractingWithUI ||
            state.isProcessingTiles ||
            (isWeatherActive && weatherFrameDue) ||
            weatherStateChanged ||
            isCompassAnimating() ||
            tilesFading ||
            needsInitialRender > 0 ||
            state.isFollowingUser ||
            state.zoneSelectionActive;

        if (!needsUpdate) fpsHadDemandLimitedFrames = true;

        if (needsUpdate) {
            if (now - lastCompassTime >= 33) {
                lastCompassTime = now;
                renderCompass();
            }
            if (state.camera) {
                state.camera.updateMatrixWorld();
                _sharedMatrix.multiplyMatrices(
                    state.camera.projectionMatrix,
                    state.camera.matrixWorldInverse
                );
                sharedFrustum.setFromProjectionMatrix(_sharedMatrix);
            }
            // A hidden Stats canvas still paints on end(), blocking mobile frames.
            if (state.SHOW_STATS) state.stats?.begin();
            if (waterFrameDue)
                terrainUniforms.uTime.value += WATER_THROTTLE_MS / 1000;
            // Retain elapsed time from skipped frames. Otherwise a 200 ms fade
            // can last many seconds on high-refresh screens in idle mode.
            tilesFading = animateTiles(Math.min(tileAnimationDelta, 0.25));
            tileAnimationDelta = 0;
            if (needsInitialRender > 0) needsInitialRender--;
            if (weatherStateChanged || (weatherFrameDue && isWeatherActive)) {
                updateWeatherSystem(weatherAccumDelta, state.camera.position);
                weatherAccumDelta = 0;
            }
            if (cameraFollowActive) centerOnUser(delta);

            if (state.isSunAnimating) {
                if (lastSunAnimTime === 0) lastSunAnimTime = now;
                const elapsed = Math.min((now - lastSunAnimTime) / 1000, 0.5);
                lastSunAnimTime = now;
                sunAnimFractMins += elapsed * 60 * state.animationSpeed;
                const step = Math.floor(sunAnimFractMins);
                if (step >= 1) {
                    sunAnimFractMins -= step;
                    const mins =
                        (state.simDate.getHours() * 60 +
                            state.simDate.getMinutes() +
                            step) %
                        1440;
                    const d = new Date(+state.simDate);
                    d.setHours(Math.floor(mins / 60), mins % 60, 0, 0);
                    state.simDate = d;
                    updateSunPosition(mins);
                }
            } else {
                lastSunAnimTime = 0;
                sunAnimFractMins = 0;
            }

            updateTerrainPhysics(interacting);
            updateEnvironment(state.camera.position.y);

            if (state.zoneSelectionActive && state.zoneOverlay) {
                // Ne pas écraser l'emprise figée pendant ou après le téléchargement.
                const viewportBBox = getViewportBBox();
                if (viewportBBox && !state.zoneOverlay.isLocked) {
                    state.zoneOverlay.updateFromBBox(viewportBBox);
                }
            }

            state.renderer.render(state.scene, state.camera);
            if (state.SHOW_STATS) state.stats?.end();

            fpsFrameCount++;
            const fpsTick = performance.now();
            if (fpsTick - fpsLastTime >= 1000) {
                state.currentFPS = Math.round(
                    (fpsFrameCount * 1000) / (fpsTick - fpsLastTime)
                );
                fpsFrameCount = 0;
                fpsLastTime = fpsTick;
                checkPerformanceThrottle(
                    state.currentFPS,
                    fpsHadDemandLimitedFrames
                );
                fpsHadDemandLimitedFrames = false;
            }
        }

        // Prefetch is idle work. Keeping it inside `needsUpdate` starved it as
        // soon as the map became stable and stopped requesting rendered frames.
        if (
            !state.isProcessingTiles &&
            now - lastInteractionTime > 2000 &&
            now - lastPrefetchTime > 2000
        ) {
            lastPrefetchTime = now;
            prefetchAdjacentLODs();
        }
    };
    state.renderer.setAnimationLoop(renderLoopFn);

    sceneResumeHandler = () => {
        if (document.hidden || !state.renderer || !state.camera || !state.scene)
            return;
        onWindowResize();
        state.controls?.update();
        state.camera.updateMatrixWorld(true);
        needsInitialRender = Math.max(needsInitialRender, 5);
        lastInteractionTime = performance.now();
        state.renderer.setAnimationLoop(renderLoopFn);
    };

    // Android WebView peut exceptionnellement perdre sa boucle RAF alors que
    // l'interface HTML reste active. Le watchdog la réarme sans reconstruire
    // la scène ni toucher aux données GPS/REC.
    renderWatchdogId = window.setInterval(() => {
        if (!document.hidden && performance.now() - lastRenderTime > 2000) {
            requestSceneRender();
        }
    }, 1000);

    window.dispatchEvent(new Event('suntrail:sceneReady'));

    visibilityChangeHandler = () => {
        if (!state.renderer) return;
        if (document.hidden) state.renderer.setAnimationLoop(null);
        else requestSceneRender();
    };
    document.addEventListener('visibilitychange', visibilityChangeHandler);

    state.controls?.update();
    state.camera?.updateMatrixWorld(true);

    setTimeout(() => {
        void loadTerrain();
    }, 0);
    setTimeout(() => {
        if (state.renderer && state.scene && state.camera) {
            try {
                state.renderer.compile(state.scene, state.camera);
            } catch {
                /* compile might fail */
            }
        }
    }, 200);
}
