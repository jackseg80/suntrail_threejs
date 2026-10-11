import { defineConfig } from 'vitest/config';
import { plugin, main, root } from './prepare.mjs';
export default defineConfig({
    root: main,
    plugins: [plugin()],
    test: {
        environment: 'happy-dom',
        globals: true,
        setupFiles: [main + '/src/test/setup.ts'],
        include: [
            'src/modules/materialPool.test.ts',
            'src/modules/terrain/Tile.test.ts',
            root + '/pool.test.ts',
        ],
        pool: 'forks',
        maxWorkers: 1,
        clearMocks: true,
    },
});
