import * as THREE from 'three';
import { Tile } from '/@fs/D:/Python/suntrail_threejs/src/modules/terrain/Tile.ts';
import { tileWorkerManager } from '/@fs/D:/Python/suntrail_threejs/src/modules/workerManager.ts';
import {
    getTileCacheStats,
    getFromCache,
    disposeAllCachedTiles,
} from '/@fs/D:/Python/suntrail_threejs/src/modules/tileCache.ts';
import { materialPool } from '/@fs/D:/Python/suntrail_threejs/src/modules/materialPool.ts';
import { disposeAllGeometries } from '/@fs/D:/Python/suntrail_threejs/src/modules/geometryCache.ts';
import { state, activeTiles } from './boundaries.mjs';
import { configureFixture } from './fixture-loader.mjs';
const checks = [],
    cycles = [],
    events = [];
window.partial = { checks, cycles, events };
const check = (name, passed, detail = null) => {
    checks.push({ name, passed: Boolean(passed), detail });
    if (!passed) throw new Error(name + ': ' + JSON.stringify(detail));
};
const canvas = document.createElement('canvas');
document.body.appendChild(canvas);
const gl = canvas.getContext('webgl2');
check('WebGL2', gl);
const ids = new WeakMap();
let nextId = 0,
    generation = 0,
    observerMs = 0;
const geometryHandles = [];
for (const kind of ['Buffer', 'VertexArray']) {
    const method = 'create' + kind,
        original = gl[method].bind(gl);
    gl[method] = () => {
        const handle = original();
        geometryHandles.push({ kind, generation, ref: new WeakRef(handle) });
        return handle;
    };
}
const handleId = (h) => {
    if (!h) return null;
    if (!ids.has(h)) ids.set(h, ++nextId);
    return ids.get(h);
};
for (const method of ['texStorage2D', 'texSubImage2D', 'deleteTexture']) {
    const original = gl[method].bind(gl);
    gl[method] = (...args) => {
        const t = performance.now();
        const handle =
            method === 'deleteTexture'
                ? args[0]
                : gl.getParameter(gl.TEXTURE_BINDING_2D);
        events.push({
            method,
            generation,
            handle: handleId(handle),
            format:
                method === 'texStorage2D'
                    ? args[2]
                    : method === 'texSubImage2D'
                      ? args[6]
                      : null,
            w: method === 'texStorage2D' ? args[3] : args[4],
            h: method === 'texStorage2D' ? args[4] : args[5],
            kind:
                method === 'texSubImage2D'
                    ? ArrayBuffer.isView(args[8])
                        ? 'typed'
                        : args[8] instanceof ImageBitmap
                          ? 'bitmap'
                          : 'other'
                    : null,
        });
        observerMs += performance.now() - t;
        return original(...args);
    };
}
const renderer = new THREE.WebGLRenderer({
    canvas,
    context: gl,
    antialias: false,
});
renderer.setSize(144, 112, false);
renderer.setPixelRatio(1);
renderer.setClearColor(0x102030, 1);
renderer.outputColorSpace = THREE.SRGBColorSpace;
state.renderer = renderer;
state.scene = new THREE.Scene();
state.scene.background = new THREE.Color(0x102030);
state.scene.add(new THREE.HemisphereLight(0xffffff, 0x444444, 2));
const light = new THREE.DirectionalLight(0xffffff, 2);
light.position.set(-900, 1800, 800);
state.scene.add(light);
const extent = 40075016.686 / 2 ** 14;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
light.castShadow = true;
light.shadow.mapSize.set(512, 512);
Object.assign(light.shadow.camera, {
    left: -extent,
    right: extent,
    top: extent,
    bottom: -extent,
    near: 1,
    far: 10000,
});
light.shadow.camera.updateProjectionMatrix();
light.shadow.bias = -0.0001;
const occluder = new THREE.Mesh(
    new THREE.BoxGeometry(extent * 0.16, 300, extent * 0.16),
    new THREE.MeshStandardMaterial({ color: 0xcccccc })
);
occluder.position.set(0, 260, 0);
occluder.castShadow = true;
state.scene.add(occluder);

