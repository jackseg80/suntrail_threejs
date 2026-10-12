import { defineConfig, mergeConfig } from 'vitest/config';
import base from './base-config.mjs';
import { main, plugins } from './assembly.mjs';
export default defineConfig(
    mergeConfig(base, {
        root: main,
        cacheDir:
            main +
            '/outputs/progressive-terrain/normal-rg8-android-prepared-2026-10-12/test-cache',
        plugins: plugins('candidate'),
        test: {
            environment: 'happy-dom',
            globals: true,
            setupFiles: [main + '/src/test/setup.ts'],
            include: ['src/**/*.test.ts'],
            pool: 'forks',
            maxWorkers: 2,
            clearMocks: true,
        },
    })
);
