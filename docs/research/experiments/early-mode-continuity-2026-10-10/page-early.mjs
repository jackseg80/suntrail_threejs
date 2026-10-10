import {installEarlyGate} from './early-gate.mjs';
import {startLoadingObservation} from '../loading-3d-current-attribution-local-2026-10-10/observer.mjs';
import {installCommandMarker} from '../loading-pilot-prepared-local-2026-10-09/page-pilot.mjs';
import {captureCurrent,currentChecks} from '../loading-3d-current-attribution-local-2026-10-10/page-pilot.mjs';
import {finalReleased} from '../loading-mode-continuity-android-prepared-2026-10-10/protocol.mjs';
export async function armEarly(page,expected){
  // Single init script: settings are applied before the gate is installed, before controlled navigation.
  await page.addInitScript(({expected,gate,observerSource,markerSource})=>{
    const old=JSON.parse(localStorage.getItem('suntrail_settings')??'{}');
    localStorage.setItem('suntrail_settings',JSON.stringify({...old,version:'5.10.0',IS_2D_MODE:true,
      PERFORMANCE_PRESET:'balanced',MAP_SOURCE:'swisstopo',LAST_LAT:46.64177,LAST_LON:8.02655,LAST_ZOOM:14,RESOLUTION:64,RANGE:5}));
    if(new URLSearchParams(location.search).get('mode')==='test')
      Function('return ('+gate+')')()({expected,observerSource,markerSource});
  },{expected,gate:installEarlyGate.toString(),observerSource:startLoadingObservation.toString(),markerSource:installCommandMarker.toString()});
}
export async function runEarlyPass(page,{record,memory,captureNative}={}){
  if([record,memory,captureNative].some(fn=>typeof fn!=='function'))throw Error('Evidence hooks required');
  try{
    await page.waitForFunction(()=>window.__earlyModeTrial?.result.status!=='waiting'&&!!window.__earlyModeTrial,null,{timeout:25000});
    const gate=await page.evaluate(()=>window.__earlyModeTrial.result);
    await record('gate',gate);
    if(gate.status!=='triggered')throw Error('No comparable early entry: '+gate.status+' '+(gate.error??''));
    const before={...gate.before,mode2D:true},command=gate.command;
    await record('before-page',before);await record('command',command);
    const brackets=[];
    const stamp=()=>page.evaluate(()=>({timeOrigin:performance.timeOrigin,nowMs:performance.now(),
      retained:window.__zoomDiagnostic.fadingOutTiles.size,active:window.__zoomDiagnostic.activeTiles.size}));
    const beforeMemory=await stamp();const earlyMemory=await memory('early');const afterMemory=await stamp();
    const beforeCapture=await stamp();await captureNative('early');const afterCapture=await stamp();
    brackets.push({tag:'early',beforeMemory,afterMemory,earlyMemory,beforeCapture,afterCapture});
    await page.waitForFunction(start=>performance.now()-start>=8000,command.startMs,{timeout:15000});
    const beforeLater=await stamp();await captureNative('later');const afterLater=await stamp();
    brackets.push({tag:'later',beforeCapture:beforeLater,afterCapture:afterLater});
    await page.waitForFunction(()=>window.__loadingCurrentObservation?.result.active===false,null,{timeout:45000});
    const o=await page.evaluate(()=>window.__loadingCurrentObservation.result);
    await record('observation',o);const after=await page.evaluate(captureCurrent);await record('after-page',after);
    await record('capture-memory-brackets',brackets);await captureNative('after');await memory('after');
    const checks={...currentChecks(before,after,command,o),real3DFinalAndBackdropsReleased:finalReleased(o),
      earlyPartial2DWithOutstandingPreparation:before.phases.opaque.length>0&&before.phases.preparing.length>0&&before.phases.opaque.length<before.activeKeys.length,
      entryCostBounded:gate.maxCheckCostMs<=5&&gate.error===null};
    await record('page-checks',checks);
    if(!Object.values(checks).every(v=>v===true))throw Error('Early protocol guard failed');
    return {checks,before,globalQualification:false};
  }finally{
    await page.evaluate(()=>window.__earlyModeTrial?.remove());
    const cleanup=await page.evaluate(()=>({gateAbsent:!window.__earlyModeTrial,observerAbsent:!window.__loadingCurrentObservation,markerAbsent:!window.__loadingCommand}));
    await record('page-cleanup',cleanup);if(!Object.values(cleanup).every(Boolean))throw Error('Owned early instrumentation cleanup failed');
  }
}
