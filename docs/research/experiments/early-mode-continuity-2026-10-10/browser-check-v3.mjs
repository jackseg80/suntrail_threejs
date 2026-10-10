import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import {startLoadingObservation} from '../loading-3d-current-attribution-local-2026-10-10/observer.mjs';
import {installCommandMarker} from '../loading-pilot-prepared-local-2026-10-09/page-pilot.mjs';
const root=path.dirname(fileURLToPath(import.meta.url)),parent=path.dirname(root);
assert(!fs.existsSync(root+'/browser-checks-v3.json'),'Preserve browser evidence');
const server=http.createServer((req,res)=>{
  const file=path.resolve(parent,'.'+new URL(req.url,'http://localhost').pathname);
  if(!file.startsWith(parent+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
  const ext=path.extname(file);res.setHeader('Content-Type',ext==='.html'?'text/html':'text/javascript');res.end(fs.readFileSync(file));
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({headless:true}),context=await browser.newContext({viewport:{width:360,height:800}});
await context.addInitScript(sources=>{window.fixtureSources=sources;},{observerSource:startLoadingObservation.toString(),markerSource:installCommandMarker.toString()});
const port=server.address().port,rows=[];
async function fixture(){const p=await context.newPage();await p.goto('http://127.0.0.1:'+port+'/'+path.basename(root)+'/fixture.html');await p.waitForFunction(()=>window.fixtureReady);return p;}
async function check(name,fn){try{await fn();rows.push({name,passed:true});}catch(e){rows.push({name,passed:false,error:String(e.stack??e)});}}
let entry;
try{
  await check('pre-UI injection waits and triggers one existing DOM handler when early state becomes ready',async()=>{
    const p=await fixture();await p.evaluate(()=>window.fixture.install());await p.waitForTimeout(60);
    assert.equal(await p.evaluate(()=>window.fixture.clicks),0);await p.evaluate(()=>window.fixture.ready());
    await p.waitForFunction(()=>window.__earlyModeTrial.result.status==='triggered');entry=await p.evaluate(()=>window.__earlyModeTrial.result.before);
    assert.equal(entry.phases.opaque.length,1);assert.equal(entry.phases.preparing.length,1);
    await p.waitForTimeout(60);assert.equal(await p.evaluate(()=>window.fixture.clicks),1);
    await p.evaluate(()=>window.__earlyModeTrial.remove());assert(await p.evaluate(()=>!window.__earlyModeTrial&&!window.__loadingCommand&&!window.__loadingCurrentObservation));await p.close();
  });
  await check('candidate with identical partial entry triggers',async()=>{
    assert(entry);const p=await fixture();await p.evaluate(e=>{window.fixture.install(e);window.fixture.ready();},entry);
    await p.waitForFunction(()=>window.__earlyModeTrial.result.status==='triggered');assert.equal(await p.evaluate(()=>window.fixture.clicks),1);
    await p.evaluate(()=>window.__earlyModeTrial.remove());await p.close();
  });
  await check('unmatched entry misses instead of testing settled 2D',async()=>{
    assert(entry);const p=await fixture();const mismatch=structuredClone(entry);mismatch.phases.preparing=['other'];
    await p.evaluate(e=>{window.fixture.install(e);window.fixture.ready();},mismatch);await p.waitForTimeout(100);
    assert.equal(await p.evaluate(()=>window.fixture.clicks),0);await p.evaluate(()=>window.fixture.settle());
    await p.waitForFunction(()=>window.__earlyModeTrial.result.status==='opportunity-missed');assert.equal(await p.evaluate(()=>window.fixture.clicks),0);
    await p.evaluate(()=>window.__earlyModeTrial.remove());await p.close();
  });
  await check('resource work already dispatched cannot satisfy preparation condition',async()=>{
    const p=await fixture();await p.evaluate(()=>{window.fixture.traces[1].events.push({phase:'worker-dispatched'});window.fixture.install();window.fixture.ready();});
    await p.waitForTimeout(100);assert.equal(await p.evaluate(()=>window.fixture.clicks),0);assert.equal(await p.evaluate(()=>window.__earlyModeTrial.result.status),'waiting');
    await p.evaluate(()=>window.__earlyModeTrial.remove());await p.close();
  });
  await check('foreign observer survives acquisition failure',async()=>{
    const p=await fixture();await p.evaluate(()=>{window.foreign={foreign:true};window.__loadingCurrentObservation=window.foreign;window.fixture.install();window.fixture.ready();});
    await p.waitForFunction(()=>window.__earlyModeTrial.result.status==='guard-failed');await p.evaluate(()=>window.__earlyModeTrial.remove());
    assert(await p.evaluate(()=>window.__loadingCurrentObservation===window.foreign&&!window.__loadingCommand&&!window.__earlyModeTrial));await p.close();
  });
}finally{
  await context.close();await browser.close();await new Promise(resolve=>server.close(resolve));
}
const result={at:new Date().toISOString(),passed:rows.filter(r=>r.passed).length,failed:rows.filter(r=>!r.passed).length,rows,
  realChromium:true,syntheticTilesAndNativeFlag:true,realAndroid:false,productLoadingQualified:false};
fs.writeFileSync(root+'/browser-checks-v3.json',JSON.stringify(result,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify(result));if(result.failed)process.exitCode=1;
