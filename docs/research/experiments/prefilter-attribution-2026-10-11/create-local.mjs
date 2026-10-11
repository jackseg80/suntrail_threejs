// Local diagnostic preparation only. Frozen campaigns and product sources remain read-only.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url));
const prior = root + '/../loading-phase-summary-android-prepared-2026-10-11';
const lab = root + '/../loading-phase-summary-local-2026-10-11';
assert(!fs.existsSync(root + '/early-gate.mjs'), 'Never overwrite a prototype');
let code = fs.readFileSync(prior + '/early-gate.mjs', 'utf8');
function replace(before, after) {
    assert(code.includes(before), 'Pinned source passage missing');
    code = code.replace(before, after);
}
replace('stageCosts:{},lastStageOfSlowestCheck:null', 'stageCosts:{},lastStageOfSlowestCheck:null,diagnosticSchema:1,waitReasons:{},slowestCheck:null');
replace("const begin=performance.now();let entry,stage='readiness',stageBegin=begin;", `const begin=performance.now();let entry,stage='readiness',stageBegin=begin;
    const stageDurations={};let tileCount=null,opaqueCount=null,loadingCount=null,reason=null;
    function waiting(why){reason=why;result.waitReasons[why]=(result.waitReasons[why]??0)+1;frame=requestAnimationFrame(tick);}`);
replace('const duration=at-stageBegin;costs.count++;', 'const duration=at-stageBegin;stageDurations[stage]=(stageDurations[stage]??0)+duration;costs.count++;');
replace("result.status='opportunity-missed';return;", "reason='deadline';result.status='opportunity-missed';return;");
replace('if(!api||!s){frame=requestAnimationFrame(tick);return;}', "if(!api||!s){waiting('bridge');return;}");
replace('if(!window.suntrailReady||s.isFlyingTo||s.isTiltTransitioning){frame=requestAnimationFrame(tick);return;}', "if(!window.suntrailReady||s.isFlyingTo||s.isTiltTransitioning){waiting('ui-or-camera-busy');return;}");
replace("nextStage('tile-prefilter');", "nextStage('tile-population');");
replace('const tiles=[...api.activeTiles.values()];', 'const tiles=[...api.activeTiles.values()];tileCount=tiles.length;');
replace('if(!tiles.length){frame=requestAnimationFrame(tick);return;}', "if(!tiles.length){waiting('empty-grid');return;}\n      nextStage('tile-classification');");
replace("const loading=tiles.filter(t=>t.status==='loading');", "const loading=tiles.filter(t=>t.status==='loading');opaqueCount=opaque.length;loadingCount=loading.length;");
replace("if(!s.isProcessingTiles&&!api.loadQueue.size&&!loading.length){result.status='opportunity-missed';return;}", "if(!s.isProcessingTiles&&!api.loadQueue.size&&!loading.length){reason='settled';result.status='opportunity-missed';return;}");
replace('if(!opaque.length||opaque.length===tiles.length||!loading.length){frame=requestAnimationFrame(tick);return;}', "if(!opaque.length||opaque.length===tiles.length||!loading.length){waiting('partial-images-not-ready');return;}\n      nextStage('tile-image-validity');");
replace('if(tiles.some(t=>t.mesh&&!opaqueSet.has(t))){frame=requestAnimationFrame(tick);return;}', "if(tiles.some(t=>t.mesh&&!opaqueSet.has(t))){waiting('non-opaque-mesh');return;}\n      nextStage('tile-keys');");
replace('const profile={', "nextStage('profile');\n      const profile={");
replace('const camera=s.camera.position.toArray()', "nextStage('pose');\n      const camera=s.camera.position.toArray()");
replace(`if(expected&&(JSON.stringify(profile)!==JSON.stringify(expected.profile)||JSON.stringify(activeKeys)!==JSON.stringify(expected.activeKeys)||
        JSON.stringify(opaqueKeys)!==JSON.stringify(expected.phases.opaque)||!['camera','target'].every(k=>{
          const v=k==='camera'?camera:target;return expected[k]?.length===3&&v.every((n,i)=>Number.isFinite(expected[k][i])&&Math.abs(n-expected[k][i])<=0.001);
        }))){result.coarseRejections++;frame=requestAnimationFrame(tick);return;}`, `nextStage('coarse-pairing');
      let mismatch=null;
      if(expected){
        if(JSON.stringify(profile)!==JSON.stringify(expected.profile))mismatch='profile-mismatch';
        else if(JSON.stringify(activeKeys)!==JSON.stringify(expected.activeKeys))mismatch='grid-mismatch';
        else if(JSON.stringify(opaqueKeys)!==JSON.stringify(expected.phases.opaque))mismatch='opaque-mismatch';
        else if(!['camera','target'].every(k=>{
          const v=k==='camera'?camera:target;return expected[k]?.length===3&&v.every((n,i)=>Number.isFinite(expected[k][i])&&Math.abs(n-expected[k][i])<=0.001);
        }))mismatch='pose-mismatch';
      }
      if(mismatch){result.coarseRejections++;waiting(mismatch);return;}`);
