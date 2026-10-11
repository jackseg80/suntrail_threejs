import fs from 'node:fs';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
assert(!fs.existsSync('check-result.json'),'Preserve check');
const result=spawnSync('cmd.exe',['/d','/s','/c','npm run check'],{encoding:'utf8',windowsHide:true});
fs.writeFileSync('check.log',result.stdout+result.stderr,{flag:'wx'});
const receipt={at:new Date().toISOString(),exitCode:result.status};
fs.writeFileSync('check-result.json',JSON.stringify(receipt,null,2)+'\n',{flag:'wx'});console.log(JSON.stringify(receipt));
if(result.status!==0)process.exitCode=1;
