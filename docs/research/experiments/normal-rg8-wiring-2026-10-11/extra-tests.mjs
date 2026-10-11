import fs from 'node:fs';
import path from 'node:path';
import { format } from 'prettier';
import { main, root } from './prepare.mjs';
const original = fs.readFileSync(
    main + '/src/modules/workerManager.test.ts',
    'utf8'
);
const prefix = original.slice(
    0,
    original.indexOf("    it('should create a pool")
);
const resolved = prefix.replace(
    /(['"])(\.\.?\/[^'"]+)\1/g,
    (_, q, relative) =>
        q +
        path.resolve(main + '/src/modules', relative).replaceAll('\\', '/') +
        '.ts' +
        q
);
const source =
    resolved + fs.readFileSync(root + '/manager-tests-body.txt', 'utf8');
fs.writeFileSync(
    root + '/Manager.integration.test.ts',
    await format(source, {
        parser: 'typescript',
        tabWidth: 4,
        singleQuote: true,
    }),
    { flag: 'wx' }
);
// cacheOnly is a constructor option and readonly in the application contract.
for (const name of ['tests-body.ts', 'Tile.integration.test.ts']) {
    const source = fs
        .readFileSync(root + '/' + name, 'utf8')
        .replace(
            /new Tile\(0, 0, 14, '(rg-direct|bitmap-direct|cancel-rg-a|cancel-rg-b)'\)/g,
            "new Tile(0, 0, 14, '$1', true)"
        )
        .replace(/^\s*tile\.cacheOnly = true;\r?\n/gm, '')
        .replace(/^\s*a\.cacheOnly = b\.cacheOnly = true;\r?\n/gm, '');
    fs.writeFileSync(
        root + '/' + name,
        await format(source, {
            parser: 'typescript',
            tabWidth: 4,
            singleQuote: true,
        })
    );
}
