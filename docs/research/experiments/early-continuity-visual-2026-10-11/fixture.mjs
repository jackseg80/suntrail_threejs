import * as THREE from 'three';
const candidate =
    new URLSearchParams(location.search).get('variant') === 'candidate';
const { state } = candidate
    ? await import('/@fs/D:/Python/suntrail_threejs/outputs/progressive-terrain/loading-mode-continuity-local-2026-10-10/candidate/src/modules/state.ts')
    : await import('/@fs/D:/Python/suntrail_threejs/src/modules/state.ts');
const terrain = candidate
    ? await import('/@fs/D:/Python/suntrail_threejs/outputs/progressive-terrain/loading-mode-continuity-local-2026-10-10/candidate/src/modules/terrain.ts')
    : await import('/@fs/D:/Python/suntrail_threejs/src/modules/terrain.ts');
const { Tile } = candidate
    ? await import('/@fs/D:/Python/suntrail_threejs/outputs/progressive-terrain/loading-mode-continuity-local-2026-10-10/candidate/src/modules/terrain/Tile.ts')
    : await import('/@fs/D:/Python/suntrail_threejs/src/modules/terrain/Tile.ts');
const { insertTile, queryTiles } = candidate
    ? await import('/@fs/D:/Python/suntrail_threejs/outputs/progressive-terrain/loading-mode-continuity-local-2026-10-10/candidate/src/modules/tileSpatialIndex.ts')
    : await import('/@fs/D:/Python/suntrail_threejs/src/modules/tileSpatialIndex.ts');
const { retainCachedTileData, disposeAllCachedTiles } = candidate
    ? await import('/@fs/D:/Python/suntrail_threejs/outputs/progressive-terrain/loading-mode-continuity-local-2026-10-10/candidate/src/modules/tileCache.ts')
    : await import('/@fs/D:/Python/suntrail_threejs/src/modules/tileCache.ts');
const { getTerrainAltitudeAt, resetAnalysisCache } = candidate
    ? await import('/@fs/D:/Python/suntrail_threejs/outputs/progressive-terrain/loading-mode-continuity-local-2026-10-10/candidate/src/modules/analysis.ts')
    : await import('/@fs/D:/Python/suntrail_threejs/src/modules/analysis.ts');
const { materialPool } = candidate
    ? await import('/@fs/D:/Python/suntrail_threejs/outputs/progressive-terrain/loading-mode-continuity-local-2026-10-10/candidate/src/modules/materialPool.ts')
    : await import('/@fs/D:/Python/suntrail_threejs/src/modules/materialPool.ts');
const size = 300;
const scene = new THREE.Scene();
scene.background = new THREE.Color('white');
scene.add(new THREE.AmbientLight('white', 3));
const camera = new THREE.PerspectiveCamera(45, 1, 1, 100000);
Object.assign(state, {
    scene,
    camera,
    controls: null,
    originTile: { x: 8540, y: 5790, z: 14 },
    ZOOM: 14,
    RESOLUTION: 64,
    RANGE: 5,
    MAP_SOURCE: 'swisstopo',
    IS_2D_MODE: true,
    PERFORMANCE_PRESET: 'balanced',
    RELIEF_EXAGGERATION: 1,
    SHOW_SLOPES: false,
    SHOW_SIGNPOSTS: false,
    SHOW_VEGETATION: false,
    SHOW_BUILDINGS: false,
    SHOW_HYDROLOGY: false,
    SHOW_TRAILS: false,
});
const renderer = new THREE.WebGLRenderer({
    antialias: false,
    preserveDrawingBuffer: true,
    logarithmicDepthBuffer: true,
});
renderer.setPixelRatio(1);
renderer.setSize(size, size);
state.renderer = renderer;
document.body.appendChild(renderer.domElement);
const grid = [];
for (let dz = -2; dz <= 2; dz++)
    for (let dx = -4; dx <= 4; dx++) {
        const tx = 8540 + dx,
            ty = 5790 + dz;
        grid.push({ tx, ty, dx, dz, key: `swisstopo_${tx}_${ty}_14` });
    }
const centerKey = 'swisstopo_8540_5790_14';
const oldTiles = new Map();
let owners = [],
    initialMask,
    virtualLoadCalls = 0;
