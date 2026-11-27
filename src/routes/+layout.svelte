<script>
	import '../app.css';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { LANGUAGES, DEFAULT_LANG } from '#lib/config/i18n.js';

	// Get both `data` (from route load) and `children`
	const { data, children } = $props();

	const hasMultiLang = LANGUAGES.length > 1;
	const currentPath = $derived(page.url.pathname);

	const currentLang = $derived.by(() => {
		const segments = currentPath.split('/').filter(Boolean);

		if (hasMultiLang && LANGUAGES.includes(segments[0])) {
			return segments[0];
		}

		// fall back to whatever the page load returned, or default
		return data?.lang ?? DEFAULT_LANG;
	});

	// Keep <html lang="..."> in sync (client-side)
	$effect(() => {
		document.documentElement.lang = currentLang;
	});

	// Returns a pathname without a leading slash, as expected by `resolve()`
	function makeLangHref(targetLang) {
		if (!hasMultiLang) return '';

		const segments = currentPath.split('/').filter(Boolean);

		// "/" -> "<lang>"
		if (segments.length === 0) return targetLang;

		// "/en" or "/en/slug"
		if (LANGUAGES.includes(segments[0])) {
			if (segments.length === 1) return targetLang; // "/en" -> "fr"
			segments[0] = targetLang; // "/en/about" -> "fr/about"
			return segments.join('/');
		}

		// No lang prefix (unexpected) -> inject
		return `${targetLang}/` + segments.join('/');
	}
</script>

<svelte:head>
	{#each LANGUAGES as lang (lang)}
		<link
			rel="alternate"
			hreflang={lang}
			href={`https://voila.studio/${lang}${page.url.pathname.replace(/^\/[a-z]{2}/, '')}`}
		/>
	{/each}
	<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
	<title>Good News Avdent Calendar 2026</title>
	<meta
		name="description"
		content="Ending the year on a positive note with a selection of data visualizations about what actually improved."
	/>
	<meta name="viewport" content="width=device-width, initial-scale=1" />
	<meta property="og:title" content={data?.meta?.title ?? ''} />
	<meta property="og:description" content={data?.meta?.description ?? ''} />
	<meta property="og:type" content="website" />
	<meta property="og:url" content={`https://voila.studio${page.url.pathname}`} />
</svelte:head>

<main class="p-6">
	{@render children()}
</main>
