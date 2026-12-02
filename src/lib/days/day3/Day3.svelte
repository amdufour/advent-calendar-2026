<script>
	// Dec 3 · Trachoma eliminated in more countries: a Sankey of each country's status in
	// WHO's tables, 2017 → 2026, ahead of WHO's 2030 goal.
	// Wide screens: time runs left to right and the chart fills the page. Narrow: top to bottom.
	import { onMount } from 'svelte';
	import { asset } from '$app/paths';
	import Sankey from './Sankey.svelte';
	import { STATUSES, parseCountries, sankeyData } from './data.js';

	/** @type {ReturnType<typeof sankeyData> | null} */
	let data = $state(null);
	let failed = $state(false);

	onMount(async () => {
		try {
			const res = await fetch(asset('data/3/trachoma-status-history.csv'));
			if (!res.ok) throw new Error(res.statusText);
			data = sankeyData(parseCountries(await res.text()));
		} catch (e) {
			console.error(e);
			failed = true;
		}
	});

	let width = $state(0);
	let holderH = $state(0);
	const vertical = $derived(width < 900);
	// top to bottom, each column gets a row of the page; left to right, the chart fills it
	const height = $derived(vertical ? 980 : Math.max(380, holderH));
</script>

<div bind:clientWidth={width} class="flex w-full flex-1 flex-col gap-3">
	{#if failed}
		<p class="text-(--ink-soft)">The data couldn’t be loaded. Try refreshing the page.</p>
	{:else}
		<div
			class="relative"
			class:flex-1={!vertical}
			style:min-height={vertical ? null : '380px'}
			bind:clientHeight={holderH}
		>
			{#if data && width}
				<div class:absolute={!vertical} class:inset-0={!vertical}>
					<Sankey {data} {width} {height} {vertical} />
				</div>
			{/if}
		</div>
		<ul
			class="mb-4 ml-0.5 flex list-none flex-wrap gap-x-5 gap-y-1 p-0 text-sm"
			class:mt-6={vertical}
		>
			{#each STATUSES as s (s.key)}
				<li class="flex items-center gap-2">
					<span class="inline-block h-3 w-3 rounded-sm" style:background={s.color}></span>
					<span class="text-(--ink-soft)">{s.label}</span>
				</li>
			{/each}
		</ul>
	{/if}
</div>
