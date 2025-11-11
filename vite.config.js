import tailwindcss from '@tailwindcss/vite';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import viteCompression from 'vite-plugin-compression';
import { imagetools } from 'vite-imagetools';

export default defineConfig({
	plugins: [
		tailwindcss(),
		sveltekit(),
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
		sourcemap: false, // optional: disable source maps in production
		minify: 'esbuild' // fast, high-quality minifier
	}
});
