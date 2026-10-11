// Fresh, local-only paired build. No ADB, installation, publication or product edits.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {execFileSync,spawn} from 'node:child_process';
const main='D:/Python/suntrail_threejs';
const root=path.dirname(fileURLToPath(import.meta.url));
const local=main+'/outputs/progressive-terrain/loading-phase-summary-local-2026-10-11';
const previous=main+'/outputs/progressive-terrain/loading-mode-continuity-android-prepared-2026-10-10';
const zoom=main+'/outputs/progressive-terrain/loading-zoom-in-continuity-android-prepared-2026-10-10';
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const read=p=>JSON.parse(fs.readFileSync(p));
const save=(dir,name,v)=>fs.writeFileSync(dir+'/'+name+'.json',JSON.stringify(v,null,2)+'\n');
const q=read(local+'/qualification-local.json');
assert(Object.values(q.checks).every(x=>x===true));
for(const e of q.dependencies)assert.equal(hash(local+'/'+e.file),e.sha256,e.file);
assert.equal(hash(main+'/'+q.productSource.file),q.productSource.sha256);
const old=read(previous+'/qualification-prepared.json');
for(const e of old.candidateSources)assert.equal(hash(previous+'/source/'+e.file),e.sha256,e.file);
const files=execFileSync('git',['-C',main,'ls-files','-z'],{encoding:'utf8',windowsHide:true}).split('\0').filter(Boolean);
const req=createRequire(main+'/package.json'),env={...process.env};
if(fs.existsSync(main+'/.env'))for(const [k,v]of Object.entries(req('dotenv').parse(fs.readFileSync(main+'/.env'))))if(k.startsWith('VITE_'))env[k]=v;
Object.assign(env,{CAPACITOR:'true',VITE_SOLAR_TERRAIN_ENVELOPE:'0',VITE_ELEVATION_DATA_TEXTURE:'0',VITE_PROGRESSIVE_DIAGNOSTIC:'0',VITE_PREPARED_TERRAIN_SAMPLER:'0',
 VITE_PACKS_CATALOG_URL:'./diagnostic/catalog.json',VITE_DIAGNOSTIC_PACK_URL:'./diagnostic/suntrail-pack-switzerland-v6.pmtiles',VITE_DIAGNOSTIC_PACK_VERSION:'6',
 VITE_DIAGNOSTIC_PACK_SIZE_MB:'592',VITE_DIAGNOSTIC_PACK_MIN_LOD:'8',VITE_DIAGNOSTIC_PACK_MAX_LOD:'14',VITE_DIAGNOSTIC_PACK_FULL_COVERAGE:'true',
 SUNTRAIL_ALLOW_DIAGNOSTIC_ASSETS:'1',JAVA_HOME:'C:/Program Files/Android/Android Studio/jbr'});
