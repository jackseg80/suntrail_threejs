import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { gzipSync, gunzipSync } from 'node:zlib';
import { root, main, hash } from './prepare.mjs';
export const folder='docs/research/experiments/normal-sampler-pool-2026-10-11';
export const documents=['docs/research/NORMALES_POOL_SAMPLERS_BORNE_LOCAL_2026-10-11.md','docs/research/BILAN_PLAN_MEMOIRE_RENDU_2026-10-11.md'];
export function createArchive(){
    assert(!fs.existsSync(main+'/'+folder));
    const files=fs.readdirSync(root).filter(f=>/\.(mjs|json|ts|md|html)$/.test(f)&&!f.startsWith('qualification-final'));
    files.push('candidate/src/modules/materialPool.ts');
    for(const attempt of ['pool-v1','pool-v2','pool-v3'])
        for(const f of fs.readdirSync(root+'/'+attempt))files.push(attempt+'/'+f);
    const manifest=[];
    for(const source of files.sort()){
        const raw=fs.readFileSync(root+'/'+source);
        const compress=source.startsWith('pool-v')||source.endsWith('.json')||source.startsWith('typecheck-v1-materialPool');
        const file=source+(compress?'.gz':'');
        const stored=compress?gzipSync(raw,{level:9}):raw;
        if(compress)assert.deepEqual(gunzipSync(stored),raw);
        fs.mkdirSync(path.dirname(main+'/'+folder+'/'+file),{recursive:true});
        fs.writeFileSync(main+'/'+folder+'/'+file,stored,{flag:'wx'});
        manifest.push({file,source,sha256:hash(stored),rawSHA256:hash(raw),bytes:stored.length,rawBytes:raw.length,encoding:compress?'gzip':'plain'});
    }
    return manifest;
}
