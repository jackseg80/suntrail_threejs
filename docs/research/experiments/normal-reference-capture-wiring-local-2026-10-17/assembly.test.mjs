import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
    plugins,
    main,
    originalSnapshot,
    countedSnapshot,
    actualCache,
    replaceSnapshotImport,
} from './assembly.mjs';
import { plugins as prior } from '../normal-render-hooks-wiring-local-2026-10-16/assembly.mjs';
async function apply(all, file) {
    const id = main + '/' + file;
    let code = fs.readFileSync(id, 'utf8');
    for (const plugin of all)
        if (typeof plugin.transform === 'function') {
            const result = await plugin.transform(code, id);
            if (result !== undefined)
                code = typeof result === 'string' ? result : result.code;
        }
    return code;
}
test('both assembled terrain modules change exactly one snapshot import', async () => {
    for (const variant of ['reference', 'candidate']) {
        const before = await apply(prior(variant), 'src/modules/terrain.ts'),
            after = await apply(plugins(variant), 'src/modules/terrain.ts');
        assert.equal(
            after,
            before.replace(
                JSON.stringify(originalSnapshot),
                JSON.stringify(countedSnapshot)
            )
        );
        assert.equal(after.split(JSON.stringify(countedSnapshot)).length, 2);
        assert(after.includes('camera-scratch-checks-v1'));
    }
});
test('actual cache path remains the default; unselected cache optimizations are not imported', async () => {
    for (const variant of ['reference', 'candidate']) {
        const before = await apply(prior(variant), 'src/modules/tileCache.ts'),
            after = await apply(plugins(variant), 'src/modules/tileCache.ts');
        assert.equal(after, before);
        assert(after.includes(JSON.stringify(actualCache)));
        for (const path of [
            'normal-flat-cache-local',
            'normal-specialized-snapshot-local',
            'normal-cache-capture-local-2026-10-13/capture.mjs',
        ])
            assert(!after.includes(path));
    }
});
test('missing, duplicate or already replaced import and unsupported variants refuse', () => {
    const anchor = JSON.stringify(originalSnapshot);
    for (const code of [
        '',
        anchor + anchor,
        JSON.stringify(countedSnapshot),
        anchor + JSON.stringify(countedSnapshot),
    ])
        assert.throws(() => replaceSnapshotImport(code), /drift/);
    assert.throws(() => plugins('production'), /variant/);
    const plugin = plugins('reference').at(-1);
    assert.equal(
        plugin.transform('untouched', main + '/src/modules/tileCache.ts'),
        undefined
    );
});
