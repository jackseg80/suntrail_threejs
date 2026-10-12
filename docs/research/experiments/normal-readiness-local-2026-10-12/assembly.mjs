import { plugin as measurementPlugin } from '../normal-window-local-2026-10-12/assembly.mjs';
export const main = 'D:/Python/suntrail_threejs',
    root =
        main + '/outputs/progressive-terrain/normal-readiness-local-2026-10-12';
function once(code, anchor, replacement) {
    if (code.split(anchor).length !== 2)
        throw Error('Readiness source anchor drift: ' + anchor);
    return code.replace(anchor, replacement);
}
export function plugin() {
    const previous = measurementPlugin();
    return {
        ...previous,
        name: 'diagnostic-readiness-and-budget-detail',
        transform(code, id) {
            let assembled = previous.transform(code, id) ?? code;
            const file = id.replaceAll('\\', '/').split('?')[0];
            if (file === main + '/src/modules/terrain/tileQueue.ts')
                assembled += `\nexport function __residencyReadinessQueue(){return {loadCount:loadQueue.size,buildCount:buildQueue.length,loading:loadingCount,processingLoad:isProcessingQueue,processingBuild:isProcessingBuildQueue};}\n`;
            if (file === main + '/src/modules/workerManager.ts') {
                assembled = once(
                    assembled,
                    '    constructor(poolSize?: number) {',
                    `    __residencyReadinessWorkers(){return readReadyWorkers({tasks:this.tasks,pendingQueue:this.pendingQueue,inFlight:this.inFlight,taskWorkerMap:this.taskWorkerMap,workerLoadCounts:this.workerLoadCounts});}\n    constructor(poolSize?: number) {`
                );
                assembled += `\nimport {readinessWorkers as readReadyWorkers} from ${JSON.stringify(root + '/runtime.mjs')};\n`;
            }
            if (file === main + '/src/modules/terrain.ts')
                assembled += `\nimport {__residencyReadinessQueue} from './terrain/tileQueue';\nimport {readinessSnapshot as readReadySnapshot,instrumentedSnapshot as readInstrumentedSnapshot} from ${JSON.stringify(root + '/runtime.mjs')};\nif(new URLSearchParams(location.search).get('mode')==='test'){const bridge=(globalThis as any).__residencyDiagnostic;bridge.ready=()=>readReadySnapshot({state,active:activeTiles,fading:fadingOutTiles,queue:__residencyReadinessQueue,workers:()=>residencyWorker.__residencyReadinessWorkers(),prefetchCount:()=>prefetchKeys.size});bridge.snapshot=()=>readInstrumentedSnapshot({state,active:activeTiles,fading:fadingOutTiles,cache:__residencyCache,queue:__residencyQueue,workers:()=>residencyWorker.__residencyWorkers(),prefetch:()=>{if(prefetchKeys.size>256)throw new Error('Residence prefetch bound exceeded');return [...prefetchKeys].sort();}});}\n`;
            return assembled !== code ? assembled : undefined;
        },
    };
}
