// eslint.config.mjs
import js from '@eslint/js';
import globals from 'globals';
import svelte from 'eslint-plugin-svelte';

export default [
  // Ignore build artifacts
  {
    ignores: ['build/**', '.svelte-kit/**', 'dist/**']
  },

  // JS/TS files
  {
    files: ['**/*.js', '**/*.cjs', '**/*.mjs', '**/*.ts'],
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: 'module',
      globals: {
        ...globals.browser,
        ...globals.node
      }
    },
    rules: {
      ...js.configs.recommended.rules
    }
  },

  // Svelte files
  {
    files: ['**/*.svelte'],
    languageOptions: {
      parser: svelte.parser,
      parserOptions: {
        ecmaVersion: 2023,
        sourceType: 'module'
      }
    },
    plugins: {
      svelte
    },
    rules: {
      // Base recommended rules
      ...svelte.configs['recommended'].rules,

      // Accessibility-focused rules (this is where your SEO-adjacent enforcement happens)
      ...svelte.configs['a11y'].rules,

      // Optional: make some a11y rules stricter
      'svelte/alt-text': 'error', // require alt on <img>, aria-label on roles, etc.
      'svelte/anchor-has-content': 'error',
      'svelte/aria-role': 'error',
      'svelte/valid-aria-attributes': 'error',
      'svelte/no-positive-tabindex': 'warn',
      'svelte/media-has-caption': 'warn',

      // Play nice with Prettier
      'svelte/no-at-html-tags': 'off' // if you rely on {@html} for trusted content
    }
  }
];