const camera = new THREE.OrthographicCamera(
    -extent * 0.7,
    extent * 0.7,
    extent * 0.55,
    -extent * 0.55,
    1,
    10000
);
camera.position.set(0, extent * 0.9, extent * 0.65);
camera.lookAt(0, 75, 0);
state.camera = camera;
function render(packedDepth = false) {
    for (const obj of state.scene.children)
        if (obj.isMesh) {
            obj.material.opacity = 1;
            obj.material.transparent = false;
        }
    renderer.render(state.scene, camera);
    const output = new Uint8Array(144 * 112 * 4);
    gl.readPixels(0, 0, 144, 112, gl.RGBA, gl.UNSIGNED_BYTE, output);
    check('terrain frame no GL error', gl.getError() === 0);
    let covered = 0;
    for (let i = 0; i < output.length; i += 4)
        if (
            (packedDepth || output[i + 3] === 255) &&
            (output[i] !== 16 || output[i + 1] !== 32 || output[i + 2] !== 48)
        )
            covered++;
    check(
        'terrain frame covers more than 20 percent',
        covered > 144 * 112 * 0.2,
        { covered }
    );
    return output;
}
async function blobRaster(size, color = false) {
    const c = new OffscreenCanvas(size, size),
        ctx = c.getContext('2d'),
        image = ctx.createImageData(size, size);
    for (let y = 0; y < size; y++)
        for (let x = 0; x < size; x++) {
            const i = 4 * (y * size + x),
                value = 100500 + ((x * 17 + y * 13) % 700);
            image.data[i] = color
                ? 60 + Math.floor((140 * x) / size)
                : value >>> 16;
            image.data[i + 1] = color
                ? 80 + Math.floor((100 * y) / size)
                : (value >>> 8) & 255;
            image.data[i + 2] = color ? 120 : value & 255;
            image.data[i + 3] = 255;
        }
    ctx.putImageData(image, 0, 0);
    return c.convertToBlob({ type: 'image/png' });
}
const equal = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
const waitMeshes = async (tiles) => {
    const start = performance.now();
    while (tiles.some((t) => !t.mesh)) {
        if (performance.now() - start > 5000)
            throw new Error('Actual build queue wall budget');
        await new Promise((r) => requestAnimationFrame(r));
    }
};
const resourceStats = (tiles, keys) => {
    const start = performance.now(),
        sources = new Set(),
        normalBuffers = new Set(),
        demBuffers = new Set(),
        textures = new Set(),
        normals = new Set();
    for (const refs of [
        ...tiles.map((t) => ({
            normal: t.normalTex,
            elev: t.elevationTex,
            color: t.colorTex,
            pixelData: t.pixelData,
        })),
        ...keys.map((k) => getFromCache(k)).filter(Boolean),
    ]) {
        if (refs.pixelData) demBuffers.add(refs.pixelData.buffer);
        for (const t of [refs.normal, refs.elev, refs.color])
            if (t) textures.add(t);
        if (refs.normal) {
            normals.add(refs.normal);
            sources.add(refs.normal.image);
            if (refs.normal.image?.data)
                normalBuffers.add(refs.normal.image.data.buffer);
        }
    }
    const normalHandles = [...normals].map((t) =>
        handleId(renderer.properties.get(t).__webglTexture)
    );
    const allocations = events.filter(
        (e) =>
            e.method === 'texStorage2D' &&
            e.generation === generation &&
            normalHandles.includes(e.handle)
    );
    const result = {
        cache: getTileCacheStats(),
        rendererTextures: renderer.info.memory.textures,
        rendererGeometries: renderer.info.memory.geometries,
        uniqueTextureObjects: textures.size,
        uniqueNormalTextures: normals.size,
        uniqueNormalSources: sources.size,
        uniqueNormalArrayBytes: [...normalBuffers].reduce(
            (n, b) => n + b.byteLength,
            0
        ),
        uniqueDEMArrayBytes: [...demBuffers].reduce(
            (n, b) => n + b.byteLength,
            0
        ),
        normalGPUBytes: allocations.reduce(
            (n, a) => n + a.w * a.h * (a.format === gl.RG8 ? 2 : 4),
            0
        ),
        normalFormats: allocations.map((a) => a.format),
        normalHandles,
    };
    result.collectorMs = performance.now() - start;
    check('resource collector budget <= 5 ms', result.collectorMs <= 5, {
        ms: result.collectorMs,
    });
    return result;
};
window.runCycle = async ({ cycle, rg, guarded, recover = true }) => {
    const size = 512,
        startObserver = observerMs,
        loadCount = window.transport.posted.filter(
            (r) => r.type === 'load'
        ).length,
        replyCount = window.transport.received.length;
    configureFixture({
        elev: await blobRaster(size),
        color: await blobRaster(size, true),
    });
    const a = new Tile(8192, 8192, 14, 'chain-a-' + cycle),
        b = new Tile(8192, 8192, 14, 'chain-b-' + cycle),
        cancelled = new Tile(8192, 8192, 14, 'chain-cancel-' + cycle);
    for (const t of [a, b, cancelled]) activeTiles.set(t.key, t);
    const pa = a.load(),
        pb = b.load(),
        pc = cancelled.load();
    for (let i = 0; i < 8 && cancelled.activeTaskId < 0; i++)
        await Promise.resolve();
    check(
        'three loads coalesce before cancellation',
        a.activeTaskId === b.activeTaskId &&
            b.activeTaskId === cancelled.activeTaskId &&
            a.activeTaskId >= 0
    );
    cancelled.dispose();
    activeTiles.delete(cancelled.key);
    await Promise.all([pa, pb, pc]);
    check(
        'cancelled Tile leaves two live peers',
        cancelled.status === 'disposed' &&
            a.status === 'loaded' &&
            b.status === 'loaded'
    );
    check(
        'actual manager dispatches one load',
        window.transport.posted.filter((r) => r.type === 'load').length ===
            loadCount + 1
    );
    check(
        'actual worker posts one response',
        window.transport.received.length === replyCount + 1
    );
    check(
        'partial cancel did not abort shared task',
        window.transport.posted.filter((r) => r.type === 'cancel').length === 0
    );
    check(
        'two Tile normals share transferred source',
        rg
            ? a.normalTex.image.data.buffer === b.normalTex.image.data.buffer
            : a.normalTex.image === b.normalTex.image
    );
    await waitMeshes([a, b]);
    const warm = new Tile(8192, 8192, 14, a.key);
    await warm.load();
    check(
        'warm actual cache reuses exact normal texture',
        warm.normalTex === a.normalTex
    );
    check(
        'warm cache does not dispatch again',
        window.transport.posted.filter((r) => r.type === 'load').length ===
            loadCount + 1
    );
    const initialShadowFrame = render();
    check(
        'actual shadow target and depth texture allocated',
        !!light.shadow.map?.depthTexture
    );
    for (const tile of [a, b, warm])
        check(
            'actual depth callback compiled by ShadowMap',
            !!tile.mesh.customDepthMaterial.userData.shader?.uniforms
                .uElevationMap.value
        );
    light.castShadow = false;
    renderer.shadowMap.enabled = false;
    const withoutShadow = render();
    light.castShadow = true;
    renderer.shadowMap.enabled = true;
    const depthFrame = render();
await window.coverageProbe({renderer,camera,scene:state.scene,shadow:light.shadow.map,tiles:[a,b,warm]});
    let shadowChangedPixels = 0;
    for (let i = 0; i < depthFrame.length; i += 4)
        if (
            depthFrame[i] !== withoutShadow[i] ||
            depthFrame[i + 1] !== withoutShadow[i + 1] ||
            depthFrame[i + 2] !== withoutShadow[i + 2]
        )
            shadowChangedPixels++;
    check(
        'actual visible shadow changes more than 50 pixels',
        shadowChangedPixels > 50,
        { shadowChangedPixels }
    );
    check(
        'shadow toggle returns exact pixels',
        equal(initialShadowFrame, depthFrame)
    );
    const beforeFrame = render(),
        loaded = resourceStats([a, b, warm], [a.cacheKey, b.cacheKey]);
    check(
        'two normal GPU resources',
        loaded.uniqueNormalTextures === 2 && loaded.normalFormats.length === 2
    );
    const auxiliaryTextureCount =
        loaded.rendererTextures - loaded.uniqueTextureObjects;
    check(
        'renderer auxiliary DFG plus shadow color/depth',
        auxiliaryTextureCount === 3
    );
    check(
        'physical normal format',
        loaded.normalFormats.every((f) => f === (rg ? gl.RG8 : gl.RGBA8))
    );
    check(
        'physical normal bytes',
        loaded.normalGPUBytes === 2 * size * size * (rg ? 2 : 4)
    );
    check(
        'unique RG retained array counts once',
        loaded.uniqueNormalArrayBytes === (rg ? size * size * 2 : 0)
    );
    check(
        'unique shared DEM counts once',
        loaded.uniqueDEMArrayBytes === size * size * 4
    );
    const uploadCount = events.filter(
        (e) => e.method === 'texSubImage2D'
    ).length;
    for (const t of [a.normalTex, b.normalTex, warm.normalTex])
        renderer.initTexture(t);
    render();
    check(
        'repeat draw/warm cache no texture uploads',
        events.filter((e) => e.method === 'texSubImage2D').length ===
            uploadCount
    );
    if (recover) {
        const lost = new Promise((r) =>
                canvas.addEventListener(
                    'webglcontextlost',
                    (e) => {
                        e.preventDefault();
                        r();
                    },
                    { once: true }
                )
            ),
            ext = gl.getExtension('WEBGL_lose_context');
        ext.loseContext();
        await lost;
        check('expected context loss', gl.getError() === gl.CONTEXT_LOST_WEBGL);
        const restored = new Promise((r) =>
            canvas.addEventListener('webglcontextrestored', r, { once: true })
        );
        await new Promise((r) => setTimeout(r, 100));
        generation++;
        ext.restoreContext();
        await restored;
    }
    check(
        'actual depth pixels survive restoration',
        equal(depthFrame, render())
    );
    const restoredFrame = render(),
        afterRestore = resourceStats([a, b, warm], [a.cacheKey, b.cacheKey]);
    if (!equal(beforeFrame, restoredFrame)) {
        const changes = [];
        let maxDelta = 0,
            differentBytes = 0;
        for (let i = 0; i < beforeFrame.length; i++)
            if (beforeFrame[i] !== restoredFrame[i]) {
                differentBytes++;
                maxDelta = Math.max(
                    maxDelta,
                    Math.abs(beforeFrame[i] - restoredFrame[i])
                );
                if (changes.length < 20)
                    changes.push({
                        i,
                        before: beforeFrame[i],
                        after: restoredFrame[i],
                    });
            }
        const png = (bytes) => {
            const c = document.createElement('canvas');
            c.width = 144;
            c.height = 112;
            c.getContext('2d').putImageData(
                new ImageData(new Uint8ClampedArray(bytes), 144, 112),
                0,
                0
            );
            return c.toDataURL('image/png').split(',')[1];
        };
        window.restoreDiagnostic = {
            differentBytes,
            maxDelta,
            changes,
            loaded,
            afterRestore,
            beforePNG: png(beforeFrame),
            afterPNG: png(restoredFrame),
        };
    }
    check(
        'actual terrain pixels survive restoration',
        equal(beforeFrame, restoredFrame)
    );
    check(
        'two uploads for the live normal handles',
        events.filter(
            (e) =>
                e.generation === generation &&
                e.method === 'texSubImage2D' &&
                afterRestore.normalHandles.includes(e.handle)
        ).length === 2
    );
    check(
        'restoration keeps unique source arrays',
        afterRestore.uniqueNormalArrayBytes === loaded.uniqueNormalArrayBytes &&
            afterRestore.uniqueDEMArrayBytes === loaded.uniqueDEMArrayBytes
    );
    disposeAllCachedTiles();
    const evicted = resourceStats([a, b, warm], []);
    check(
        'cache empty while three live owners survive',
        evicted.cache.entries === 0 &&
            evicted.rendererTextures === afterRestore.rendererTextures
    );
    a.dispose();
    activeTiles.delete(a.key);
    const afterFirst = resourceStats([b, warm], []);
    check(
        'warm owner protects first normal resource',
        afterFirst.uniqueNormalTextures === 2 &&
            afterFirst.rendererTextures === evicted.rendererTextures
    );
    check(
        'remaining owners still render after eviction',
        equal(beforeFrame, render())
    );
    warm.dispose();
    const warmReleaseError = gl.getError();
    check(
        'expected disposal axis after warm release',
        warmReleaseError === (!recover || guarded ? 0 : gl.INVALID_OPERATION),
        { warmReleaseError }
    );
    const lastOwner = resourceStats([b], []);
    check(
        'one normal remains for last live owner',
        lastOwner.uniqueNormalTextures === 1 &&
            lastOwner.normalGPUBytes === size * size * (rg ? 2 : 4)
    );
    check('last owner frame unchanged', equal(beforeFrame, render()));
    const finalNormal = b.normalTex;
    b.dispose();
    activeTiles.delete(b.key);
    const finalReleaseError = gl.getError();
    check(
        'expected disposal axis after last release',
        finalReleaseError === (!recover || guarded ? 0 : gl.INVALID_OPERATION),
        { finalReleaseError }
    );
    const released = resourceStats([], []);
    check(
        'all tile texture owners and GPU resources released',
        released.rendererTextures === auxiliaryTextureCount &&
            released.cache.entries === 0 &&
            released.uniqueNormalArrayBytes === 0 &&
            released.uniqueDEMArrayBytes === 0
    );
    check(
        'normal dispose listeners removed',
        !finalNormal._listeners?.dispose?.length
    );
    check(
        'manager tasks and in-flight queues empty',
        tileWorkerManager.tasks.size === 0 &&
            tileWorkerManager.inFlight.size === 0 &&
            tileWorkerManager.pendingQueue.length === 0
    );
    const instrumentationMs = observerMs - startObserver;
    check(
        'GL event collector budget <= 5 ms per cycle',
        instrumentationMs <= 5,
        { instrumentationMs }
    );
    const row = {
        cycle,
        size,
        rg,
        guarded,
        loaded,
        afterRestore,
        evicted,
        afterFirst,
        lastOwner,
        released,
        warmReleaseError,
        finalReleaseError,
        instrumentationMs,
        pixels: [...beforeFrame],
        depthPixels: [...depthFrame],
        shadowChangedPixels,
        normalRGBAComputedTransientBytes: size * size * 4,
        normalRGAdditionalPackingBytes: rg ? size * size * 2 : 0,
    };
    cycles.push({ ...row, pixels: undefined });
    return row;
};
window.weakSnapshot = () => {
    const result = {};
    for (const entry of window.transport.weak) {
        const key = entry.kind;
        result[key] ??= { observed: 0, alive: 0 };
        result[key].observed++;
        if (entry.ref.deref()) result[key].alive++;
    }
    return result;
};
window.finishChain = () => {
    for (const w of tileWorkerManager.workers) w.terminate();
    check('no error pending before complete teardown', gl.getError() === 0);
    const shadowTeardown = [];
    let cleanupStage = 'material-pool';
    for (const kind of [
        'Texture',
        'Framebuffer',
        'Renderbuffer',
        'Buffer',
        'Program',
        'Shader',
        'VertexArray',
    ]) {
        const method = 'delete' + kind,
            original = gl[method].bind(gl);
        gl[method] = (handle) => {
            const current = gl['is' + kind](handle);
            const result = original(handle);
            shadowTeardown.push({
                stage: cleanupStage,
                kind,
                handle: handleId(handle),
                current,
                error: gl.getError(),
            });
            return result;
        };
    }
    materialPool.disposeAll();
    cleanupStage = 'geometry-pool';
    disposeAllGeometries();
    cleanupStage = 'occluder';
    occluder.geometry.dispose();
    occluder.material.dispose();
    state.scene.remove(occluder);
    cleanupStage = 'shadow-target';
    light.shadow.dispose();
    const staleErrors = shadowTeardown.filter(
        (e) => e.stage === 'shadow-target' && e.error !== 0
    );
    check(
        'target teardown expected scoped guard outcome',
        window.extendedShadowGuard
            ? staleErrors.length === 0
            : staleErrors.length === 10,
        { staleErrors }
    );
    check(
        'all recorded errors are stale texture or framebuffer deletes',
        staleErrors.every(
            (e) =>
                !e.current &&
                e.error === gl.INVALID_OPERATION &&
                ['Texture', 'Framebuffer'].includes(e.kind)
        ),
        { staleErrors }
    );
    check(
        'shadow target textures released',
        renderer.info.memory.textures === 1
    );
    cleanupStage = 'renderer';
    renderer.dispose();
    const cleanupErrors = shadowTeardown.filter((e) => e.error !== 0);
    check(
        'all complete teardown errors are stale handle operations',
        cleanupErrors.every(
            (e) => !e.current && e.error === gl.INVALID_OPERATION
        ),
        { cleanupErrors }
    );
    if (window.extendedShadowGuard)
        check('complete teardown no GL errors', cleanupErrors.length === 0);
    const currentGeometryHandles = geometryHandles.filter(
        (e) => e.generation === generation
    );
    check(
        'current geometry handles observed',
        currentGeometryHandles.length > 0
    );
    check(
        'valid current geometry GPU handles also released',
        currentGeometryHandles.every(
            (e) => !e.ref.deref() || !gl['is' + e.kind](e.ref.deref())
        )
    );
    check(
        'geometry and material pools explicitly cleared',
        renderer.info.memory.geometries === 0
    );
    return {
        shadowTeardown,
        checks,
        cycles,
        events,
        transport: {
            posted: window.transport.posted,
            received: window.transport.received,
        },
    };
};
const shaderRecords = [];
window.observeShaderOwners = () => {
    for (const method of ['acquire', 'acquireDepth']) {
        const original = materialPool[method].bind(materialPool);
        materialPool[method] = (...args) => {
            const callback = args.at(-1);
            let material;
            args[args.length - 1] = function (shader, renderer) {
                callback.call(this, shader, renderer);
                shaderRecords.push({
                    generation,
                    uniforms: new WeakRef(shader.uniforms),
                    material: new WeakRef(material),
                });
            };
            args[args.length - 1].toString = () => callback.toString();
            material = original(...args);
            return material;
        };
    }
};
window.shaderOwnerSnapshot = () => {
    const buffers = new Set();
    let staleShadersWithNormals = 0,
        currentShadersWithNormals = 0,
        materialsWithHistoricalNormalUniform = 0;
    for (const entry of shaderRecords) {
        const uniforms = entry.uniforms.deref(),
            material = entry.material.deref(),
            normal = uniforms?.uNormalMap?.value;
        if (!normal) continue;
        if (material?.userData.shader?.uniforms === uniforms)
            currentShadersWithNormals++;
        else staleShadersWithNormals++;
        if (material && material.userData.shader?.uniforms !== uniforms)
            materialsWithHistoricalNormalUniform++;
        if (normal.image?.data) buffers.add(normal.image.data.buffer);
    }
    return {
        staleShadersWithNormals,
        currentShadersWithNormals,
        materialsWithHistoricalNormalUniform,
        uniqueHeldNormalBytes: [...buffers].reduce(
            (n, b) => n + b.byteLength,
            0
        ),
        observedShaders: shaderRecords.length,
    };
};
window.clearMaterialsOnly = () => materialPool.disposeAll();

