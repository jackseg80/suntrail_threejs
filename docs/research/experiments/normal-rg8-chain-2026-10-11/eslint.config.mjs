import js from '@eslint/js';
import globals from 'globals';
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
            '**/fixture-loader.mjs',
            '**/fixture-state.mjs',
            '**/boundaries.mjs',
        ],
        languageOptions: { globals: globals.browser },
    },
];
