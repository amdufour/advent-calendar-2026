<script>
	import '../app.css';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { LANGUAGES, DEFAULT_LANG } from '#lib/config/i18n.js';
	import AiDisclaimer from '#lib/components/AiDisclaimer.svelte';

	// Get both `data` (from route load) and `children`
	const { data, children } = $props();

	// the site's public address, for canonical and share links
	const SITE = 'https://advent-2026.annemariedufour.com';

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
	<!-- one language: a canonical URL; alternates per language only if more are added -->
	<link rel="canonical" href={`${SITE}${page.url.pathname}`} />
	{#if hasMultiLang}
		{#each LANGUAGES as lang (lang)}
			<link
				rel="alternate"
				hreflang={lang}
				href={`${SITE}/${lang}${page.url.pathname.replace(/^\/[a-z]{2}/, '')}`}
			/>
		{/each}
	{/if}
	<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
	<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png" />
	<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
	<title>An Advent Calendar of Good News</title>
	<meta
		name="description"
		content="Ending the year on a positive note with a selection of data visualizations about what actually improved in 2026."
	/>
	<meta name="viewport" content="width=device-width, initial-scale=1" />
	<meta property="og:title" content="An Advent Calendar of Good News" />
	<meta
		property="og:description"
		content="Ending the year on a positive note with a selection of data visualizations about what actually improved in 2026."
	/>
	<meta property="og:type" content="website" />
	<meta property="og:url" content={`${SITE}${page.url.pathname}`} />
	<meta property="og:image" content={`${SITE}/advent-2026.jpg`} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta
		property="og:image:alt"
		content="A hillside village of 24 colourful numbered houses at night, windows glowing, snow falling, with snowy pine trees and a snowman"
	/>
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<!-- the wrapper anchors the footer to the bottom of the page, not of the first screen -->
<div class="relative">
	<main class="p-6">
		{@render children()}
	</main>

	<!-- bottom-right corner, over the village's ground; on phones the date slider is fixed
	     at the bottom of the screen, so the link sits in the flow below the village instead -->
	<footer
		class="ai-corner relative z-10 px-6 pt-6 pb-6 text-center font-secondary text-sm text-[#f3efe6] min-[641px]:absolute min-[641px]:right-3 min-[641px]:bottom-3 min-[641px]:p-0"
	>
		<span
			class="inline-block rounded-full border border-[#f3efe6]/15 bg-[#0f1f38]/70 px-2.5 py-1 backdrop-blur-sm"
		>
			<AiDisclaimer />
		</span>
	</footer>
</div>
