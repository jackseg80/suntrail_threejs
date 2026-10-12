import { defineConfig } from 'vitest/config';
import { plugins as referencePlugins } from '../normal-rg8-android-prepared-2026-10-12/assembly.mjs';
import { plugins as candidatePlugins } from '../normal-rg8-android-guards-prepared-2026-10-12/assembly.mjs';
import { main, root, plugin, saveEvidence } from './assembly.mjs';
const variant = process.env.RESIDENCY_VARIANT ?? 'reference';
if (!['reference', 'candidate'].includes(variant))
    throw new Error('Invalid residence variant');
export default defineConfig({
    root: main,
    cacheDir: root + '/test-cache-' + variant,
    define: { __APP_VERSION__: JSON.stringify('5.92.2') },
    plugins: [
        ...(variant === 'candidate'
            ? candidatePlugins()
            : referencePlugins('reference')),
        plugin(),
    ],
    test: {
        environment: 'happy-dom',
        setupFiles: [main + '/src/test/setup.ts'],
        include: [
            'outputs/progressive-terrain/normal-residency-local-2026-10-12/*.test.mjs',
        ],
        pool: 'forks',
        maxWorkers: 1,
        clearMocks: true,
        reporters: [
            'default',
            {
                onFinished() {
                    saveEvidence(variant);
                },
            },
        ],
    },
});
