// scripts/generate-seo.mjs
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PAGE_DOCS } from '../src/lib/content/pages.js';
import { LANGUAGES } from '../src/lib/config/i18n.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Where to write the files so SvelteKit serves them from the site root
const STATIC_DIR = path.join(__dirname, '../static');

// Configure your production site URL here or via env
const SITE_URL = process.env.SITE_URL || 'https://annemariedufour.com/';

async function ensureStaticDir() {
	await fs.mkdir(STATIC_DIR, { recursive: true });
}

function buildUrls() {
	const urls = new Set();
	const pages = Object.keys(PAGE_DOCS);

	if (LANGUAGES.length === 1) {
		// Single-language mode: no /en prefix, home is "/"
		for (const page of pages) {
			if (page === 'home') {
				urls.add(`${SITE_URL}/`);
			} else {
				urls.add(`${SITE_URL}/${page}`);
			}
		}
	} else {
		// Multi-language mode: /en, /en/about, /fr/about, ...
		for (const lang of LANGUAGES) {
			for (const page of pages) {
				if (page === 'home') {
					urls.add(`${SITE_URL}/${lang}`);
				} else {
					urls.add(`${SITE_URL}/${lang}/${page}`);
				}
			}
		}
	}

	return Array.from(urls);
}

async function generateSitemap() {
	const urls = buildUrls();

	const xml =
		`<?xml version="1.0" encoding="UTF-8"?>\n` +
		`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
		urls.map((loc) => `  <url><loc>${loc}</loc></url>`).join('\n') +
		`\n</urlset>\n`;

	const sitemapPath = path.join(STATIC_DIR, 'sitemap.xml');
	await fs.writeFile(sitemapPath, xml, 'utf8');
	console.log(`📄 Generated sitemap.xml with ${urls.length} URLs`);
}

async function generateRobots() {
	const content = `User-agent: *\n` + `Allow: /\n` + `Sitemap: ${SITE_URL}/sitemap.xml\n`;

	const robotsPath = path.join(STATIC_DIR, 'robots.txt');
	await fs.writeFile(robotsPath, content, 'utf8');
	console.log(`🤖 Generated robots.txt`);
}

async function run() {
	await ensureStaticDir();
	await generateSitemap();
	await generateRobots();
}

run().catch((err) => {
	console.error('❌ Failed to generate sitemap/robots', err);
	process.exit(1);
});
