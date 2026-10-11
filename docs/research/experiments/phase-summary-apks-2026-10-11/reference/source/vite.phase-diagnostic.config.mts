import base from './vite.config.mts';
import {defineConfig,mergeConfig} from 'vite';
export default defineConfig(mergeConfig(base,{cacheDir:"D:\\Python\\suntrail_threejs\\outputs\\progressive-terrain\\loading-phase-summary-android-prepared-2026-10-11/reference/vite-cache",plugins:[{name:'zoom-continuity-diagnostic-bridge',enforce:'pre',transform(code,id){if(id.replaceAll('\\','/').endsWith('/src/modules/terrain.ts'))return code+`
import {getTileDiagnosticSnapshot as diagnosticSnapshot} from './tileDiagnostics';
import {getTileCacheStats as diagnosticCacheStats} from './tileCache';
import {loadQueue as diagnosticLoadQueue} from './terrain/tileQueue';
if(new URLSearchParams(location.search).get('mode')==='test'){(globalThis as any).__zoomDiagnostic={get state(){return state;},get activeTiles(){return activeTiles;},get fadingOutTiles(){return fadingOutTiles;},get loadQueue(){return diagnosticLoadQueue;},snapshot:diagnosticSnapshot,cacheStats:diagnosticCacheStats};}
`;}}]}));
