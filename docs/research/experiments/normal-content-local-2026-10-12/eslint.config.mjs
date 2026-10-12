import js from '@eslint/js';
import globals from 'globals';
export default [
    {
        files: ['**/*.mjs'],
        languageOptions: {
            globals: { ...globals.node, ...globals.browser },
            sourceType: 'module',
            ecmaVersion: 'latest',
        },
        rules: js.configs.recommended.rules,
    },
];
