import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

const { MockWebGLRenderer } = vi.hoisted(() => {
    class MockWebGLRenderer {
        static instances: MockWebGLRenderer[] = [];
        domElement = document.createElement('canvas');
        shadowMap: Record<string, unknown> = {};
        dispose = vi.fn();
        setAnimationLoop = vi.fn();
        setSize = vi.fn();
        setPixelRatio = vi.fn();
        render = vi.fn();
        compile = vi.fn();

        constructor() {
            MockWebGLRenderer.instances.push(this);
        }
    }
    return { MockWebGLRenderer };
});

vi.mock('three', async (importOriginal) => ({
    ...(await importOriginal<typeof import('three')>()),
    WebGLRenderer: MockWebGLRenderer,
}));

import * as THREE from 'three';
import { MapControls } from 'three/examples/jsm/controls/MapControls.js';
import {
    flyTo,
    disposeScene,
    forceImmediateLODUpdate,
    initScene,
} from './scene';
import { state } from './state';

// Mocks for Three.js examples (not available in standard THREE namespace in tests)
const { MockMapControls } = vi.hoisted(() => {
    class MockMapControls {
        target = new THREE.Vector3();
        update = vi.fn().mockReturnValue(false);
        addEventListener = vi.fn();
        removeEventListener = vi.fn();
        dispose = vi.fn();
        getPolarAngle = vi.fn().mockReturnValue(0.5);
        getAzimuthalAngle = vi.fn().mockReturnValue(0);
        minPolarAngle = 0;
        maxPolarAngle = Math.PI;
        minDistance = 0;
        maxDistance = Infinity;
    }
    return { MockMapControls };
});

vi.mock('three/examples/jsm/controls/MapControls.js', () => ({
    MapControls: MockMapControls,
}));

vi.mock('three/examples/jsm/objects/Sky.js', () => ({
    Sky: vi.fn().mockImplementation(() => ({
        mesh: new THREE.Mesh(),
        material: { uniforms: { sunPosition: { value: new THREE.Vector3() } } },
    })),
}));

vi.mock('three/examples/jsm/libs/stats.module.js', () => ({
    default: class {
        dom = document.createElement('div');
        begin = vi.fn();
        end = vi.fn();
        update = vi.fn();
    },
}));

// Mock other modules to avoid side effects
vi.mock('./terrain', () => ({
    loadTerrain: vi.fn().mockResolvedValue(undefined),
    updateVisibleTiles: vi.fn(),
    repositionAllTiles: vi.fn(),
    animateTiles: vi.fn().mockReturnValue(false),
    sharedFrustum: { setFromProjectionMatrix: vi.fn() },
    resetTerrain: vi.fn(),
    autoSelectMapSource: vi.fn(),
    terrainUniforms: { uTime: { value: 0 } },
    prefetchAdjacentLODs: vi.fn(),
}));

vi.mock('./sun', () => ({ updateSunPosition: vi.fn() }));
vi.mock('./analysis', () => ({
    getAltitudeAt: vi.fn().mockReturnValue(100),
    getTerrainAltitudeAt: vi.fn().mockReturnValue(100),
    resetAnalysisCache: vi.fn(),
}));
vi.mock('./tileCache', () => ({ disposeAllCachedTiles: vi.fn() }));
vi.mock('./geometryCache', () => ({ disposeAllGeometries: vi.fn() }));
vi.mock('./utils', () => ({
    throttle: (fn: any) => fn,
    debounce: (fn: any) => fn,
    showToast: vi.fn(),
    isMobileDevice: false,
}));
vi.mock('./weather', () => ({
    initWeatherSystem: vi.fn(),
    updateWeatherSystem: vi.fn(),
    tickWeatherTime: vi.fn(),
    fetchWeather: vi.fn(),
    disposeWeatherSystem: vi.fn(),
}));
vi.mock('./environment', () => ({
    initEnvironment: vi.fn(),
    updateEnvironment: vi.fn(),
    createGroundPlane: vi.fn(() => new THREE.Mesh()),
    disposeEnvironment: vi.fn(),
}));
vi.mock('./compass', () => ({
    initCompass: vi.fn(),
    disposeCompass: vi.fn(),
    renderCompass: vi.fn(),
    updateCompassAnimation: vi.fn(),
    isCompassAnimating: vi.fn().mockReturnValue(false),
}));
vi.mock('./touchControls', () => ({
    initTouchControls: vi.fn(),
    disposeTouchControls: vi.fn(),
}));

