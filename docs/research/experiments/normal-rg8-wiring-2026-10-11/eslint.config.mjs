import js from '@eslint/js';
import globals from 'globals';
import original from '../../../eslint.config.mjs';
export default [
    {
        files: ['**/tests-body.ts'],
        languageOptions: {
            globals: {
                getFromCache: 'readonly',
                mockState: 'readonly',
                loadTileData: 'readonly',
                Tile: 'readonly',
                addToCache: 'readonly',
            },
        },
    },
    {
        files: ['**/*.mjs'],
        languageOptions: {
            globals: globals.node,
            ecmaVersion: 'latest',
            sourceType: 'module',
        },
        rules: js.configs.recommended.rules,
    },
    {
        files: ['**/fixture.mjs'],
        languageOptions: { globals: globals.browser },
    },
    {
        files: ['**/real-worker.mjs'],
        languageOptions: { globals: globals.worker },
    },
    { ...original[1], files: ['**/*.ts'] },
    { ...original[2], files: ['**/candidate/src/workers/**/*.ts'] },
    {
        files: ['**/*test.ts', '**/*body.ts'],
        languageOptions: {
            globals: {
                vi: 'readonly',
                describe: 'readonly',
                it: 'readonly',
                expect: 'readonly',
                beforeEach: 'readonly',
            },
        },
    },
];