// Only the source/LOD cleanup check uses queue admission. No actual storage/worker work.
Tile.prototype.load = function () {
    virtualLoadCalls++;
    return new Promise(() => {});
};
function texture(bytes, color) {
    const value = new THREE.DataTexture(new Uint8Array(bytes), 1, 1);
    if (color) value.colorSpace = THREE.SRGBColorSpace;
    value.needsUpdate = true;
    const record = { id: owners.length, releases: 0 };
    value.addEventListener('dispose', () => record.releases++);
    owners.push(record);
    return value;
}
function fill(tile, height, color) {
    if (tile.mesh) throw Error('A fixture cannot refill a loaded tile');
    const n = Math.round((height + 10000) * 10);
    const bytes = [n >> 16, (n >> 8) & 255, n & 255, 255];
    tile.elevationTex = texture(bytes, false);
    tile.colorTex = texture(color, true);
    tile.pixelData = tile.dataMode2D ? null : new Uint8ClampedArray(bytes);
    retainCachedTileData({
        elev: tile.elevationTex,
        color: tile.colorTex,
        overlay: null,
        normal: null,
    });
    tile.status = 'loaded';
    tile.buildMesh(64);
    if (!tile.mesh) throw Error('Actual Tile.buildMesh required');
    if (tile.isFadingIn) tile.updateFade(1);
    return tile;
}
function newTile(entry) {
    const tile = new Tile(entry.tx, entry.ty, 14, entry.key);
    terrain.activeTiles.set(tile.key, tile);
    insertTile(tile);
    return tile;
}
function pose() {
    return {
        camera: camera.position.toArray(),
        quaternion: camera.quaternion.toArray(),
        projection: camera.projectionMatrix.toArray(),
        world: camera.matrixWorld.toArray(),
    };
}
function capture(name) {
    renderer.render(scene, camera);
    const gl = renderer.getContext(),
        bytes = new Uint8Array(size * size * 4);
    gl.readPixels(0, 0, size, size, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
    const mask = [],
        counts = { white: 0, red: 0, blue: 0, other: 0 };
    let outsideInitialNonWhite = 0;
    for (let i = 0; i < size * size; i++) {
        const [r, g, b] = bytes.subarray(i * 4, i * 4 + 3);
        const kind =
            r > 245 && g > 245 && b > 245
                ? 'white'
                : r > b + 100 && r > g + 100
                  ? 'red'
                  : b > r + 100 && b > g + 100
                    ? 'blue'
                    : 'other';
        counts[kind]++;
        mask.push(kind !== 'white');
        if (initialMask && !initialMask[i] && kind !== 'white')
            outsideInitialNonWhite++;
    }
    if (name === 'initial') initialMask = mask;
    const indexOld = [...oldTiles.values()].filter((tile) =>
        queryTiles(tile.worldX, tile.worldZ).includes(tile)
    ).length;
    const heights = grid.map((entry) => {
        const tile = terrain.activeTiles.get(entry.key);
        return {
            key: entry.key,
            value: getTerrainAltitudeAt(tile?.worldX ?? 0, tile?.worldZ ?? 0),
        };
    });
    const data = [...terrain.activeTiles.values()]
        .filter((tile) => tile.pixelData)
        .map((tile) => ({
            key: tile.key,
            bytes: [...tile.pixelData],
            dataMode2D: tile.dataMode2D,
            position: tile.mesh?.position.toArray(),
        }))
        .sort((a, b) => a.key.localeCompare(b.key));
    const debug = gl.getExtension('WEBGL_debug_renderer_info');
    return {
        name,
        counts,
        outsideInitialNonWhite,
        pose: pose(),
        retained: terrain.fadingOutTiles.size,
        activeKeys: [...terrain.activeTiles.keys()].sort(),
        active: terrain.activeTiles.size,
        oldIndexed: indexOld,
        oldAlive: [...oldTiles.values()].filter((tile) => tile.mesh).length,
        oldStatuses: [...oldTiles.values()].map((tile) => tile.status),
        heights,
        physicalData: data,
        textureCount: renderer.info.memory.textures,
        owners: owners.map((owner) => ({ ...owner })),
        virtualLoadCalls,
        glError: gl.getError(),
        renderer: debug
            ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)
            : gl.getParameter(gl.RENDERER),
        png: renderer.domElement.toDataURL('image/png'),
    };
}
function reset() {
    terrain.resetTerrain();
    disposeAllCachedTiles();
    resetAnalysisCache();
    materialPool.disposeAll();
    return capture('reset');
}
function start(scenario) {
    reset();
    owners = [];
    initialMask = null;
    oldTiles.clear();
    virtualLoadCalls = 0;
    state.IS_2D_MODE = true;
    state.MAP_SOURCE = 'swisstopo';
    state.ZOOM = 14;
    const selected =
        scenario === 'sparse'
            ? (entry) => entry.key === centerKey
            : (entry) => Math.abs(entry.dx) <= 1 && Math.abs(entry.dz) <= 1;
    let loading = 0;
    for (const entry of grid) {
        const tile = newTile(entry);
        oldTiles.set(entry.key, tile);
        if (selected(entry)) fill(tile, 0, [220, 30, 30, 255]);
        else if (loading++ < 6) tile.status = 'loading';
    }
    const center = terrain.activeTiles.get(centerKey);
    camera.position.set(
        0,
        (3 * center.tileSizeMeters) /
            (2 * Math.tan(THREE.MathUtils.degToRad(45 / 2))),
        0.001
    );
    camera.up.set(0, 0, -1);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
    return {
        ...capture('initial'),
        initialPopulation: {
            total: grid.length,
            loaded: [...oldTiles.values()].filter(
                (tile) => tile.status === 'loaded'
            ).length,
            loading: [...oldTiles.values()].filter(
                (tile) => tile.status === 'loading'
            ).length,
            otherPending: [...oldTiles.values()].filter(
                (tile) => tile.status !== 'loaded' && tile.status !== 'loading'
            ).length,
        },
    };
}
function enter() {
    state.IS_2D_MODE = false;
    terrain.rebuildActiveTiles();
    for (const entry of grid) newTile(entry);
    let requestedFades = 0;
    for (let i = 0; i < 200; i++)
        if (terrain.animateTiles(0.1)) requestedFades++;
    return { ...capture('pending'), virtualWaitSeconds: 20, requestedFades };
}
function supply(key, height = -200, halfFade = false) {
    const tile = terrain.activeTiles.get(key);
    fill(tile, height, [20, 30, 220, 255]);
    if (halfFade) {
        tile.opacity = 0.5;
        tile.isFadingIn = true;
        tile.mesh.material.opacity = 0.5;
        tile.mesh.material.transparent = true;
        tile.mesh.material.needsUpdate = true;
    } else terrain.animateTiles(1);
    return capture(halfFade ? 'half-fade' : 'partial');
}
function partial(scenario, height = -200) {
    const keys =
        scenario === 'sparse'
            ? ['swisstopo_8541_5790_14']
            : [
                  'swisstopo_8539_5789_14',
                  'swisstopo_8540_5789_14',
                  'swisstopo_8541_5789_14',
              ];
    for (const key of keys) supply(key, height);
    return capture('partial');
}
function settle(height = -200) {
    for (const entry of grid) {
        const tile = terrain.activeTiles.get(entry.key);
        if (!tile.mesh) fill(tile, height, [20, 30, 220, 255]);
    }
    terrain.animateTiles(1);
    return capture('final');
}
async function clean(reason) {
    if (reason === 'failure') {
        for (const entry of grid)
            terrain.activeTiles.get(entry.key).status = 'failed';
        terrain.animateTiles(1);
    } else if (reason === 'reverse') {
        state.IS_2D_MODE = true;
        terrain.rebuildActiveTiles();
    } else if (reason === 'departure') {
        for (const entry of grid) {
            const tile = terrain.activeTiles.get(entry.key);
            terrain.activeTiles.delete(entry.key);
            tile.dispose();
        }
        terrain.animateTiles(1);
    } else if (reason === 'source') {
        state.MAP_SOURCE = 'satellite';
        await terrain.updateVisibleTiles();
    } else if (reason === 'lod') {
        state.ZOOM = 15;
        await terrain.updateVisibleTiles();
    } else if (reason === 'reset') return reset();
    else throw Error('Unknown cleanup scenario');
    return capture('cleanup-' + reason);
}
window.fixture = {
    start,
    enter,
    partial,
    settle,
    reset,
    clean,
    supply,
    centerKey,
    actualProductModules: true,
    manuallyAdmittedGrid: true,
    realStorageOrWorkers: false,
    logarithmicDepthBuffer: true,
};
window.fixtureReady = true;
