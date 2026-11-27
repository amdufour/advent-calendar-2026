<script>
	import Village from '#lib/village/Village.svelte';

	const { data } = $props();

	const text = $derived(data?.data);
	const isHome = $derived(data?.page === 'home');
</script>

{#if isHome}
	<section class="mx-auto -mb-6 max-w-6xl">
		<Village lang={data?.lang} />
	</section>
{:else}
	<article class="mx-auto max-w-3xl space-y-4">
		{#if text}
			<h1 class="text-3xl font-semibold">{text?.title}</h1>
			<p class="text-slate-500">{text?.subtitle}</p>
		{/if}
	</article>
{/if}
