import js from '@eslint/js';
import globals from 'globals';
export default [{
    files: ['early-gate.mjs','gate.test.mjs','authorization.test.mjs'],
    languageOptions: {globals: {...globals.browser,...globals.node}},
    rules: {...js.configs.recommended.rules,'no-unused-vars': ['error',{caughtErrors:'none'}], 'no-var':'error','prefer-const':'error'},
}];
