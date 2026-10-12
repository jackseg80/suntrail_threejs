import {measureCoverage} from './coverage.mjs';
const NativeWorker = window.Worker;
Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 2 });
window.transport = { posted: [], received: [], weak: [] };
window.Worker = class extends NativeWorker {
    constructor(...args) {
        super("/@fs/D:/Python/suntrail_threejs/outputs/progressive-terrain/normal-rg8-android-guards-prepared-2026-10-12/candidate/dist/assets/tileWorker-Bu16ucPf.js", args[1]);
        this.addEventListener('message', ({ data }) => {
            if (data.error) throw new Error(data.error);
            window.transport.received.push({
                id: data.id,
                normalBytes: data.normalPixels?.data.byteLength ?? 0,
                kind: data.normalPixels ? 'RG' : 'bitmap',
            });
            for (const [kind, object] of [
                ['normal-buffer', data.normalPixels?.data],
                ['dem-buffer', data.pixelData],
                ['normal-bitmap', data.normalBitmap],
                ['elev-bitmap', data.elevBitmap],
                ['color-bitmap', data.colorBitmap],
            ])
                if (object)
                    window.transport.weak.push({
                        kind,
                        task: data.id,
                        ref: new WeakRef(object),
                    });
        });
    }
    postMessage(data, ...args) {
        window.transport.posted.push({
            id: data.id,
            type: data.type ?? 'load',
            rg: data.useRGNormalTexture ?? false,
        });
        return super.postMessage(data, ...args);
    }
};
await import('./fixture.mjs');

window.coverageResults=[];
window.coverageProbe=async ({renderer,camera,scene,shadow,tiles})=>{
 const testCamera=camera.clone(),tile=tiles[0],radius=tile.tileSizeMeters*.2;
 testCamera.left=-radius;testCamera.right=radius;testCamera.top=radius;testCamera.bottom=-radius;testCamera.up.set(0,0,-1);testCamera.position.set(tile.worldX,5000,tile.worldZ);testCamera.lookAt(tile.worldX,0,tile.worldZ);testCamera.updateProjectionMatrix();testCamera.updateMatrixWorld();
 const original=tiles.map(t=>({t,shader:t.mesh.material.userData.shader,fallback:t.usesFallbackColor})),before={textures:renderer.info.memory.textures,render:{...renderer.info.render},target:renderer.getRenderTarget(),clear:renderer.getClearColor(shadow.texture.isTexture?tiles[0].mesh.material.color.clone():null).toArray(),alpha:renderer.getClearAlpha(),shadow:renderer.shadowMap.enabled};
 const run=(name,expected,changes)=>{try{changes?.();const r=measureCoverage({renderer,camera:testCamera,scene,shadow,tiles});window.coverageResults.push({name,expected,...r});if(r.admitted!==expected)throw Error('Coverage gate mismatch '+name);if(renderer.info.memory.textures!==before.textures)throw Error('Coverage texture leak');if(tiles.some((t,i)=>t.mesh.material.userData.shader!==original[i].shader))throw Error('Original shader mutated');}finally{for(const o of original)o.t.usesFallbackColor=o.fallback;}};
 run('complete-real-Tile',true);
 run('fallback-is-not-coverage',false,()=>{for(const t of tiles)t.usesFallbackColor=true;});
 testCamera.left=-tile.tileSizeMeters*1.5;testCamera.right=tile.tileSizeMeters*1.5;testCamera.top=tile.tileSizeMeters*1.5;testCamera.bottom=-tile.tileSizeMeters*1.5;testCamera.updateProjectionMatrix();run('same-tile-count-larger-footprint',false);
 const empty=measureCoverage({renderer,camera:testCamera,scene,shadow,tiles:[]});window.coverageResults.push({name:'empty',...empty});if(empty.ratio!==0||empty.admitted)throw Error('Empty coverage credited');
 if(renderer.getRenderTarget()!==before.target||renderer.getClearAlpha()!==before.alpha||renderer.shadowMap.enabled!==before.shadow||renderer.info.render.frame!==before.render.frame+4||Object.keys(before.render).some(k=>k!=='frame'&&renderer.info.render[k]!==before.render[k])||JSON.stringify(renderer.getClearColor(tiles[0].mesh.material.color.clone()).toArray())!==JSON.stringify(before.clear))throw Error('Renderer state or monotonic counter not preserved');
};