import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import {
    candidateEntries as rgEntries,
    plugin as rgPlugin,
} from '../normal-rg8-wiring-local-2026-10-11/prepare.mjs';
import {
    candidateEntries as poolEntries,
    plugin as poolPlugin,
} from '../normal-sampler-pool-local-2026-10-11/prepare.mjs';
import { patchModule } from '../normal-restore-disposal-local-2026-10-11/patch.mjs';
export const root = path
    .dirname(fileURLToPath(import.meta.url))
    .replaceAll('\\', '/');
export const main = 'D:/Python/suntrail_threejs';
export const donorRoot =
    main +
    '/outputs/progressive-terrain/loading-phase-summary-android-prepared-2026-10-11';
export const hash = (bytes) =>
    crypto.createHash('sha256').update(bytes).digest('hex');
export const readJSON = (file) => JSON.parse(fs.readFileSync(file));
export const save = (name, data) =>
    fs.writeFileSync(root + '/' + name, JSON.stringify(data, null, 2) + '\n', {
        flag: 'wx',
    });
export const bridge = (variant) => `
import {getTileCacheStats as normalCacheStats} from './tileCache';
if(new URLSearchParams(location.search).get('mode')==='test'){
 (globalThis as any).__normalDiagnostic={
  schema:1,variant:${JSON.stringify(variant)},rg:${variant === 'candidate'},guarded:${variant === 'candidate'},boundedPool:${variant === 'candidate'},
  get state(){return state;},get activeTiles(){return activeTiles;},get fadingOutTiles(){return fadingOutTiles;},
  snapshot(){
   const started=performance.now();
   if(activeTiles.size+fadingOutTiles.size>128)throw new Error('Normal diagnostic tile bound exceeded');
   const normalTextures=new Set<any>(),normalBuffers=new Set<ArrayBuffer>();
   let loaded=0,rgTextures=0,bitmapTextures=0;
   for(const tile of [...activeTiles.values(),...fadingOutTiles.values()]){
    if(tile.status==='loaded')loaded++;
    const texture=(tile as any).normalTex;
    if(!texture||normalTextures.has(texture))continue;
    normalTextures.add(texture);
    if(texture.isDataTexture){rgTextures++;if(texture.image?.data?.buffer)normalBuffers.add(texture.image.data.buffer);}
    else bitmapTextures++;
   }
   const observation={schema:1,variant:${JSON.stringify(variant)},is2D:state.IS_2D_MODE,active:activeTiles.size,fading:fadingOutTiles.size,loaded,
    normalTextures:normalTextures.size,rgTextures,bitmapTextures,uniqueNormalBufferBytes:[...normalBuffers].reduce((n,b)=>n+b.byteLength,0),
    rendererTextures:state.renderer?.info.memory.textures??null,rendererGeometries:state.renderer?.info.memory.geometries??null,
    cache:normalCacheStats(),observerMs:performance.now()-started};
   if(observation.observerMs>5)throw new Error('Normal diagnostic observer budget exceeded');
   return observation;
  }
 };
}
`;
export function entries(variant) {
    assert(['reference', 'candidate'].includes(variant));
    return variant === 'candidate'
        ? new Map([...rgEntries(), ...poolEntries()])
        : new Map();
}
export function plugins(variant, served = []) {
    const virtual = rgPlugin();
    return [
        ...(variant === 'candidate'
            ? [
                  poolPlugin(served),
                  {
                      ...virtual,
                      load(id) {
                          const result = virtual.load(id.split('?')[0]);
                          if (result !== undefined)
                              served.push({
                                  id,
                                  sha256: hash(result),
                                  kind: 'RG',
                              });
                          return result;
                      },
                      transform(code, id) {
                          const result = virtual.transform(
                              code,
                              id.split('?')[0]
                          );
                          if (result !== undefined)
                              served.push({
                                  id,
                                  sha256: hash(result),
                                  kind: 'RG',
                              });
                          return result;
                      },
                  },
              ]
            : []),
        {
            name: 'normal-diagnostic-assembly',
            enforce: 'pre',
            transform(code, id) {
                const file = id.replaceAll('\\', '/').split('?')[0];
                if (
                    file ===
                        main + '/node_modules/three/build/three.module.js' &&
                    variant === 'candidate'
                ) {
                    const result = patchModule(code);
                    served.push({
                        id,
                        sha256: hash(result),
                        kind: 'deletion-guard',
                    });
                    return result;
                }
                if (file === main + '/src/modules/terrain.ts') {
                    const result = code + bridge(variant);
                    served.push({
                        id,
                        sha256: hash(result),
                        kind: 'diagnostic-only',
                    });
                    return result;
                }
            },
        },
    ];
}