replace('if(begin-lastDetailedMs<100){result.detailedThrottled++;frame=requestAnimationFrame(tick);return;}', "if(begin-lastDetailedMs<100){result.detailedThrottled++;waiting('detailed-cadence');return;}");
replace('if(!phases.preparing.length||phases.fading.length){frame=requestAnimationFrame(tick);return;}', "if(!phases.preparing.length||phases.fading.length){waiting('preparation-not-ready');return;}");
replace('if(expected&&!same(expected,candidate)){frame=requestAnimationFrame(tick);return;}', "if(expected&&!same(expected,candidate)){waiting('detailed-pairing');return;}");
replace('if(!button||button.disabled||!button.getClientRects().length){frame=requestAnimationFrame(tick);return;}', "if(!button||button.disabled||!button.getClientRects().length){waiting('button-unavailable');return;}");
replace('if(!hit||!button.contains(hit)){frame=requestAnimationFrame(tick);return;}', "if(!hit||!button.contains(hit)){waiting('button-covered');return;}");
replace("nextStage('entry');entry=", "reason='eligible';nextStage('entry');entry=");
replace("}catch(e){result.error=String(e.message??e);result.status='guard-failed';}", "}catch(e){reason='guard-failed';result.error=String(e.message??e);result.status='guard-failed';}");
replace(`endStage(performance.now());const cost=performance.now()-begin;result.checks++;
      if(cost>=result.maxCheckCostMs){result.maxCheckCostMs=cost;result.lastStageOfSlowestCheck=stage;}`, `endStage(performance.now());let cost=performance.now()-begin;result.checks++;
      if(cost>=result.maxCheckCostMs){
        // Only one worst-check scalar record is retained. Its preparation stays inside the cost budget.
        const evidence={check:result.checks,costMs:cost,lastStage:stage,stages:stageDurations,
          counts:{tiles:tileCount,opaque:opaqueCount,loading:loadingCount},reason,unattributedMs:0};
        const measured=Object.values(stageDurations).reduce((n,v)=>n+v,0);
        cost=performance.now()-begin;evidence.costMs=cost;evidence.unattributedMs=Math.max(0,cost-measured);
        result.slowestCheck=evidence;result.maxCheckCostMs=cost;result.lastStageOfSlowestCheck=stage;
      }`);
fs.writeFileSync(root + '/early-gate.mjs', code, { flag: 'wx' });
for (const file of ['phase-summary.mjs']) fs.copyFileSync(prior + '/' + file, root + '/' + file);
for (const file of ['fixture.html','fixture.mjs','browser-check.mjs','api-browser.mjs']) fs.copyFileSync(lab + '/' + file, root + '/' + file);
let tests = fs.readFileSync(prior + '/gate.test.mjs','utf8')
    .replace("from './pairing.mjs'", "from '../loading-phase-summary-android-prepared-2026-10-11/pairing.mjs'")
    .replace("from './native-run.mjs'", "from '../loading-phase-summary-android-prepared-2026-10-11/native-run.mjs'")
    .replace("await import('./prepare.mjs')", "await import('../loading-phase-summary-android-prepared-2026-10-11/prepare.mjs')");
fs.writeFileSync(root + '/gate.test.mjs', tests, { flag:'wx' });
console.log('Fresh fine-grained gate and preserved regression fixtures prepared locally.');
