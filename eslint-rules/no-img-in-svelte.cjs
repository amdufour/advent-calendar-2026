// eslint-rules/no-img-in-svelte.cjs

module.exports = {
	meta: {
		type: 'problem',
		docs: {
			description: 'Disallow raw <img> tags in Svelte components. Use <Image> instead.',
			recommended: false
		},
		schema: []
	},
	create(context) {
		return {
			SvelteElement(node) {
				// For eslint-plugin-svelte parser: <img> is SvelteElement with name.name === 'img'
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
