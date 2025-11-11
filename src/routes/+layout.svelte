<script>
  import '../app.css';
  import { page } from '$app/stores';
  import { LANGUAGES, DEFAULT_LANG } from '$lib/config/i18n.js';

  // Get both `data` (from route load) and `children`
  const { data, children } = $props();

  let currentPage = $state(null);

  $effect(() => {
    const unsubscribe = page.subscribe((value) => {
      currentPage = value;
    });
    return unsubscribe;
  });

  const hasMultiLang = LANGUAGES.length > 1;
  const currentPath = $derived(currentPage?.url?.pathname ?? '/');

  const currentLang = $derived(() => {
    const segments = currentPath.split('/').filter(Boolean);

    if (hasMultiLang && LANGUAGES.includes(segments[0])) {
      return segments[0];
    }

    // fall back to whatever the page load returned, or default
    return data?.lang ?? DEFAULT_LANG;
  });

  // Keep <html lang="..."> in sync (client-side)
  $effect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = currentLang;
    }
  });

  function makeLangHref(targetLang) {
    if (!hasMultiLang) return '/';

    const segments = currentPath.split('/').filter(Boolean);

    // "/" -> "/<lang>"
    if (segments.length === 0) return `/${targetLang}`;

    // "/en" or "/en/slug"
    if (LANGUAGES.includes(segments[0])) {
      if (segments.length === 1) return `/${targetLang}`; // "/en" -> "/fr"
      segments[0] = targetLang; // "/en/about" -> "/fr/about"
      return '/' + segments.join('/');
    }

    // No lang prefix (unexpected) -> inject
    if (segments.length === 1) return `/${targetLang}/${segments[0]}`;
    return `/${targetLang}/` + segments.join('/');
  }
</script>

<svelte:head>
  {#each LANGUAGES as lang}
    <link
      rel="alternate"
      hreflang={lang}
      href={`https://voila.studio/${lang}${$page.url.pathname.replace(/^\/[a-z]{2}/, '')}`}
    />
  {/each}
  <title>{data?.meta?.title ?? 'Voila App Skeleton'}</title>
  <meta name="description" content={data?.meta?.description ?? 'Default description'} />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta property="og:title" content={data?.meta?.title ?? ''} />
  <meta property="og:description" content={data?.meta?.description ?? ''} />
  <meta property="og:type" content="website" />
  <meta property="og:url" content={`https://voila.studio${$page.url.pathname}`} />
</svelte:head>

<header class="p-4 border-b flex items-center justify-between gap-4">
  <a href="/" class="font-semibold tracking-tight">
    Voilà App
  </a>

  {#if hasMultiLang}
    <nav class="flex gap-2 text-sm">
      {#each LANGUAGES as lang}
        <a
          href={makeLangHref(lang)}
          class="px-2 py-1 rounded-md border transition"
          class:bg-black={lang === currentLang}
          class:text-white={lang === currentLang}
        >
          {lang.toUpperCase()}
        </a>
      {/each}
    </nav>
  {/if}
</header>

<main class="p-6">
  {@render children()}
</main>
