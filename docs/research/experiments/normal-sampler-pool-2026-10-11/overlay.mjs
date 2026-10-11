import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import {
    plugin as rgPlugin,
    candidateEntries,
} from '../normal-rg8-wiring-local-2026-10-11/prepare.mjs';
import { patchModule } from '../normal-restore-disposal-local-2026-10-11/patch.mjs';
export const root = path
        .dirname(fileURLToPath(import.meta.url))
        .replaceAll('\\', '/'),
    main = 'D:/Python/suntrail_threejs';
export const hash = (bytes) =>
    crypto.createHash('sha256').update(bytes).digest('hex');
export const modulePath = main + '/node_modules/three/build/three.module.js';
const stubPaths = [
    'state',
    'vegetation',
    'poi',
    'buildings',
    'hydrology',
    'terrain',
    'networkMonitor',
    'config',
    'tileLoader',
];
export function plugins({ rg, guarded }, transforms) {
    candidateEntries();
    const lookup = new Map(
        stubPaths.map((name) => [
            main + '/src/modules/' + name + '.ts',
            root +
                '/' +
                (name === 'tileLoader'
                    ? 'fixture-loader.mjs'
                    : 'boundaries.mjs'),
        ])
    );
    const original = fs.readFileSync(modulePath, 'utf8');
    const virtual = rgPlugin();
    const normalize = (id) => id.split('?')[0];
    return [
        {
            name: 'explicit-fixture-boundaries',
            enforce: 'pre',
            resolveId(id, importer) {
                const direct = id.replaceAll('\\', '/');
                const resolved =
                    id.startsWith('.') && importer
                        ? path
                              .resolve(path.dirname(importer.split('?')[0]), id)
                              .replaceAll('\\', '/')
                        : direct.replace(/^\/@fs\//, '');
                for (const suffix of ['', '.ts'])
                    if (lookup.has(resolved + suffix))
                        return lookup.get(resolved + suffix);
            },
            transform(code, id) {
                if (id.replaceAll('\\', '/') === modulePath) {
                    const served = guarded ? patchModule(code) : code;
                    transforms.push({
                        guarded,
                        originalSHA256: hash(original),
                        servedSHA256: hash(served),
                    });
                    return served;
                }
            },
        },
        ...(rg
            ? [
                  {
                      ...virtual,
                      load(id) {
                          return virtual.load(normalize(id));
                      },
                      transform(code, id) {
                          const source = virtual.transform(code, normalize(id));
                          if (source !== undefined)
                              transforms.push({
                                  virtualId: id,
                                  servedSHA256: hash(source),
                              });
                          return source;
                      },
                  },
              ]
            : []),
    ];
}
