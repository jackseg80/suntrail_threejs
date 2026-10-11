import js from '@eslint/js';
import globals from 'globals';
import original from '../../../eslint.config.mjs';
export default [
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
        files: [
            '**/fixture.mjs',
            '**/bootstrap.mjs',
            '**/boundaries.mjs',
            '**/fixture-state.mjs',
            '**/fixture-loader.mjs',
        ],
        languageOptions: { globals: globals.browser },
    },
    { ...original[1], files: ['**/*.ts'] },
];
