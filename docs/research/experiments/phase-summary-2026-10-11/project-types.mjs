import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url)),main='D:/Python/suntrail_threejs';
const normalize=p=>path.resolve(p).replaceAll('\\','/').toLowerCase();
const overrides=new Map([
 [normalize(main+'/src/modules/tileDiagnostics.ts'),fs.readFileSync(root+'/lab/tileDiagnostics.ts','utf8')],
 [normalize(main+'/src/modules/tileDiagnosticPhases.ts'),fs.readFileSync(root+'/lab/tileDiagnosticPhases.ts','utf8')]
]);
const cfg=ts.readConfigFile(main+'/tsconfig.json',ts.sys.readFile);assert(!cfg.error);
const parsed=ts.parseJsonConfigFileContent(cfg.config,ts.sys,main);assert.equal(parsed.errors.length,0);
const host=ts.createCompilerHost({...parsed.options,noEmit:true});
const originalRead=host.readFile.bind(host),originalExists=host.fileExists.bind(host),originalGet=host.getSourceFile.bind(host);
host.readFile=file=>overrides.get(normalize(file))??originalRead(file);
host.fileExists=file=>overrides.has(normalize(file))||originalExists(file);
host.getSourceFile=(file,version,onError,newFile)=>overrides.has(normalize(file))
 ? ts.createSourceFile(file,overrides.get(normalize(file)),version,true):originalGet(file,version,onError,newFile);
const program=ts.createProgram(parsed.fileNames,{...parsed.options,noEmit:true},host);
const diagnostics=ts.getPreEmitDiagnostics(program);
const receipt={at:new Date().toISOString(),projectFiles:parsed.fileNames.length,diagnostics:diagnostics.map(d=>
 ({file:d.file?.fileName,message:ts.flattenDiagnosticMessageText(d.messageText,'\n')})),
 virtualSourceOverrides:[...overrides.keys()],writesToProduct:false};
assert(!fs.existsSync(root+'/project-types.json'),'Preserve type receipt');
fs.writeFileSync(root+'/project-types.json',JSON.stringify(receipt,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify(receipt));if(diagnostics.length)process.exitCode=1;
