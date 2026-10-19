import tailwindcss from '@tailwindcss/vite';
import { sveltekit } from '@sveltejs/kit/vite';
import adapter from '@sveltejs/adapter-auto';
import { defineConfig } from 'vite';
import viteCompression from 'vite-plugin-compression';
import { imagetools } from 'vite-imagetools';

export default defineConfig({
	plugins: [
		tailwindcss(),
		sveltekit({
			// adapter-auto only supports some environments, see https://svelte.dev/docs/kit/adapter-auto for a list.
			// If your environment is not supported, or you settled on a specific environment, switch out the adapter.
			// See https://svelte.dev/docs/kit/adapters for more information about adapters.
			adapter: adapter()
		}),
		imagetools(),

		// Generate Brotli-compressed versions of assets
		viteCompression({
			algorithm: 'brotliCompress',
			ext: '.br',
			threshold: 1024 // only compress files larger than 1 KB
		}),

		// Generate Gzip-compressed versions for fallback
		viteCompression({
			algorithm: 'gzip',
			ext: '.gz',
			threshold: 1024
		})
	],

	build: {
		sourcemap: false // optional: disable source maps in production
		// Vite 8 minifies with Oxc by default (esbuild is no longer bundled)
	}
});
