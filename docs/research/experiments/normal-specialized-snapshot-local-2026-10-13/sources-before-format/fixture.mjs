import {cacheManifest} from './capture.mjs';
export function input(c) {
 const keys=[...c.map.keys()];
 return {
  cache:()=>cacheManifest(c.map.entries(),c.pinned),
  active:new Map(keys.slice(0,Math.min(keys.length,45)).map((k,i)=>[k,{key:'t'+i,cacheKey:k,status:'loaded',zoom:14}])),
  fading:new Map(),
  queue:()=>({loadKeys:[],buildKeys:[],loading:0,processingLoad:false,processingBuild:false}),
  workers:()=>({tasks:0,pending:0,inFlight:0,dispatched:0,busyWorkers:0}),prefetch:()=>[],
  state:{IS_2D_MODE:true,isProcessingTiles:false,PERFORMANCE_PRESET:'balanced',MAP_SOURCE:'offline',RESOLUTION:128,RANGE:4,RELIEF_EXAGGERATION:1,SHADOWS:true,ZOOM:14,originTile:{x:1,y:2,z:14}},
 };
}
