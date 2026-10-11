import {summarizeTilePhases} from './phase-summary.mjs';
import {installEarlyGate} from './early-gate.mjs';
const vector={toArray:()=>[0,0,0]},matrix={toArray:()=>Array(16).fill(0)};
const s={IS_2D_MODE:true,PERFORMANCE_PRESET:'balanced',RESOLUTION:64,RANGE:5,ZOOM:14,MAP_SOURCE:'swisstopo',RELIEF_EXAGGERATION:2,
  isProcessingTiles:true,camera:{position:vector,projectionMatrix:matrix,matrixWorldInverse:matrix},controls:{target:vector},renderer:{getPixelRatio:()=>1.2,info:{render:{frame:1}}}};
const a={key:'a',diagnosticTraceId:1,dataMode2D:true,status:'loaded',mesh:{material:{opacity:1}},usesFallbackColor:false};
const b={key:'b',diagnosticTraceId:2,status:'loading'},c={key:'c',diagnosticTraceId:3,status:'idle'};
const traces=[{id:1,mode:'2d',cacheOnly:false,events:[{phase:'load-started'},{phase:'mesh-added'}]},
  {id:2,mode:'2d',cacheOnly:false,events:[{phase:'load-started'}]},{id:3,mode:'2d',cacheOnly:false,events:[{phase:'queued'}]}];
for(const [i,t] of traces.entries())t.key=['a','b','c'][i];
window.suntrailTileDiagnostics={phaseSummary:ids=>summarizeTilePhases(new Map(traces.map(t=>[t.id,t])),ids,true)};
window.Capacitor={isNativePlatform:()=>true};window.suntrailReady=false;
const metrics={snapshotCalls:0,clientRectReads:0};
const button=document.querySelector('#nav-2d-toggle'),rects=button.getClientRects.bind(button);
button.getClientRects=()=>{metrics.clientRectReads++;return rects();};
window.__zoomDiagnostic={state:s,activeTiles:new Map([['a',a],['b',b],['c',c]]),loadQueue:new Set([c]),fadingOutTiles:new Set(),snapshot:()=>{
 metrics.snapshotCalls++;return {enabled:true,traces:traces.map(t=>({...t,events:t.events.map(e=>({...e})),resources:[]}))};}};
window.fixture={clicks:0,state:s,tile:a,preparing:b,traces,metrics,
  install(expected=null){return installEarlyGate({expected,observerSource:window.fixtureSources.observerSource,markerSource:window.fixtureSources.markerSource});},
  installSource(source){return Function('return ('+source+')')()({observerSource:window.fixtureSources.observerSource,markerSource:window.fixtureSources.markerSource});},
  ready(){window.suntrailReady=true;},
  settle(){window.__zoomDiagnostic.activeTiles=new Map([['a',a]]);window.__zoomDiagnostic.loadQueue.clear();s.isProcessingTiles=false;}};
document.querySelector('#nav-2d-toggle').addEventListener('click',()=>{window.fixture.clicks++;s.IS_2D_MODE=false;});
window.fixtureReady=true;
