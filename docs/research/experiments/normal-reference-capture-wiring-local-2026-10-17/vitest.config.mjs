import { defineConfig } from 'vitest/config';
import { main, root, plugins } from './assembly.mjs';
const variant = process.env.CAPTURE_WIRING_VARIANT ?? 'reference';
if (!['reference', 'candidate'].includes(variant))
    throw Error('Explicit diagnostic variant required');
export default defineConfig({
    root: main,
    cacheDir: root + '/test-cache-' + variant,
    define: { __APP_VERSION__: JSON.stringify('5.92.2') },
    plugins: plugins(variant),
    test: {
        environment: 'happy-dom',
        setupFiles: [main + '/src/test/setup.ts'],
        include: [
            'outputs/progressive-terrain/normal-cache-capture-local-2026-10-13/integration.test.mjs',
            'outputs/progressive-terrain/normal-render-hooks-wiring-local-2026-10-16/integration.test.mjs',
        ],
        pool: 'forks',
        maxWorkers: 1,
        clearMocks: true,
    },
});
