import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url)),
    base = path.dirname(root),
    old = base + '/normal-compact-apks-prepared-2026-10-13',
    files = [];
const sha = (x) => crypto.createHash('sha256').update(x).digest('hex');
const names = (x) =>
    x
        .replaceAll(
            'normal-compact-apks-prepared-2026-10-13',
            'normal-cache-reference-apk-prepared-2026-10-13'
        )
        .replaceAll('compact-witness-bridge', 'cache-counts-bridge');
function once(x, anchor, replacement) {
    assert.equal(x.split(anchor).length, 2, anchor);
    return x.replace(anchor, replacement);
}
function save(name, edit = names) {
    const raw = fs.readFileSync(old + '/' + name, 'utf8'),
        code = edit(raw);
    fs.writeFileSync(root + '/' + name, code, { flag: 'wx' });
    files.push({
        source: path.relative(base, old + '/' + name).replaceAll('\\', '/'),
        file: name,
        originalSHA256: sha(raw),
        generatedSHA256: sha(code),
    });
}
save('assembly.mjs', (x) => {
    x = names(x).replace(
        '../normal-compact-witness-local-2026-10-13/assembly.mjs',
        '../normal-cache-capture-local-2026-10-13/assembly.mjs'
    );
    x = once(
        x,
        "import { plugins as candidatePlugins } from '../normal-rg8-android-guards-prepared-2026-10-12/assembly.mjs';",
        ''
    );
    x = once(
        x,
        "if (!['reference', 'candidate'].includes(variant))",
        "if (variant !== 'reference')"
    );
    return once(
        x,
        "        ...(variant === 'candidate'\n            ? candidatePlugins(served)\n            : referencePlugins('reference', served)),",
        "        ...referencePlugins('reference', served),"
    );
});
save('build.mjs', (x) => {
    x = names(x).replaceAll(
        'suntrail-normal-compact-',
        'suntrail-cache-counts-'
    );
    x = once(
        x,
        "        '/outputs/progressive-terrain/normal-compact-witness-local-2026-10-13',",
        "        '/outputs/progressive-terrain/normal-compact-witness-local-2026-10-13',\n    main + '/outputs/progressive-terrain/normal-cache-capture-local-2026-10-13',\n    main + '/outputs/progressive-terrain/normal-cache-diagnostic-pilot-local-2026-10-13',"
    );
    x = once(
        x,
        "folder.endsWith('/normal-compact-witness-local-2026-10-13')",
        "folder.endsWith('/normal-compact-witness-local-2026-10-13') || folder.endsWith('/normal-cache-capture-local-2026-10-13') || folder.endsWith('/normal-cache-diagnostic-pilot-local-2026-10-13')"
    );
    x = once(
        x,
        "for (const variant of ['reference', 'candidate'])",
        "for (const variant of ['reference'])"
    );
    x = once(
        x,
        '        "\'suntrail-cache-counts-\' + variant"\n    );',
        "        \"'suntrail-cache-counts-' + variant\"\n    ).replace(\"for variant in ['reference', 'candidate']:\",\"for variant in ['reference']:\");"
    );
    x = once(
        x,
        '    newPackaging.replace(',
        "    newPackaging.replace(\"for variant in ['reference']:\",\"for variant in ['reference', 'candidate']:\").replace("
    );
    x = x.replace(
        'onlyFinalBasenameChanged: true',
        'onlyBasenameAndVariantListChanged: true'
    );
    return x;
});
save('verify.py', (x) =>
    names(x).replace(
        "for variant in ['reference','candidate']:",
        "for variant in ['reference']:"
    )
);
save('smoke.mjs', (x) => {
    x = names(x).replace(
        "for (const variant of ['reference', 'candidate'])",
        "for (const variant of ['reference'])"
    );
    x = once(
        x,
        "import { decodeSnapshot } from '../normal-capture-local-2026-10-13/decode.mjs';",
        "import { decodeSnapshot } from '../normal-capture-local-2026-10-13/decode.mjs';\nimport {parseFailureTelemetry} from '../normal-cache-diagnostic-pilot-local-2026-10-13/pilot/failure-telemetry.mjs';"
    );
    x = once(
        x,
        "        await page.goto(base + '/app.html', { waitUntil: 'domcontentloaded' });",
        `        const injected=await page.evaluate(()=>{
            const own=Object.getOwnPropertyDescriptor(performance,'now');let tick=0,error;
            Object.defineProperty(performance,'now',{configurable:true,value:()=>tick++});
            try {window.__residencyDiagnostic.snapshot();}catch(e){error=String(e.message);}finally{if(own)Object.defineProperty(performance,'now',own);else delete performance.now;}
            return {error,clockReads:tick,restored:typeof performance.now==='function'&&Object.getOwnPropertyDescriptor(performance,'now')?.value===own?.value};
        });
        const telemetry=parseFailureTelemetry(injected.error);
        assert.equal(telemetry.kind,'budget-telemetry');assert.equal(telemetry.details.elapsedMs,7);assert.equal(telemetry.details.budgetMs,5);assert.equal(telemetry.details.completeSnapshotAdmitted,false);assert.equal(injected.clockReads,8);assert(injected.restored);
        result.compiledFailureTelemetry={injected,telemetry,syntheticClock:true,nativeCostQualified:false};
        await page.goto(base + '/app.html', { waitUntil: 'domcontentloaded' });`
    );
    return x;
});
fs.writeFileSync(
    root + '/source-provenance.json',
    JSON.stringify({ files, phoneAccess: false, newAPK: false }, null, 2) +
        '\n',
    { flag: 'wx' }
);
console.log('Single-reference APK preparation generated; no device access.');
