// eslint.config.mjs
import js from '@eslint/js';
import globals from 'globals';
import svelte from 'eslint-plugin-svelte';

// Custom rule: forbid raw <img> in Svelte files
const noImgInSvelteRule = {
	meta: {
		type: 'problem',
		docs: {
			description:
				'Disallow raw <img> tags in Svelte components. Use <Image> from $lib/components/Image.svelte instead.',
			recommended: false
		},
		schema: []
	},
	create(context) {
		return {
			SvelteElement(node) {
				// For eslint-plugin-svelte / svelte-eslint-parser:
				// <img> => SvelteElement with name.name === 'img'
				if (node.name && node.name.name === 'img') {
					context.report({
						node,
						message:
							'Use <Image> from $lib/components/Image.svelte instead of <img> to enforce lazy loading.'
					});
				}
			}
		};
	}
};

export default [
	// Ignore generated/build artifacts
	{
		ignores: ['build/**', '.svelte-kit/**', 'dist/**']
	},

	// Base JS config
	{
		files: ['**/*.{js,cjs,mjs,ts}'],
		languageOptions: {
			ecmaVersion: 2023,
			sourceType: 'module',
			globals: {
				...globals.browser,
				...globals.node
			}
		},
		...js.configs.recommended
	},

	// Svelte recommended config (flat)
	// This sets up parser + core + a11y rules for .svelte files.
	...svelte.configs['flat/recommended'],

	// Our additional Svelte-only overrides (runs AFTER recommended)
	{
		files: ['**/*.svelte'],
		plugins: {
			// add our local custom rules
			local: {
				rules: {
					'no-img-in-svelte': noImgInSvelteRule
				}
			}
		},
		rules: {
			// Enforce <Image> instead of <img>
			'local/no-img-in-svelte': 'error'
		}
	}
];
