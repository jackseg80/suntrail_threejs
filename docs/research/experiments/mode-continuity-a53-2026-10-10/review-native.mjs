import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {currentChecks} from '../loading-3d-current-attribution-local-2026-10-10/page-pilot.mjs';
import {auditTraces} from '../loading-attribution-local-2026-10-09/intervals.mjs';
import {order,sameInitial,finalReleased} from './protocol.mjs';
const root=path.dirname(fileURLToPath(import.meta.url)),name=process.argv[2];
assert(/^native-v[1-9]\d*-mode-continuity$/.test(name??''));
const out=root+'/'+name,read=(dir,n)=>JSON.parse(fs.readFileSync(dir+'/'+n+'.json'));
assert(!fs.existsSync(out+'/review.json'),'Preserve consumed review');
const execution=read(out,'execution'),cleanup=read(out,'cleanup'),durability=read(out,'settings-durability');
assert(execution.completed===true,'Four completed passes required');
assert(Object.values(cleanup.checks).every(v=>v===true));assert(durability.survivesRestart);
let initial;
const runs=order.map((variant,i)=>{
  const directory='pass-'+(i+1)+'-'+variant,dir=out+'/'+directory;
  const before=read(dir,'before-page'),after=read(dir,'after-page'),command=read(dir,'command'),o=read(dir,'observation');
  const native=read(dir,'native'),pose=read(dir,'initial-grid-and-pose');
  if(initial)assert(sameInitial(initial,pose));else initial=pose;
  const checks={...currentChecks(before,after,command,o),real3DFinalAndBackdropsReleased:finalReleased(o)};
  assert.deepEqual(checks,read(dir,'page-checks'));assert(Object.values(checks).every(v=>v===true));
  assert(native.pidStable&&native.errors.length===0);assert.equal(native.variant,variant);
  assert(Object.values(read(dir,'page-cleanup')).every(Boolean));
  const traces=auditTraces(after.tiles.traces).filter(r=>r.trace.mode==='3d'&&!r.trace.cacheOnly&&r.trace.startedAtMs>=command.startMs);
  const first=phase=>{
    const times=traces.flatMap(r=>r.phases.get(phase)??[]).filter(t=>t>=command.startMs);
    return times.length?Math.min(...times)-command.startMs:null;
  };
  const samples=o.samples.filter(s=>s.beginMs>=command.startMs&&!s.mode2D);
  const image=t=>t.mesh&&t.status==='loaded'&&!t.fallbackColor&&Number.isFinite(t.opacity)&&t.opacity>0;
  const timeline=samples.map(s=>({afterCommandMs:s.beginMs-command.startMs,
    activeReal3D:s.active.filter(t=>t.mode2D===false&&image(t)).length,
    activeImages:s.active.filter(image).length,retained2DImages:s.retained.filter(t=>t.mode2D===true&&image(t)).length,
    retained:s.retained.length,pending:s.pending.length}));
  const empty=timeline.filter(s=>s.activeImages+s.retained2DImages===0);
  const complete=samples.find(s=>s.active.length>0&&s.pending.length===0&&!s.processing&&s.retained.length===0&&
    s.active.every(t=>t.mode2D===false&&t.status==='loaded'&&t.mesh&&!t.fallbackColor&&t.opacity>=0.999));
  const memory=['before-2d','transition-3s','transition-8s','after'].map(phase=>({phase,...read(dir,phase+'-memory')}));
  assert(memory.every(m=>m.thermal===0&&Number.isFinite(m.combinedPssKiB)&&m.rendererPssKiB>0));
  const peak=Math.max(...memory.map(m=>m.combinedPssKiB)),base=memory[0].combinedPssKiB;
  const brackets=read(dir,'capture-memory-brackets');
  for(const b of brackets)assert(b.beforeCapture.timeOrigin===before.timeOrigin&&b.afterCapture.timeOrigin===before.timeOrigin&&
    b.afterMemory.timeOrigin===before.timeOrigin&&b.beforeCapture.nowMs<=b.afterCapture.nowMs&&b.afterCapture.nowMs<=b.afterMemory.nowMs);
  const nativeCaptureTimes=brackets.map(b=>({tag:b.tag,targetMs:b.targetMs,
    earliestMs:b.beforeCapture.nowMs-command.startMs,latestMs:b.afterCapture.nowMs-command.startMs,
    memoryEndedMs:b.afterMemory.nowMs-command.startMs}));
  const evidence=fs.readdirSync(dir).filter(f=>fs.statSync(dir+'/'+f).isFile()).map(file=>({file:directory+'/'+file,
    bytes:fs.statSync(dir+'/'+file).size,sha256:crypto.createHash('sha256').update(fs.readFileSync(dir+'/'+file)).digest('hex')}));
  return {pass:i+1,variant,checks,initialLoaded2D:pose.keys.length,samples:samples.length,
    timing:{first3DLoadMs:first('load-started'),first3DMeshMs:first('mesh-added'),first3DRenderSubmittedMs:first('first-render-submitted'),
      allRealOpaqueActiveQueueEmptyAndReleasedSampleMs:complete?complete.beginMs-command.startMs:null},
    sampledContinuity:{emptyImageSamples:empty.length,firstEmptyMs:empty[0]?.afterCommandMs??null,
      lastEmptyMs:empty.at(-1)?.afterCommandMs??null,maxRetained2DImages:Math.max(0,...timeline.map(s=>s.retained2DImages)),
      maxSampleGapMs:Math.max(0,...samples.slice(1).map((s,j)=>s.beginMs-samples[j].beginMs)),
      finalRetained:timeline.at(-1)?.retained},
    memory:{snapshots:memory,beforeKiB:base,maxRecordedKiB:peak,maxRecordedIncreaseKiB:peak-base,afterKiB:memory.at(-1).combinedPssKiB,
      sameRendererPids:memory.every(m=>JSON.stringify(m.rendererPids)===JSON.stringify(memory[0].rendererPids))},
    nativeCaptureTimes,timeline,evidence};
});
const result={at:new Date().toISOString(),campaign:name,sourceHEAD:'972166772c256dac58009e4eba6fbdff32e91810',
  protocolQualified:true,runs,restoration:cleanup.checks,settingsDurable:true,
  visualReviewPending:true,globalQualification:false,performanceGainQualified:false,
  limits:['Four passages on one A53 with retained caches and settled 2D; not a cold-cache benchmark or general phone result.',
    'Tile meshes/opacity and retained images are sampled scene state, not presented pixel coverage or frustum proof.',
    'First render submission is CPU submission, not display presentation. Native screenshots need separate visual review.',
    'PSS values are four snapshots with capture overhead per passage, not certified peak RAM. No FPS, battery or energy claim.',
    'Existing prior pilot started with unfinished 2D preparations; its durations are not a directly comparable speed baseline.']};
fs.writeFileSync(out+'/review.json',JSON.stringify(result,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({protocolQualified:result.protocolQualified,runs:runs.map(({timeline,evidence,...r})=>r),restoration:result.restoration},null,2));
