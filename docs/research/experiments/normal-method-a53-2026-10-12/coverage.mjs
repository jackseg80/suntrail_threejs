// Full drawing-buffer coverage, outside all performance/PSS measurement windows.
export function measureCoverage({
    renderer,
    camera,
    scene,
    shadow,
    tiles,
    maxMs = 1500,
}) {
    const started = performance.now();
    if (
        !renderer ||
        !camera ||
        !scene ||
        !shadow?.isWebGLRenderTarget ||
        !Array.isArray(tiles) ||
        tiles.length > 128
    )
        throw Error('Bounded live scene/target required');
    if (maxMs !== 1500) throw Error('Fixed preparation budget required');
    const size = renderer.getDrawingBufferSize({
        set(x, y) {
            this.x = x;
            this.y = y;
            return this;
        },
        floor() {
            this.x = Math.floor(this.x);
            this.y = Math.floor(this.y);
            return this;
        },
    });
    if (
        !Number.isInteger(size.x) ||
        !Number.isInteger(size.y) ||
        size.x < 1 ||
        size.y < 1 ||
        size.x * size.y > 4_000_000
    )
        throw Error('Drawing buffer bounds');
    const target = shadow.clone(),
        maskScene = new scene.constructor(),
        materials = [];
    target.setSize(size.x, size.y);
    target.samples = 0;
    const viewport = renderer.getViewport(shadow.viewport.clone()),
        scissor = renderer.getScissor(shadow.scissor.clone()),
        scissorTest = renderer.getScissorTest();
    const oldTarget = renderer.getRenderTarget(),
        oldFace = renderer.getActiveCubeFace(),
        oldLevel = renderer.getActiveMipmapLevel();
    const clearColor = renderer.getClearColor({
            copy(c) {
                this.color = c.clone();
                return this;
            },
        }).color,
        alpha = renderer.getClearAlpha(),
        autoClear = renderer.autoClear,
        shadows = renderer.shadowMap.enabled;
    const renderInfo = { ...renderer.info.render };
    let valid = 0,
        invalid = 0,
        unknown = 0;
    try {
        for (const tile of tiles) {
            const mesh = tile.mesh,
                source = mesh?.material,
                compiled = source?.userData?.shader;
            if (!mesh?.visible || !compiled?.vertexShader) continue;
            if (Array.isArray(source))
                throw Error('Material arrays unsupported');
            const ready =
                tile.status === 'loaded' &&
                !tile.dataMode2D &&
                !tile.usesFallbackColor &&
                !!tile.pixelData &&
                !!tile.elevationTex &&
                !!tile.colorTex &&
                !!tile.normalTex &&
                source.opacity >= 0.999 &&
                compiled.uniforms.uNormalMap?.value === tile.normalTex;
            const material = new source.constructor();
            materials.push(material);
            for (const name of [
                'side',
                'shadowSide',
                'vertexColors',
                'flatShading',
                'wireframe',
                'alphaTest',
                'precision',
                'glslVersion',
                'clippingPlanes',
                'clipIntersection',
                'clipShadows',
                'fog',
                'toneMapped',
                'map',
                'normalMap',
                'displacementMap',
                'alphaMap',
                'bumpMap',
                'roughnessMap',
                'metalnessMap',
                'aoMap',
                'lightMap',
                'envMap',
            ])
                if (name in source) material[name] = source[name];
            material.defines = { ...source.defines };
            material.transparent = false;
            material.blending = 0;
            material.depthWrite = true;
            material.depthTest = true;
            material.opacity = 1;
            material.onBeforeCompile = (shader) => {
                shader.vertexShader = compiled.vertexShader;
                for (const [name, uniform] of Object.entries(compiled.uniforms))
                    if (/^u[A-Z]/.test(name))
                        shader.uniforms[name] = { value: uniform.value };
                shader.fragmentShader =
                    'void main(){gl_FragColor=vec4(' +
                    (ready ? '0.0,1.0,0.0' : '1.0,0.0,0.0') +
                    ',1.0);}';
            };
            material.customProgramCacheKey = () =>
                ready
                    ? 'normal-coverage-valid-v1'
                    : 'normal-coverage-invalid-v1';
            mesh.updateWorldMatrix(true, false);
            const copy = new mesh.constructor(mesh.geometry, material);
            copy.matrixAutoUpdate = false;
            copy.matrix.copy(mesh.matrixWorld);
            copy.renderOrder = mesh.renderOrder;
            copy.frustumCulled = mesh.frustumCulled;
            copy.layers.mask = mesh.layers.mask;
            maskScene.add(copy);
        }
        renderer.shadowMap.enabled = false;
        renderer.autoClear = true;
        renderer.setRenderTarget(target);
        renderer.setScissorTest(false);
        renderer.setClearColor(0, 0);
        renderer.clear();
        renderer.render(maskScene, camera);
        const pixels = new Uint8Array(size.x * size.y * 4);
        renderer.readRenderTargetPixels(target, 0, 0, size.x, size.y, pixels);
        for (let i = 0; i < pixels.length; i += 4) {
            if (
                pixels[i] === 0 &&
                pixels[i + 1] === 255 &&
                pixels[i + 2] === 0 &&
                pixels[i + 3] === 255
            )
                valid++;
            else if (
                pixels[i] === 255 &&
                pixels[i + 1] === 0 &&
                pixels[i + 2] === 0 &&
                pixels[i + 3] === 255
            )
                invalid++;
            else if (
                pixels[i] ||
                pixels[i + 1] ||
                pixels[i + 2] ||
                pixels[i + 3]
            )
                unknown++;
        }
    } finally {
        renderer.setRenderTarget(oldTarget, oldFace, oldLevel);
        renderer.setViewport(viewport);
        renderer.setScissor(scissor);
        renderer.setScissorTest(scissorTest);
        renderer.setClearColor(clearColor, alpha);
        renderer.autoClear = autoClear;
        renderer.shadowMap.enabled = shadows;
        for (const material of materials) material.dispose();
        target.dispose();
        const frame = renderer.info.render.frame;
        Object.assign(renderer.info.render, renderInfo, { frame });
    }
    if (unknown) throw Error('Unknown coverage-mask colors');
    const elapsedMs = performance.now() - started;
    if (elapsedMs > maxMs) throw Error('Coverage preparation budget exceeded');
    return {
        method: 'full-viewport-displaced-terrain-mask',
        width: size.x,
        height: size.y,
        totalPixels: size.x * size.y,
        validPixels: valid,
        invalidPixels: invalid,
        uncoveredPixels: size.x * size.y - valid - invalid,
        ratio: valid / (size.x * size.y),
        admitted: valid / (size.x * size.y) >= 0.95,
        elapsedMs,
        actualDrawingBuffer: true,
        performanceWindow: false,
        nativeQualified: false,
    };
}
