import fs from 'node:fs';
import crypto from 'node:crypto';
export const main = 'D:/Python/suntrail_threejs';
export const root =
    main + '/outputs/progressive-terrain/normal-residency-local-2026-10-12';
export const served = [];
function once(code, anchor, replacement) {
    if (code.split(anchor).length !== 2)
        throw new Error('Residence source anchor drift: ' + anchor);
    return code.replace(anchor, replacement);
}
export function patch(code, file) {
    if (file === 'tileCache.ts')
        return (
            code +
            `\nimport {cacheManifest as residencyCacheManifest} from ${JSON.stringify(root + '/residency.mjs')};\nexport function __residencyCache(){return residencyCacheManifest(dataCache.entries(),activeCacheKeys);}\n`
        );
    if (file === 'terrain/tileQueue.ts')
        return (
            code +
            `\nexport function __residencyQueue(){if(loadQueue.size>256||buildQueue.length>256)throw new Error('Residence queue bound exceeded');return {loadKeys:[...loadQueue].map(t=>t.key).sort(),buildKeys:buildQueue.map(t=>t.key).sort(),loading:loadingCount,processingLoad:isProcessingQueue,processingBuild:isProcessingBuildQueue};}\n`
        );
    if (file === 'workerManager.ts')
        return once(
            code,
            '    constructor(poolSize?: number) {',
            `    __residencyWorkers(){return {tasks:this.tasks.size,pending:this.pendingQueue.length,inFlight:this.inFlight.size,dispatched:this.taskWorkerMap.size,busyWorkers:[...this.workerLoadCounts.values()].filter(n=>n>0).length};}\n    constructor(poolSize?: number) {`
        );
    if (file === 'terrain.ts')
        return (
            code +
            `\nimport {__residencyCache} from './tileCache';\nimport {__residencyQueue} from './terrain/tileQueue';\nimport {tileWorkerManager as residencyWorker} from './workerManager';\nimport {residenceSnapshot as residencySnapshot} from ${JSON.stringify(root + '/residency.mjs')};\nif(new URLSearchParams(location.search).get('mode')==='test') (globalThis as any).__residencyDiagnostic={schema:1,snapshot(){return residencySnapshot({state,active:activeTiles,fading:fadingOutTiles,cache:__residencyCache,queue:__residencyQueue,workers:()=>residencyWorker.__residencyWorkers(),prefetch:()=>{if(prefetchKeys.size>256)throw new Error('Residence prefetch bound exceeded');return [...prefetchKeys].sort();}});}};\n`
        );
}
export function plugin() {
    return {
        name: 'diagnostic-residence-readonly',
        enforce: 'pre',
        transform(code, id) {
            const p = id.replaceAll('\\', '/').split('?')[0],
                prefix = main + '/src/modules/';
            if (!p.startsWith(prefix)) return;
            const file = p.slice(prefix.length),
                out = patch(code, file);
            if (out !== undefined) {
                served.push({
                    file,
                    inputSHA256: crypto
                        .createHash('sha256')
                        .update(code)
                        .digest('hex'),
                    outputSHA256: crypto
                        .createHash('sha256')
                        .update(out)
                        .digest('hex'),
                });
                return out;
            }
        },
    };
}
export function saveEvidence(variant) {
    fs.writeFileSync(
        root + '/served-' + variant + '.json',
        JSON.stringify(served, null, 2) + '\n'
    );
}