window.boundedCollectionProbe = () => {
    let currentTexture = new THREE.Texture();
    const material = materialPool.acquire(true, (shader) => {
        shader.uniforms.uNormalMap = { value: currentTexture };
    });
    const generations = [];
    for (let i = 0; i < 200; i++) {
        const shader = { uniforms: {} };
        material.onBeforeCompile(shader, renderer);
        generations.push(new WeakRef(shader.uniforms));
    }
    materialPool.release(material);
    currentTexture = null;
    window.generationProbe = {
        generations: generations,
        material: new WeakRef(material),
    };
    return { generations: 200 };
};
window.generationCollectionSnapshot = () => ({
    collected: window.generationProbe.generations.filter((r) => !r.deref())
        .length,
    retainedNormalSlots: window.generationProbe.generations.filter(
        (r) => r.deref()?.uNormalMap?.value
    ).length,
});
window.runBasicCycles = async () => {
    state.IS_2D_MODE = true;
    const frames = [];
    let previous;
    for (let cycle = 1; cycle <= 2; cycle++) {
        configureFixture({
            elev: await blobRaster(512),
            color: await blobRaster(512, true),
        });
        const tile = new Tile(8192, 8192, 14, 'basic-' + cycle);
        activeTiles.set(tile.key, tile);
        await tile.load();
        await waitMeshes([tile]);
        const material = tile.mesh.material;
        check('actual 2D basic material', material.isMeshBasicMaterial);
        if (previous) check('actual 2D pool reuse', material === previous);
        frames.push([...render()]);
        tile.dispose();
        activeTiles.delete(tile.key);
        disposeAllCachedTiles();
        check(
            'actual 2D basic samplers released',
            ['uNormalMap', 'uElevationMap', 'uOverlayMap', 'uWaterMask'].every(
                (n) => !material.userData.shader.uniforms[n].value
            )
        );
        previous = material;
    }
    state.IS_2D_MODE = false;
    return frames;
};
