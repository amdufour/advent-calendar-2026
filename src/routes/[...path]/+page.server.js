// src/routes/[...path]/+page.server.js
import { LANGUAGES, DEFAULT_LANG } from '#lib/config/i18n.js';
import { loadPageContent } from '#lib/content/archie.js';
import { redirect, error } from '@sveltejs/kit';
import { releasedSubjects } from '#lib/server/stories.js';

export async function load({ params, url }) {
	const raw = params.path ?? '';
	const segments = raw.split('/').filter(Boolean);

	// Ignore obvious asset/file-like requests
	if (segments.some((seg) => seg.includes('.'))) {
		throw error(404, 'Not found');
	}

	const multi = LANGUAGES.length > 1;

	// ---------- SINGLE-LANGUAGE MODE ----------
	if (!multi) {
		// "/" → home
		if (segments.length === 0) {
			// the home page is the village: it labels open houses with their subject
			const home = await loadPageContent({ page: 'home', lang: DEFAULT_LANG });
			return { ...home, subjects: releasedSubjects(url) };
		}

		const first = segments[0];

		// Legacy "/en" or "/en/xyz" → strip lang prefix
		if (first === DEFAULT_LANG) {
			const rest = segments.slice(1);
			const target = '/' + rest.join('/');
			throw redirect(308, target || '/');
		}

		// Never expose "/home" → redirect to "/"
		if (first === 'home' && segments.length === 1) {
			throw redirect(308, '/');
		}

		// Normal pages: "/about", "/contact", etc.
		if (first.includes('.')) throw error(404, 'Not found');

		try {
			return await loadPageContent({ page: first, lang: DEFAULT_LANG });
		} catch {
			throw error(404, 'Page not found');
		}
	}

	// ---------- MULTI-LANGUAGE MODE ----------

	// "/" → "/<defaultLang>"
	if (segments.length === 0) {
		throw redirect(308, `/${DEFAULT_LANG}`);
	}

	const maybeLang = segments[0];

	// If first segment is not a valid lang, redirect to default lang
	if (!LANGUAGES.includes(maybeLang)) {
		const page = segments[0] || 'home';
		const suffix = page === 'home' ? '' : `/${page}`;
		throw redirect(308, `/${DEFAULT_LANG}${suffix}`);
	}

	const lang = maybeLang;
	const page = segments[1] || 'home';

	if (page.includes('.')) throw error(404, 'Not found');

	try {
		const content = await loadPageContent({ page, lang });
		return page === 'home' ? { ...content, subjects: releasedSubjects(url) } : content;
	} catch {
		throw error(404, 'Page not found');
	}
}