for(const variant of ['reference','candidate']){
 const dir=root+'/'+variant,source=dir+'/source';
 const resume=fs.existsSync(source);
 assert(!resume||process.argv.includes('--resume-owned-build'),'Never overwrite a build');
 let copied=[];
 if(resume){
  assert(!fs.existsSync(dir+'/execution.json'),'Never modify a completed build');
  copied=read(dir+'/build-policy.json').copiedFiles;
  for(const e of copied)if(e.file!=='src/modules/tileDiagnostics.ts'&&!(variant==='candidate'&&e.file==='src/modules/terrain.ts'))assert.equal(hash(source+'/'+e.file),e.sha256,e.file);
  for(const f of ['tileDiagnostics.ts','tileDiagnosticPhases.ts'])assert.equal(hash(source+'/src/modules/'+f),hash(local+'/lab/'+f));
 }else{
 fs.mkdirSync(source,{recursive:true});
 for(const file of files){
  if(!(file.startsWith('src/')||file.startsWith('android/')||file.startsWith('scripts/')||file.startsWith('public/')||file.startsWith('e2e/')||!file.includes('/')))continue;
  if(file.startsWith('android/app/src/main/assets/')||/\.(?:keystore|jks|pmtiles)$/.test(file)||file.endsWith('keystore.properties')||file.startsWith('.env'))continue;
  const input=main+'/'+file,dest=source+'/'+file;assert(fs.statSync(input).isFile());
  fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(input,dest);copied.push({file,sha256:hash(dest),bytes:fs.statSync(dest).size});
 }
 fs.symlinkSync(main+'/node_modules',source+'/node_modules','junction');
 // Real source module retains its real tileCache import; never copy the lab cache double.
 for(const file of ['tileDiagnostics.ts','tileDiagnosticPhases.ts'])fs.copyFileSync(local+'/lab/'+file,source+'/src/modules/'+file);
 fs.copyFileSync(local+'/lab/tileDiagnosticPhases.test.ts',source+'/src/modules/tileDiagnosticPhases.test.ts');
 fs.copyFileSync(local+'/lab/phaseApi.test.ts',source+'/src/modules/tileDiagnosticPhaseApi.test.ts');
 assert.equal(hash(source+'/src/modules/tileCache.ts'),hash(main+'/src/modules/tileCache.ts'));
 if(variant==='candidate')for(const file of ['src/modules/terrain.ts','src/modules/terrain.modeContinuity.test.ts'])fs.copyFileSync(previous+'/source/'+file,source+'/'+file);
 fs.mkdirSync(source+'/public/diagnostic',{recursive:true});
 fs.copyFileSync(previous+'/source/public/diagnostic/catalog.json',source+'/public/diagnostic/catalog.json');
 fs.copyFileSync(zoom+'/source/android/local.properties',source+'/android/local.properties');
 const config=fs.readFileSync(previous+'/source/vite.mode-diagnostic.config.mts','utf8').replace(/cacheDir:"[^"]+"/,'cacheDir:'+JSON.stringify(dir+'/vite-cache'));
 fs.writeFileSync(source+'/vite.phase-diagnostic.config.mts',config);
 let packaging=fs.readFileSync(previous+'/package_apk.py','utf8').replace("suntrail-mode-continuity-diagnostic.apk",'suntrail-phase-'+variant+'-diagnostic.apk');
 fs.writeFileSync(dir+'/package_apk.py',packaging);
 fs.copyFileSync(previous+'/test_package_apk.py',dir+'/test_package_apk.py');
 save(dir,'build-policy',{at:new Date().toISOString(),variant,source,copiedFiles:copied,pack:main+'/public/diagnostic/suntrail-pack-switzerland-v6.pmtiles',
  compactQualification:{file:local+'/qualification-local.json',sha256:hash(local+'/qualification-local.json')},
  realCachePreserved:true,packCopiedToSourceDistOrGradle:false,deviceAccess:false,installed:false,environmentValuesExcluded:true});
 }
 const stages=resume?read(dir+'/stages.json'):[];
 if(resume&&stages.some(s=>s.label==='tests'&&s.code!==0)){
  for(const f of ['tests.log','tests.json'])if(fs.existsSync(dir+'/'+f))fs.renameSync(dir+'/'+f,dir+'/'+f.replace('tests.','tests-first-attempt.'));
  stages.find(s=>s.label==='tests'&&s.code!==0).label='tests-first-attempt';save(dir,'stages',stages);
 }
 async function run(label,args,cwd=source,command='node'){
  if(stages.some(s=>s.label===label&&(s.code===0||label==='check'&&s.code===1))){console.log(variant+': reuse '+label);return;}
  console.log(variant+': start '+label);const fd=fs.openSync(dir+'/'+label+'.log','w'),started=new Date().toISOString();
  // General regression tests use normal flags, not the APK's diagnostic pack overrides.
  const stageEnv=label==='tests'?{...process.env}:env;
  const code=await new Promise((resolve,reject)=>{const child=spawn(command,args,{cwd,env:stageEnv,stdio:['ignore',fd,fd],windowsHide:true});child.on('error',reject);child.on('close',resolve);});
  fs.closeSync(fd);stages.push({label,code,started,ended:new Date().toISOString()});save(dir,'stages',stages);
  if(label==='check'){
   const log=fs.readFileSync(dir+'/check.log','utf8');
   const warnings=[...log.matchAll(/\[warn\] (src\/[^\r\n]+)/g)].map(m=>m[1]);
   assert.equal(code,1);assert.deepEqual(warnings,read(previous+'/../loading-mode-continuity-local-2026-10-10/qualification-local.json').historicalFormattingOnly);
  }else assert.equal(code,0,'Failed '+variant+' '+label+'; full log retained');
  console.log(variant+': pass '+label);
 }
 await run('check',['/d','/s','/c','npm run check'],source,'cmd.exe');
 await run('target-format',[main+'/node_modules/prettier/bin/prettier.cjs','--check','src/modules/tileDiagnostics.ts','src/modules/tileDiagnosticPhases.ts','src/modules/tileDiagnosticPhases.test.ts','src/modules/tileDiagnosticPhaseApi.test.ts']);
 await run('target-lint',[main+'/node_modules/eslint/bin/eslint.js','src/modules/tileDiagnostics.ts','src/modules/tileDiagnosticPhases.ts','src/modules/tileDiagnosticPhases.test.ts','src/modules/tileDiagnosticPhaseApi.test.ts']);
 await run('tests',[main+'/node_modules/vitest/vitest.mjs','run','--reporter=json','--outputFile='+dir+'/tests.json']);
 await run('web',[main+'/node_modules/vite/bin/vite.js','build','--config','vite.phase-diagnostic.config.mts']);
 await run('assets',[source+'/scripts/check-capacitor-assets.mjs']);
 await run('budget',[source+'/scripts/check-bundle-budget.mjs']);
 assert(!fs.existsSync(source+'/dist/diagnostic/suntrail-pack-switzerland-v6.pmtiles'));
 const manifest=folder=>fs.readdirSync(folder,{recursive:true}).filter(f=>fs.statSync(folder+'/'+f).isFile()).map(f=>({file:f.replaceAll('\\','/'),bytes:fs.statSync(folder+'/'+f).size,sha256:hash(folder+'/'+f)}));
 save(dir,'web-manifest',manifest(source+'/dist'));
 save(dir,'source-manifest',manifest(source+'/src').map(f=>({...f,file:'src/'+f.file})));
 await run('sync',[main+'/node_modules/@capacitor/cli/bin/capacitor','sync','android']);
 assert(!fs.existsSync(source+'/android/app/src/main/assets/public/diagnostic/suntrail-pack-switzerland-v6.pmtiles'));
 await run('gradle',['/d','/s','/c','gradlew.bat --offline --no-daemon assembleDebug lintDebug testDebugUnitTest'],source+'/android','cmd.exe');
 save(dir,'execution',{at:new Date().toISOString(),buildComplete:true,packagingComplete:false,installed:false,deviceAccess:false});
 await run('packaging-tests',['-m','unittest','test_package_apk.py'],dir,'python');
 await run('packaging',['package_apk.py'],dir,'python');
 save(dir,'execution',{at:new Date().toISOString(),buildComplete:true,packagingComplete:true,installed:false,deviceAccess:false});
}
