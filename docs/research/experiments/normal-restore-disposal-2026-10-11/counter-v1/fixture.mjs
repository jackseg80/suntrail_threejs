import * as THREE from 'three';
import { normalTexture } from '../normal-texture-audit-local-2026-10-11/tile-factory.mjs';
import { terrainNormalPixels } from '/@fs/D:/Python/suntrail_threejs/src/workers/terrainNormals.ts';
import {
    addToCache,
    retainCachedTileData,
    releaseCachedTileData,
    disposeAllCachedTiles,
} from '/@fs/D:/Python/suntrail_threejs/src/modules/tileCache.ts';

window.runCase = async ({ scenario, compact, candidate }) => {
    const checks = [],
        snapshots = [],
        oldInfos = [];
    const check = (label, ok, detail = null) => {
        checks.push({ label, passed: !!ok, detail });
        if (!ok) throw new Error(label + ': ' + JSON.stringify(detail));
    };
    const canvas = document.createElement('canvas');
    document.body.appendChild(canvas);
    const gl = canvas.getContext('webgl2');
    check('WebGL2 available', !!gl);
    const renderer = new THREE.WebGLRenderer({
        canvas,
        context: gl,
        antialias: false,
    });
    renderer.setSize(5, 3, false);
    const debug = gl.getExtension('WEBGL_debug_renderer_info');
    const environment = {
        revision: THREE.REVISION,
        version: gl.getParameter(gl.VERSION),
        renderer: gl.getParameter(debug.UNMASKED_RENDERER_WEBGL),
    };
    const pixels = terrainNormalPixels(
        new Uint8ClampedArray(60),
        5,
        3,
        10,
        compact,
        (x, y) => x * x * 0.1 + y * 0.8
    );
    const surface = new OffscreenCanvas(5, 3);
    surface.getContext('2d').putImageData(new ImageData(pixels, 5, 3), 0, 0);
    const bitmap = surface.transferToImageBitmap(),
        texture = normalTexture(bitmap);
    const clone = scenario === 'clones' ? texture.clone() : null;
    const textures = () => renderer.info.memory.textures;
    const error = (label) => {
        const e = gl.getError();
        check(label, e === 0, { error: e });
    };
    const listenerCount = (t) => t._listeners?.dispose?.length ?? 0;
    const read = (t) => {
        const scene = new THREE.Scene(),
            geometry = new THREE.PlaneGeometry(2, 2),
            material = new THREE.ShaderMaterial({
                uniforms: { map: { value: t } },
                vertexShader:
                    'varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
                fragmentShader:
                    'uniform sampler2D map; varying vec2 v; void main(){gl_FragColor=texture2D(map,v);}',
                depthTest: false,
                depthWrite: false,
            });
        scene.add(new THREE.Mesh(geometry, material));
        renderer.render(scene, new THREE.Camera());
        const out = new Uint8Array(60);
        gl.readPixels(0, 0, 5, 3, gl.RGBA, gl.UNSIGNED_BYTE, out);
        geometry.dispose();
        material.dispose();
        check(
            'normal pixels exact',
            out.every((v, i) => v === pixels[i]),
            { actual: [...out], expected: [...pixels] }
        );
        error('read no GL error');
    };
    renderer.initTexture(texture);
    if (clone) renderer.initTexture(clone);
    check('initial one GPU allocation', textures() === 1);
    error('initial upload no error');
    read(texture);
    if (scenario === 'cache') {
        const elev = new THREE.Texture(),
            color = new THREE.Texture();
        addToCache('restore-audit-1', elev, null, color, null, texture);
        addToCache('restore-audit-2', elev, null, color, null, texture);
        retainCachedTileData({
            elev: null,
            color: null,
            overlay: null,
            normal: texture,
        });
        retainCachedTileData({
            elev: null,
            color: null,
            overlay: null,
            normal: texture,
        });
    }
    const losses = scenario === 'five-restores' ? 5 : 1;
    const extension = gl.getExtension('WEBGL_lose_context');
    for (let i = 0; i < losses; i++) {
        oldInfos.push(renderer.info);
        const lost = new Promise((resolve) =>
            canvas.addEventListener(
                'webglcontextlost',
                (event) => {
                    event.preventDefault();
                    resolve();
                },
                { once: true }
            )
        );
        extension.loseContext();
        await lost;
        check(
            'expected context lost only',
            gl.getError() === gl.CONTEXT_LOST_WEBGL
        );
        const restored = new Promise((resolve) =>
            canvas.addEventListener('webglcontextrestored', resolve, {
                once: true,
            })
        );
        await new Promise((resolve) => setTimeout(resolve, 100));
        extension.restoreContext();
        await restored;
        error('restore event no error');
        check('restored renderer starts with no GPU texture', textures() === 0);
        if (scenario !== 'no-reupload') {
            renderer.initTexture(texture);
            if (clone) renderer.initTexture(clone);
            error('restored upload no error');
            check('shared source remains one GPU allocation', textures() === 1);
            read(clone ?? texture);
        }
        snapshots.push({
            restoration: i + 1,
            textures: textures(),
            normalListeners: listenerCount(texture),
            cloneListeners: clone ? listenerCount(clone) : null,
            bitmapWidth: bitmap.width,
        });
    }
    let firstRelease = null;
    if (scenario === 'cache') {
        disposeAllCachedTiles();
        check('cache eviction keeps live normal GPU', textures() === 1);
        error('cache eviction no error');
        releaseCachedTileData({
            elev: null,
            color: null,
            overlay: null,
            normal: texture,
        });
        check('first live owner keeps normal GPU', textures() === 1);
        error('first owner release no error');
        read(texture);
        releaseCachedTileData({
            elev: null,
            color: null,
            overlay: null,
            normal: texture,
        });
    } else if (clone) {
        clone.dispose();
        firstRelease = {
            error: gl.getError(),
            textures: textures(),
            bitmapWidth: bitmap.width,
        };
        check(
            'first shared source release no error',
            firstRelease.error === 0,
            firstRelease
        );
        check(
            'shared source keeps current GPU for sibling',
            firstRelease.textures === 1
        );
        read(texture);
        texture.dispose();
    } else texture.dispose();
    const final = {
        error: gl.getError(),
        textures: textures(),
        bitmapWidth: bitmap.width,
        normalListeners: listenerCount(texture),
        cloneListeners: clone ? listenerCount(clone) : null,
        oldTextureCounts: oldInfos.map((info) => info.memory.textures),
    };
    check(
        'final error matches variant',
        final.error === (candidate ? 0 : gl.INVALID_OPERATION),
        final
    );
    check(
        'all current GPU normal allocations released',
        final.textures === 0,
        final
    );
    check(
        'all prior generation texture bookkeeping released',
        final.oldTextureCounts.every((n) => n === 0),
        final
    );
    check(
        'all disposal listeners removed after last owner',
        final.normalListeners === 0 && (!clone || final.cloneListeners === 0),
        final
    );
    check(
        'bitmap still open after GPU release',
        bitmap.width === 5 && bitmap.height === 3
    );
    // Repeated dispose is harmless and retained data supports a fresh upload.
    texture.dispose();
    error('idempotent release no error');
    renderer.initTexture(texture);
    error('fresh upload no error');
    check('fresh upload one current GPU allocation', textures() === 1);
    read(texture);
    texture.dispose();
    error('fresh dispose no error');
    check('fresh dispose releases current GPU', textures() === 0);
    bitmap.close();
    check('bitmap closed by test only after all owners', bitmap.width === 0);
    renderer.dispose();
    canvas.remove();
    return {
        scenario,
        compact,
        candidate,
        environment,
        checks,
        snapshots,
        firstRelease,
        final,
        glMethodsWrapped: false,
        limits: [
            'Synthetic local normals; no complete app recovery or WebView validation',
            'Candidate patches only deletion of invalid texture handles, not accumulated live listeners or other renderer resources',
            'No GPU/PSS/FPS or power saving measured',
        ],
    };
};
