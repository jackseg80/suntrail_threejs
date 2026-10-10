// Import has no ADB effect. Explicit authorized CLI only; all APKs are referenced, never copied.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {campaign} from '../loading-camera-convergence-android-prepared-v2-2026-10-09/campaign-lifecycle.mjs';
import {snapshots} from '../loading-pilot-prepared-local-2026-10-09/workspaces.mjs';
import {adb,serial,pkg,assertIdle,packageInfo,shell,run,connect,close,wait,meminfo} from '../solar-envelope-a53-2026-10-08/common.mjs';
import {assertPrepared} from './prepare.mjs';
import {runPageComparison} from './page-comparison.mjs';
import {order,validCampaign,sameInitial} from './protocol.mjs';
const root=path.dirname(fileURLToPath(import.meta.url));
export async function runNative(name,authorization){
  if(!validCampaign(name,authorization))throw Error('Fresh name and separate human authorization for current APK/install/test required');
  const out=root+'/'+name;if(fs.existsSync(out))throw Error('Consumed campaign must stay unchanged');
  const q=await assertPrepared();
  const candidates=[q.artifact,q.reference,...q.restorationArtifacts];
  assertIdle();
  const ids=['com.suntrail.threejs',pkg,'com.suntrail.threejs.progressive'];
  const before=Object.fromEntries(ids.map(id=>[id,packageInfo(id)]));
  assert(ids.every(id=>/^[0-9a-f]{64}$/.test(before[id].sha256)&&/^\d+$/.test(before[id].uid??'')&&before[id].firstInstallTime));
  const original=candidates.find(a=>a.sha256===before[pkg].sha256);assert(original,'Exact restoration artifact required');
  const thermal=()=>{const raw=shell('dumpsys','thermalservice');assert.equal(Number(raw.match(/Thermal Status:\s*(\d+)/)?.[1]),0);return raw;};
  const thermalBefore=thermal();assert.equal(Number(shell('perfetto','--query').match(/^Tracing sessions:\s*(\d+)/m)?.[1]),0);
  const forwards=run('forward','--list'),brightnessMode=shell('settings','get','system','screen_brightness_mode').trim(),workspacesBefore=snapshots();
  fs.mkdirSync(out);const record=(n,d)=>fs.writeFileSync(out+'/'+n+'.json',JSON.stringify(d,null,2)+'\n',{flag:'wx'});
  record('preflight',{at:new Date().toISOString(),before,original,thermalBefore,forwards,brightnessMode,workspacesBefore,authorization,cacheClear:false});
  let c;const detach=async()=>{const owned=c;c=undefined;await close(owned);};
  async function ensureAPK(a,label){
    assertIdle();const current=packageInfo(pkg);assert(candidates.some(x=>x.sha256===current.sha256),'Unknown installed APK');
    if(current.sha256===a.sha256)return;
    const result=execFileSync(adb,['-s',serial,'install','-r',path.resolve(root,a.file)],{encoding:'utf8',timeout:180000,maxBuffer:1024*1024,windowsHide:true});
    const after=packageInfo(pkg);record('install-'+label,{result,after});assert(/Success/.test(result));assert.equal(after.sha256,a.sha256);assert.equal(after.uid,before[pkg].uid);assert.equal(after.firstInstallTime,before[pkg].firstInstallTime);
  }
  async function restoreSettings(originalSettings){
    const cycles=[];
    for(let cycle=0;cycle<2;cycle++){
      assertIdle();try{
        c=await connect();await c.page.waitForFunction(()=>window.suntrailReady,null,{timeout:45000});
        const exactOnOpen=await c.page.evaluate(v=>localStorage.getItem('suntrail_settings')===v,originalSettings);
        await c.page.addInitScript(v=>{if(v===null)localStorage.removeItem('suntrail_settings');else localStorage.setItem('suntrail_settings',v);},originalSettings);
        await c.page.goto('https://localhost/app.html',{waitUntil:'domcontentloaded',timeout:30000});await c.page.waitForFunction(()=>window.suntrailReady,null,{timeout:45000});await wait(5000);
        const cdp=await c.page.context().newCDPSession(c.page);await cdp.send('Page.setWebLifecycleState',{state:'frozen'});
        const exactWrite=await c.page.evaluate(v=>{if(v===null)localStorage.removeItem('suntrail_settings');else localStorage.setItem('suntrail_settings',v);return localStorage.getItem('suntrail_settings')===v;},originalSettings);
        await wait(15000);const exactBeforeStop=await c.page.evaluate(v=>localStorage.getItem('suntrail_settings')===v,originalSettings);
        shell('am','force-stop',pkg);cycles.push({cycle,exactOnOpen,exactWrite,exactBeforeStop});assert(exactWrite&&exactBeforeStop);
      }finally{await detach();}
    }
    record('settings-durability',{cycles,survivesRestart:cycles[1].exactOnOpen});assert(cycles[1].exactOnOpen);
  }
  return campaign({
    capture:async()=>{c=await connect();await c.page.waitForFunction(()=>window.suntrailReady,null,{timeout:45000});return c.page.evaluate(()=>localStorage.getItem('suntrail_settings'));},
    backup:async settings=>{record('original-settings-private',{settings});await detach();},
    compare:async()=>{
      let initial;const results=[];
      for(let i=0;i<order.length;i++){
        const variant=order[i],a=variant==='candidate'?q.artifact:q.reference;
        const label='pass-'+(i+1)+'-'+variant,folder=out+'/'+label;
        await ensureAPK(a,label);assertIdle();thermal();fs.mkdirSync(folder);
        const passRecord=(n,d)=>fs.writeFileSync(folder+'/'+n+'.json',JSON.stringify(d,null,2)+'\n',{flag:'wx'});
        try{
          c=await connect();const errors=[];c.page.on('pageerror',e=>errors.push(e.message));
          await c.page.addInitScript(()=>{const old=JSON.parse(localStorage.getItem('suntrail_settings')??'{}');localStorage.setItem('suntrail_settings',JSON.stringify({...old,version:'5.10.0',IS_2D_MODE:true,PERFORMANCE_PRESET:'balanced',MAP_SOURCE:'swisstopo',LAST_LAT:46.64177,LAST_LON:8.02655,LAST_ZOOM:14,RESOLUTION:64,RANGE:5}));});
          await c.page.goto('https://localhost/app.html?mode=test&tileDiagnostics=1',{waitUntil:'domcontentloaded',timeout:30000});
          await c.page.waitForFunction(()=>window.suntrailReady&&window.__zoomDiagnostic&&window.suntrailTileDiagnostics,null,{timeout:45000});
          for(const sel of ['#aw-accept-btn','#ob-skip'])if(await c.page.locator(sel).isVisible())await c.page.locator(sel).click();
          await c.page.evaluate(()=>{window.__zoomDiagnostic.state.RELIEF_EXAGGERATION=1;});
          const captureNative=async tag=>{
            assert(/^[a-z0-9-]+$/.test(tag));
            const png=execFileSync(adb,['-s',serial,'exec-out','screencap','-p'],{timeout:15000,maxBuffer:8*1024*1024});
            assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
            fs.writeFileSync(folder+'/'+tag+'-native.png',png,{flag:'wx'});
          };
          const memory=async tag=>{
            assert(/^[a-z0-9-]+$/.test(tag));const m=meminfo(folder,tag);
            passRecord(tag+'-memory',m);assert.equal(m.thermal,0);
            assert(Number.isFinite(m.combinedPssKiB)&&m.combinedPssKiB>0&&m.rendererPssKiB>0,'Complete PSS snapshot required');
            return m;
          };
          const checkInitial=async s=>{
            passRecord('initial-grid-and-pose',s);
            if(initial)assert(sameInitial(initial,s),'Initial profile/grid/pose differs');else initial=s;
          };
          const result=await runPageComparison(c.page,{record:passRecord,captureNative,memory,checkInitial});
          const afterThermal=thermal(),pidStable=shell('pidof',pkg).trim()===c.pid,installed=packageInfo(pkg);
          passRecord('native',{variant,result,afterThermal,pid:c.pid,pidStable,errors,installed});
          assert(pidStable);assert.equal(errors.length,0);assert.equal(installed.sha256,a.sha256);
          results.push({variant,result});
        }finally{await detach();}
      }
      return {results,order,globalQualification:false,scope:'Settled 2D to 3D only; retained caches, no forced delay or extra prewarming. Native captures and four PSS snapshots per pass. No global FPS, peak RAM, power or 95% pixel coverage claim.'};
    },detach,restoreAPK:async()=>ensureAPK(original,'original'),restoreSettings,
    checkFinal:async()=>{
      const after=Object.fromEntries(ids.map(id=>[id,packageInfo(id)])),workspacesAfter=snapshots();
      const checks={packagesPreserved:ids.every(id=>['sha256','uid','firstInstallTime'].every(k=>before[id][k]===after[id][k])),forwardsPreserved:run('forward','--list')===forwards,brightnessModePreserved:shell('settings','get','system','screen_brightness_mode').trim()===brightnessMode,diagnosticStopped:shell('if pidof '+pkg+' >/dev/null; then echo running; else echo absent; fi').trim()==='absent',workspacesPreserved:JSON.stringify(workspacesBefore)===JSON.stringify(workspacesAfter)};
      record('cleanup',{checks,after,workspacesAfter});assert(Object.values(checks).every(Boolean));
    },recordSummary:async summary=>record('execution',summary)
  });
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))runNative(...process.argv.slice(2)).then(r=>console.log(JSON.stringify({completed:r.completed,globalQualification:false}))).catch(e=>{console.error(e.message);process.exitCode=1;});
