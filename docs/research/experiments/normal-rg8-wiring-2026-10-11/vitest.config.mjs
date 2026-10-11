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
            'src/modules/terrain/Tile.test.ts',
            'src/modules/tileResponseMerge.test.ts',
            'src/modules/tileCache.test.ts',
            'src/modules/workerManager.test.ts',
            root + '/Tile.integration.test.ts',
            root + '/Manager.integration.test.ts',
        ],
        pool: 'forks',
        maxWorkers: 1,
        clearMocks: true,
    },
});
