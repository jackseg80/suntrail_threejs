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
        files: ['**/fixture.mjs'],
        languageOptions: { globals: globals.browser },
    },
    {
        files: ['**/worker.mjs'],
        languageOptions: { globals: globals.worker },
    },
];
