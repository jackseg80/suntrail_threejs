import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createServer} from 'vite';
import {chromium} from 'playwright';
const root=path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/,'$1'));
const server=await createServer({root,configFile:false,publicDir:false,cacheDir:root+'/browser-cache',
  optimizeDeps:{noDiscovery:true,include:['three','suncalc','pmtiles','gpxparser','@capacitor/core','@capacitor/preferences','@capacitor/filesystem','@capacitor/network','@capacitor/geolocation','@capacitor/app','@capacitor/haptics','@capacitor/browser','@supabase/supabase-js','@mapbox/vector-tile','pbf']},
  define:{__APP_VERSION__:JSON.stringify('5.92.2')},
  server:{host:'127.0.0.1',port:0,fs:{allow:['D:/Python/suntrail_threejs']}}});
let browser;
const checks=[];const errors=[];const external=[];const measurements={};
const check=(name,fn)=>{fn();checks.push({name,passed:true});};
try{
  await server.listen();
  browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const base='http://127.0.0.1:'+server.httpServer.address().port;
  for(const version of ['reference','candidate']){
    const page=await browser.newPage({viewport:{width:256,height:256}});
    page.on('pageerror',e=>errors.push({version,message:e.message}));
    page.on('console',m=>{if(m.type()==='error') errors.push({version,message:m.text()});});
    page.on('request',r=>{if(!r.url().startsWith(base)&&!r.url().startsWith('data:')) external.push(r.url());});
    await page.goto(base+'/fixture.html?reference='+(version==='reference'));
    await page.waitForFunction(()=>window.fixtureReady,null,{timeout:20000});
    const call=name=>page.evaluate(n=>window.modeFixture[n](),name);
    const start=await call('start');const pending=await call('enter');
    measurements[version]={start,pending};
    await page.screenshot({path:root+'/'+version+'-pending.png'});
    const partial=await call('supply');
    await page.screenshot({path:root+'/'+version+'-negative-partial.png'});
    const settled=await call('settle');
    await page.screenshot({path:root+'/'+version+'-negative-settled.png'});
    const reversed=await call('reverse');const reset=await call('reset');
    measurements[version]={start,pending,partial,settled,reversed,reset};
    check(version+' starts with real reused 2D image',()=>assert(start.pixel[0]>start.pixel[2]+100));
    check(version+' does not fabricate a physical height while pending',()=>assert(pending.unknown&&!pending.oldInIndex));
    check(version+' exposes true physical height as soon as data arrives, before fade completion',()=>assert.equal(partial.physicalHeight,-200));
    check(version+' settles on real negative-elevation terrain',()=>{
      assert(settled.pixel[2]>settled.pixel[0]+100);assert.equal(settled.retained,0);assert.equal(settled.physicalHeight,-200);
    });
    check(version+' resets the scene and tile ownership',()=>assert.equal(reset.active+reset.retained,0));
    if(version==='reference') check('reference reproduces blank pending display',()=>assert(pending.pixel.slice(0,3).every(v=>v>245)));
    else{
      check('candidate preserves the existing image while no 3D tile is ready',()=>assert(pending.pixel[0]>pending.pixel[2]+100&&pending.retained===1));
      check('below-sea-level terrain blends over the backdrop without depth occlusion',()=>{
        assert(partial.pixel[2]>30&&partial.pixel[0]>30);assert.equal(partial.depthWrite,false);
      });
      check('rapid return to 2D releases the retained generation',()=>assert.equal(reversed.retained,0));
      // Repeated real GPU uploads/releases: after reset no per-tile texture remains.
      const textures=[];
      for(let i=0;i<20;i++){
        await call('start');await call('enter');await call('supply');await call('settle');
        textures.push((await call('reset')).textureCount);
      }
      measurements.candidate.textureCountsAfter20Cycles=textures;
      check('GPU texture ownership stays bounded after 20 complete cycles',()=>assert(textures.every(n=>n===textures[0])));
    }
    await page.close();
  }
  check('no page or shader errors',()=>assert.deepEqual(errors,[]));
  check('no external resources or tile data requested by the fixture',()=>assert.deepEqual(external,[]));
}catch(e){
  errors.push({failure:e.message,stack:e.stack});process.exitCode=1;
}finally{
  if(browser) await browser.close();await server.close();
  fs.writeFileSync(root+'/'+(process.argv[2]||'browser-checks-v2.json'),JSON.stringify({at:new Date().toISOString(),scope:'real Chromium/WebGL, actual Tile/terrain modules, synthetic textures and manually admitted replacements; no Android or I/O benchmark',checks,errors,external,measurements},null,2)+'\n');
  console.log(JSON.stringify({passed:checks.length,errors:errors.map(e=>e.message||e.failure)}));
}
