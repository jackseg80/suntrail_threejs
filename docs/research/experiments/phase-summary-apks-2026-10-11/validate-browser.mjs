// Qualify the real built web payloads; isolated Chromium contexts, no Android/ADB access.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url)),main='D:/Python/suntrail_threejs';
const save=(f,v)=>fs.writeFileSync(root+'/'+f+'.json',JSON.stringify(v,null,2)+'\n',{flag:'wx'});
async function run(label,args,cwd){
 const fd=fs.openSync(root+'/'+label+'.log','wx');const started=new Date().toISOString();
 const exitCode=await new Promise((resolve,reject)=>{const child=spawn(process.execPath,args,{cwd,stdio:['ignore',fd,fd],windowsHide:true});child.on('error',reject);child.on('close',resolve);});
 fs.closeSync(fd);save(label+'-result',{started,ended:new Date().toISOString(),exitCode});assert.equal(exitCode,0,label);
 console.log('Pass '+label);
}
await run('protocol-tests',['--test',root+'/gate.test.mjs'],root);
const protocolLog=fs.readFileSync(root+'/protocol-tests.log','utf8');assert(protocolLog.includes('# pass 27')&&protocolLog.includes('# fail 0'));
for(const [i,variant] of ['reference','candidate'].entries()){
 const source=root+'/'+variant+'/source',port=5191+i;
 fs.copyFileSync(root+'/phase-api.spec.ts',source+'/e2e/phase-api.spec.ts');
 const cfg=`import {defineConfig,devices} from '@playwright/test';
export default defineConfig({testDir:'./e2e',testMatch:'**/*.{spec,test}.ts',fullyParallel:false,workers:1,retries:0,
 outputDir:'../smoke-results',reporter:[['json',{outputFile:'../smoke.json'}]],
 projects:[{name:'chromium',use:{...devices['Desktop Chrome']}}],
 use:{baseURL:'http://127.0.0.1:${port}',serviceWorkers:'block',trace:'off',screenshot:'only-on-failure'},
 webServer:{command:'node ${main}/node_modules/vite/bin/vite.js preview --base / --host 127.0.0.1 --port ${port} --strictPort',
 url:'http://127.0.0.1:${port}/app.html',reuseExistingServer:false,timeout:60000}});
`;
 fs.writeFileSync(source+'/playwright.phase.config.mts',cfg,{flag:'wx'});
 await run('smoke-'+variant,[main+'/node_modules/@playwright/test/cli.js','test','--config','playwright.phase.config.mts','--project','chromium','--grep','@smoke|@phase-api'],source);
 const report=JSON.parse(fs.readFileSync(root+'/'+variant+'/smoke.json'));assert.equal(report.stats.expected,7);assert.equal(report.stats.unexpected,0);assert.equal(report.stats.flaky,0);assert.equal(report.errors.length,0);
}
