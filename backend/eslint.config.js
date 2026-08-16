const js = require('@eslint/js');
const globals = require('globals');

// Cleanup Phase 8 (optional). Nothing here catches copy-pasted *logic* —
// that's what Phases 1/2/5 were for — but no-duplicate-imports and
// no-unused-vars are the cheap, automatable half of "check for an existing
// helper before writing a new one."
module.exports = [
  js.configs.recommended,
  {
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'commonjs',
      globals: {
        ...globals.node,
        ...globals.jest
      }
    },
    rules: {
      'no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      'no-duplicate-imports': 'error',
      'no-console': 'off'
    }
  },
  {
    ignores: ['node_modules/', 'uploads/', 'coverage/']
  }
];
