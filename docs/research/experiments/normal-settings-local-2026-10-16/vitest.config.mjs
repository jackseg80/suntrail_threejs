import { defineConfig } from 'vitest/config';
export default defineConfig({
    root: 'D:/Python/suntrail_threejs',
    cacheDir:
        'outputs/progressive-terrain/normal-settings-local-2026-10-16/test-cache',
    define: { __APP_VERSION__: JSON.stringify('5.92.2') },
    test: {
        environment: 'happy-dom',
        setupFiles: ['src/test/setup.ts'],
        include: [
            'outputs/progressive-terrain/normal-settings-local-2026-10-16/integration.test.mjs',
        ],
        pool: 'forks',
        maxWorkers: 1,
        clearMocks: true,
    },
});