describe('scene.ts', () => {
    beforeEach(() => {
        vi.useFakeTimers();
        MockWebGLRenderer.instances = [];
        // Setup minimal state
        state.scene = new THREE.Scene();
        state.camera = new THREE.PerspectiveCamera();

        // Mock WebGLRenderer
        state.renderer = {
            dispose: vi.fn(),
            setAnimationLoop: vi.fn(),
            setSize: vi.fn(),
            render: vi.fn(),
            domElement: document.createElement('canvas'),
        } as any;

        state.controls = new MapControls(
            state.camera,
            state.renderer?.domElement
        );
        state.isFlyingTo = false;
        state.isUserInteracting = false;
        state.isMapDetailLimited = false;
    });

    afterEach(async () => {
        await disposeScene();
        vi.restoreAllMocks();
        vi.clearAllTimers();
        vi.useRealTimers();
    });

    describe('flyTo', () => {
        it('should set isFlyingTo flag and update camera/target', () => {
            flyTo(1000, 2000, 500, 5000, 1000);
            expect(state.isFlyingTo).toBe(true);
        });

        it('should reset isFlyingTo to false once animation completes via rAF', async () => {
            vi.useRealTimers();
            const promise = flyTo(1000, 2000, 500, 5000, 10); // très courte durée
            await promise;
            expect(state.isFlyingTo).toBe(false);
            vi.useFakeTimers();
        });

        it('should perform instant move if prefers-reduced-motion is active', () => {
            // Mock window.matchMedia
            Object.defineProperty(window, 'matchMedia', {
                writable: true,
                value: vi.fn().mockImplementation((query) => ({
                    matches: query === '(prefers-reduced-motion: reduce)',
                    media: query,
                    onchange: null,
                    addListener: vi.fn(),
                    removeListener: vi.fn(),
                    addEventListener: vi.fn(),
                    removeEventListener: vi.fn(),
                    dispatchEvent: vi.fn(),
                })),
            });

            const targetX = 5000;
            const targetZ = 5000;
            flyTo(targetX, targetZ, 100, 1000, 1000);

            expect(state.isFlyingTo).toBe(false); // Instant move
            expect(state.controls?.target.x).toBe(targetX);
            expect(state.controls?.target.z).toBe(targetZ);
        });
    });

    describe('disposeScene', () => {
        it('should cleanup all resources, remove canvas, and null renderer', async () => {
            const disposeSpy = vi.spyOn(state.renderer!, 'dispose');
            const sceneClearSpy = vi.spyOn(state.scene!, 'clear');
            const removeSpy = vi.spyOn(state.renderer!.domElement, 'remove');

            await disposeScene();

            expect(disposeSpy).toHaveBeenCalled();
            expect(sceneClearSpy).toHaveBeenCalled();
            expect(removeSpy).toHaveBeenCalled();
            expect(state.renderer).toBeNull();
        });
    });

    describe('forceImmediateLODUpdate', () => {
        it('updates the tile source immediately and respects the free LOD cap', async () => {
            const { updateVisibleTiles, autoSelectMapSource } =
                await import('./terrain');
            state.originTile = { x: 0, y: 0, z: 14 };
            state.ZOOM = 12;
            state.MAX_ALLOWED_ZOOM = 18;
            state.camera!.position.set(0, 200, 0);
            state.controls!.target.set(0, 0, 0);

            forceImmediateLODUpdate();

            expect(state.ZOOM).toBeLessThanOrEqual(14);
            expect(state.isMapDetailLimited).toBe(true);
            expect(autoSelectMapSource).toHaveBeenCalled();
            expect(updateVisibleTiles).toHaveBeenCalledWith(
                expect.any(Number),
                expect.any(Number),
                expect.any(Number),
                0,
                0,
                true
            );
        });
    });

    describe('initScene', () => {
        async function prepareRenderLoop() {
            document.body.innerHTML = '<div id="canvas-container"></div>';
            Object.assign(state, {
                TARGET_LAT: 46.5,
                TARGET_LON: 7.5,
                ZOOM: 14,
                PIXEL_RATIO_LIMIT: 1,
                SHOW_STATS: false,
                PERFORMANCE_PRESET: 'balanced',
                simDate: new Date('2025-06-01T12:00:00'),
                IS_2D_MODE: true,
                SHOW_WEATHER: false,
                SHOW_HYDROLOGY: false,
                isFollowingUser: false,
                isProcessingTiles: true,
                isTiltTransitioning: false,
                isSunAnimating: false,
                isInteractingWithUI: false,
                userLocation: null,
            });
            await initScene();
            const renderer = MockWebGLRenderer.instances.at(-1)!;
            return renderer.setAnimationLoop.mock.calls[0][0] as () => void;
        }

        async function prepareRealCameraLoop() {
            let now = 31_000;
            vi.spyOn(performance, 'now').mockImplementation(() => now);
            const loop = await prepareRenderLoop();
            const real = await vi.importActual<{
                MapControls: typeof MapControls;
            }>('three/examples/jsm/controls/MapControls.js');
            const camera = new THREE.PerspectiveCamera(45, 1, 10, 4e6);
            camera.position.set(0, 19120, 13550);
            const renderer = MockWebGLRenderer.instances.at(-1)!;
            const controls = new real.MapControls(camera, renderer.domElement);
            controls.target.set(0, 100, 0);
            controls.enableDamping = true;
            controls.dampingFactor = 0.1;
            controls.minDistance = 100;
            controls.maxDistance = 4e6;
            controls.update();
            Object.assign(state, {
                camera,
                controls,
                IS_2D_MODE: false,
                isProcessingTiles: false,
                isTiltTransitioning: true,
            });
            return {
                camera,
                controls,
                renderer,
                now: () => now,
                tick: (step = 20) => {
                    now += step;
                    loop();
                },
            };
        }

        it.each([4000, 12000])(
            'lets the actual flyTo own a complete %i-distance flight then returns to idle',
            async (distance) => {
                const h = await prepareRealCameraLoop();
                for (let frame = 0; frame < 600; frame++) h.tick();
                expect(state.isTiltTransitioning).toBe(false);
                vi.spyOn(window, 'matchMedia').mockReturnValue({
                    matches: false,
                } as MediaQueryList);
                let callback: ((time: number) => void) | undefined;
                vi.spyOn(window, 'requestAnimationFrame').mockImplementation(
                    (fn) => {
                        callback = fn;
                        return 1;
                    }
                );
                const promise = flyTo(5000, -4000, 100, distance, 1000);
                const started = h.now();
                for (let frame = 1; frame <= 50; frame++) {
                    const fn = callback!;
                    callback = undefined;
                    fn(started + frame * 20);
                    const position = h.camera.position.clone();
                    const target = h.controls.target.clone();
                    const angle = h.controls.getPolarAngle();
                    expect(h.camera.position.y).toBeGreaterThanOrEqual(300);
                    h.tick();
                    if (state.isFlyingTo) {
                        expect(
                            h.camera.position.distanceTo(position)
                        ).toBeLessThan(1e-8);
                        expect(
                            h.controls.target.distanceTo(target)
                        ).toBeLessThan(1e-8);
                        expect(h.controls.getPolarAngle()).toBeCloseTo(
                            angle,
                            10
                        );
                        expect(callback).toBeTypeOf('function');
                    }
                }
                await promise;
                expect(state.isFlyingTo).toBe(false);
                expect(
                    h.controls.target.distanceTo(
                        new THREE.Vector3(5000, 100, -4000)
                    )
                ).toBeLessThan(1e-8);
                for (let frame = 0; frame < 1000; frame++) h.tick();
                const count = h.renderer.render.mock.calls.length;
                for (let frame = 0; frame < 100; frame++) h.tick();
                expect(h.renderer.render.mock.calls.length).toBe(count);
                expect(h.controls.minPolarAngle).toBeLessThan(
                    h.controls.maxPolarAngle
                );
            }
        );

        it('leaves the actual following solver as sole owner and settles after follow ends', async () => {
            const h = await prepareRealCameraLoop();
            const { beginUserFollow, setUserFollowViewport } =
                await import('./location');
            Object.assign(state, {
                isFollowingUser: true,
                userLocation: { lat: 46.5, lon: 7.5, alt: 100 },
                userHeading: null,
                userSpeedMps: 0,
            });
            setUserFollowViewport('center');
            beginUserFollow();
            const originalUpdate = h.controls.update.bind(h.controls);
            const callers: string[] = [];
            const updates = vi
                .spyOn(h.controls, 'update')
                .mockImplementation(() => {
                    callers.push(new Error('controls owner').stack ?? '');
                    return originalUpdate();
                });
            for (let frame = 0; frame < 600; frame++) {
                const calls = updates.mock.calls.length;
                h.tick(50);
                // The real loop already invokes centerOnUser. Exactly one
                // controls update must come from that owner, not auto-tilt.
                expect(updates.mock.calls.length, callers.at(-1)).toBe(
                    calls + 1
                );
                expect(callers.at(-1)).toContain('at centerOnUser (');
            }
            expect(state.isTiltTransitioning).toBe(false);
            expect(h.controls.minPolarAngle).toBeLessThan(
                h.controls.maxPolarAngle
            );
            state.isFollowingUser = false;
            for (let frame = 0; frame < 1000; frame++) h.tick();
            const count = h.renderer.render.mock.calls.length;
            for (let frame = 0; frame < 100; frame++) h.tick();
            expect(h.renderer.render.mock.calls.length).toBe(count);
        });

        it('keeps actual follow ownership through 2D/3D/2D mode changes', async () => {
            const h = await prepareRealCameraLoop();
            const { beginUserFollow } = await import('./location');
            Object.assign(state, {
                isFollowingUser: true,
                userLocation: { lat: 46.5, lon: 7.5, alt: 100 },
                userHeading: null,
                userSpeedMps: 0,
            });
            beginUserFollow();
            const originalUpdate = h.controls.update.bind(h.controls);
            const callers: string[] = [];
            const updates = vi
                .spyOn(h.controls, 'update')
                .mockImplementation(() => {
                    callers.push(new Error('controls owner').stack ?? '');
                    return originalUpdate();
                });
            for (const mode2D of [true, false, true]) {
                state.IS_2D_MODE = mode2D;
                state.isTiltTransitioning = true;
                for (let frame = 0; frame < 600; frame++) {
                    const calls = updates.mock.calls.length;
                    h.tick(50);
                    expect(updates.mock.calls.length, callers.at(-1)).toBe(
                        calls + 1
                    );
                    expect(callers.at(-1)).toContain('at centerOnUser (');
                }
                expect(state.isTiltTransitioning).toBe(false);
                if (mode2D) {
                    expect(h.controls.getPolarAngle()).toBeLessThan(1e-5);
                    expect(h.controls.minPolarAngle).toBe(0);
                    expect(h.controls.maxPolarAngle).toBe(0);
                } else {
                    expect(h.controls.getPolarAngle()).toBeGreaterThan(0.05);
                    expect(h.controls.minPolarAngle).toBeLessThan(
                        h.controls.maxPolarAngle
                    );
                }
            }
        });

        it('releases angular limits between frames and lets manual ownership interrupt tilt', async () => {
            const h = await prepareRealCameraLoop();
            h.tick();
            expect(state.isTiltTransitioning).toBe(true);
            expect(h.controls.minPolarAngle).toBeLessThan(
                h.controls.maxPolarAngle
            );
            state.isUserInteracting = true;
            h.tick();
            expect(state.isTiltTransitioning).toBe(false);
            const offset = h.camera.position.clone().sub(h.controls.target);
            const spherical = new THREE.Spherical().setFromVector3(offset);
            spherical.phi = 0.2;
            h.camera.position
                .copy(h.controls.target)
                .add(offset.setFromSpherical(spherical));
            h.controls.update();
            for (let frame = 0; frame < 50; frame++) {
                h.tick();
                expect(h.controls.getPolarAngle()).toBeCloseTo(0.2, 10);
                expect(h.controls.minPolarAngle).toBeLessThan(
                    h.controls.maxPolarAngle
                );
            }
            state.isUserInteracting = false;
            for (let frame = 0; frame < 1000; frame++) h.tick();
            const count = h.renderer.render.mock.calls.length;
            for (let frame = 0; frame < 100; frame++) h.tick();
            expect(h.renderer.render.mock.calls.length).toBe(count);
        });

        it('keeps solar-animation render demand after camera idle and stops again afterward', async () => {
            const h = await prepareRealCameraLoop();
            for (let frame = 0; frame < 1000; frame++) h.tick();
            const idleCount = h.renderer.render.mock.calls.length;
            state.isSunAnimating = true;
            for (let frame = 0; frame < 50; frame++) h.tick();
            expect(h.renderer.render.mock.calls.length).toBeGreaterThan(
                idleCount
            );
            state.isSunAnimating = false;
            for (let frame = 0; frame < 100; frame++) h.tick();
            const count = h.renderer.render.mock.calls.length;
            for (let frame = 0; frame < 100; frame++) h.tick();
            expect(h.renderer.render.mock.calls.length).toBe(count);
        });

        it('updates the statistics canvas only while its panel is enabled', async () => {
            let now = 31_000;
            vi.spyOn(performance, 'now').mockImplementation(() => now);
            const loop = await prepareRenderLoop();
            const stats = state.stats!;
            loop();
            expect(stats.begin).not.toHaveBeenCalled();
            expect(stats.end).not.toHaveBeenCalled();

            state.SHOW_STATS = true;
            now += 100;
            loop();
            expect(stats.begin).toHaveBeenCalledTimes(1);
            expect(stats.end).toHaveBeenCalledTimes(1);

            state.SHOW_STATS = false;
            now += 100;
            loop();
            expect(stats.begin).toHaveBeenCalledTimes(1);
            expect(stats.end).toHaveBeenCalledTimes(1);
        });

        it('keeps rendering arriving tiles after a long idle period', async () => {
            let now = 31_000;
            vi.spyOn(performance, 'now').mockImplementation(() => now);
            const { animateTiles } = await import('./terrain');
            const loop = await prepareRenderLoop();
            vi.mocked(animateTiles).mockReturnValue(true);
            loop();
            vi.mocked(animateTiles).mockClear();
            now += 20;
            loop();
            expect(animateTiles).toHaveBeenCalledTimes(1);
            vi.mocked(animateTiles).mockReturnValue(false);
        });

        it('finishes a 3D tilt with real controls and stops unnecessary idle renders', async () => {
            let now = 31_000;
            vi.spyOn(performance, 'now').mockImplementation(() => now);
            const loop = await prepareRenderLoop();
            const real = await vi.importActual<{
                MapControls: typeof MapControls;
            }>('three/examples/jsm/controls/MapControls.js');
            const { getAltitudeAt } = await import('./analysis');
            vi.mocked(getAltitudeAt).mockReturnValue(1724.4021885047205);
            const camera = new THREE.PerspectiveCamera(45, 1, 10, 4e6);
            camera.position.set(0, 19020.250655344273, 13550.41054035351);
            const renderer = MockWebGLRenderer.instances.at(-1)!;
            const controls = new real.MapControls(camera, renderer.domElement);
            controls.target.set(0, 1724.4021885047205, 0);
            controls.enableDamping = true;
            controls.dampingFactor = 0.1;
            controls.update();
            state.camera = camera;
            state.controls = controls;
            state.IS_2D_MODE = false;
            state.isProcessingTiles = false;
            state.isTiltTransitioning = true;
            state.isUserInteracting = false;
            for (let frame = 0; frame < 2000; frame++) {
                now += 20;
                loop();
            }
            expect(state.isTiltTransitioning).toBe(false);
            expect(controls.maxPolarAngle).toBeGreaterThan(
                controls.minPolarAngle
            );
            const rendered = renderer.render.mock.calls.length;
            for (let frame = 0; frame < 100; frame++) {
                now += 20;
                loop();
            }
            expect(
                renderer.render.mock.calls.length,
                JSON.stringify({
                    zoom: state.ZOOM,
                    angle: controls.getPolarAngle(),
                    target: controls.target.toArray(),
                    position: camera.position.toArray(),
                    transitioning: state.isTiltTransitioning,
                    zone: state.zoneSelectionActive,
                    sun: state.isSunAnimating,
                    ui: state.isInteractingWithUI,
                    processing: state.isProcessingTiles,
                })
            ).toBe(rendered);
            // A arriving tile still wakes rendering; idle settling is not a freeze.
            state.isProcessingTiles = true;
            now += 20;
            loop();
            expect(renderer.render.mock.calls.length).toBeGreaterThan(rendered);
            vi.mocked(getAltitudeAt).mockReturnValue(100);
        });

        it('preserves tile animation time across frames skipped by the follow cap', async () => {
            let now = 31_000;
            vi.spyOn(performance, 'now').mockImplementation(() => now);
            vi.spyOn(THREE.Clock.prototype, 'getDelta').mockReturnValue(
                1 / 120
            );
            const { animateTiles } = await import('./terrain');
            const loop = await prepareRenderLoop();
            state.isFollowingUser = true;
            loop();
            vi.mocked(animateTiles).mockClear();
            for (let frame = 0; frame < 24; frame++) {
                now += 1000 / 120;
                loop();
            }
            const elapsed = vi
                .mocked(animateTiles)
                .mock.calls.reduce((sum, [delta]) => sum + delta, 0);
            expect(elapsed).toBeCloseTo(0.2, 3);
        });

        it('initializes the renderer, accessibility and first terrain refresh', async () => {
            document.body.innerHTML = '<div id="canvas-container"></div>';
            Object.assign(state, {
                TARGET_LAT: 46.5,
                TARGET_LON: 7.5,
                ZOOM: 14,
                PIXEL_RATIO_LIMIT: 1,
                SHADOWS: true,
                SHOW_STATS: false,
                PERFORMANCE_PRESET: 'balanced',
                simDate: new Date('2025-06-01T12:00:00'),
            });

            await initScene();

            const renderer = MockWebGLRenderer.instances.at(-1)!;
            expect(renderer.setSize).toHaveBeenCalled();
            expect(renderer.setAnimationLoop).toHaveBeenCalledWith(
                expect.any(Function)
            );
            expect(renderer.domElement.getAttribute('role')).toBe('img');
            expect(
                document.querySelector('#canvas-container canvas')
            ).not.toBeNull();
        });

        it('rearms rendering after a viewport resize', async () => {
            document.body.innerHTML = '<div id="canvas-container"></div>';
            Object.assign(state, {
                TARGET_LAT: 46.5,
                TARGET_LON: 7.5,
                ZOOM: 14,
                PIXEL_RATIO_LIMIT: 1,
                SHADOWS: true,
                SHOW_STATS: false,
                PERFORMANCE_PRESET: 'balanced',
                simDate: new Date('2025-06-01T12:00:00'),
            });

            await initScene();
            const renderer = MockWebGLRenderer.instances.at(-1)!;
            const { updateVisibleTiles } = await import('./terrain');
            vi.mocked(updateVisibleTiles).mockClear();
            const loopsBeforeResize =
                renderer.setAnimationLoop.mock.calls.length;

            window.dispatchEvent(new Event('resize'));

            expect(renderer.setSize).toHaveBeenCalledTimes(3);
            expect(updateVisibleTiles).toHaveBeenCalledOnce();
            expect(renderer.setAnimationLoop).toHaveBeenCalledTimes(
                loopsBeforeResize + 1
            );
        });
    });
});
