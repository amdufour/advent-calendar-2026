<script>
	// Dec 2 · Child marriage falling: a slope chart of women married by 18 by country, and a
	// world map of the same measure for one year. Both share `year`: moving across the slope
	// chart sets it (like Dec 1's line chart), and so does the map's slider.
	// Wide screens: chart and map side by side, filling the page. Narrow: map below.
	import { onMount } from 'svelte';
	import { asset } from '$app/paths';
	import SlopeChart from './SlopeChart.svelte';
	import WorldMap from './WorldMap.svelte';
	import { parseSlopes, parseWorld, parseSurveys } from './data.js';

	/** @type {ReturnType<typeof parseSlopes>} */
	let slopes = $state([]);
	/** @type {ReturnType<typeof parseWorld>} */
	let world = $state(null);
	/** @type {ReturnType<typeof parseSurveys>} */
	let surveys = $state(new Map());
	/** @type {any} */
	let topo = $state(null);
	let failed = $state(false);

	onMount(async () => {
		try {
			const [countries, worldRes, mapRes] = await Promise.all([
				fetch(asset('data/2/women-married-by-age-18.csv')),
				fetch(asset('data/2/world-married-by-age-18.csv')),
				fetch(asset('data/maps/countries-110m.json'))
			]);
			if (!countries.ok) throw new Error(countries.statusText);
			const text = await countries.text();
			slopes = parseSlopes(text);
			surveys = parseSurveys(text);
			// the world slope and the map are extras: the slope chart works without them
			if (worldRes.ok) world = parseWorld(await worldRes.text());
			if (mapRes.ok) topo = await mapRes.json();
		} catch (e) {
			console.error(e);
			failed = true;
		}
	});

	// years the slider covers: every survey year in the data
	const allYears = $derived(
		[...surveys.values()].flatMap((c) => c.surveys.map(([y]) => y)).sort((a, b) => a - b)
	);
	const first = $derived(allYears[0] ?? 1985);
	const last = $derived(allYears.at(-1) ?? 2025);
	let year = $state(2025);
	// the country hovered on either chart: its slope and its shape light up on both
	let hoverCountry = $state(/** @type {string | null} */ (null));

	let width = $state(0);
	let holderH = $state(0);
	const wide = $derived(width >= 1000);
	const mapW = $derived(wide ? Math.round(Math.min(560, width * 0.4)) : width);
	const chartW = $derived(wide ? width - mapW - 32 : width);
	// on narrow screens the chart gets a fixed share of the screen, the map goes below
	let innerHeight = $state(800);
	const chartH = $derived(wide ? holderH : Math.max(380, Math.min(560, innerHeight * 0.65)));
</script>

<svelte:window bind:innerHeight />

{#snippet mapPanel()}
	<div class="flex flex-col gap-2">
		<p class="m-0 text-md">
			Where girls marry before 18, latest survey up to
			<strong class="font-secondary text-xl">{year}</strong>
		</p>
		<WorldMap {topo} {surveys} {year} width={mapW} bind:highlight={hoverCountry} />
		<label class="mt-1 flex w-full items-center gap-3 text-sm">
			<span class="font-secondary">{first}</span>
			<input
				type="range"
				min={first}
				max={last}
				step="1"
				bind:value={year}
				class="min-w-0 grow accent-pistachio"
				aria-label="Year shown on the map"
			/>
			<span class="font-secondary">{last}</span>
		</label>
	</div>
{/snippet}

<div bind:clientWidth={width} class="flex w-full flex-1 flex-col">
	{#if failed}
		<p class="text-(--ink-soft)">The data couldn’t be loaded. Try refreshing the page.</p>
	{:else}
		<div class="flex flex-1 gap-8" class:flex-col={!wide}>
			<div
				class="relative"
				class:flex-1={wide}
				style:min-height={wide ? '360px' : `${chartH}px`}
				style:width={`${chartW}px`}
				bind:clientHeight={holderH}
			>
				{#if slopes.length && chartW && chartH}
					<div class="absolute inset-0">
						<SlopeChart
							{slopes}
							{world}
							width={chartW}
							height={chartH}
							bind:year
							bind:hover={hoverCountry}
						/>
					</div>
				{/if}
			</div>
			{#if topo && surveys.size && mapW}
				<div style:width={`${mapW}px`} class:self-center={wide}>{@render mapPanel()}</div>
			{/if}
		</div>
	{/if}
</div>
