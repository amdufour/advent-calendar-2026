<script>
	// Dec 1 · Renewables overtake coal.
	// A full-screen line chart; a round Voronoi of the year's mix with a slider.
	// Hovering the chart and moving the slider share the same `year`.
	import { onMount } from 'svelte';
	import { asset } from '$app/paths';
	import LineChart from './LineChart.svelte';
	import VoronoiCircle from './VoronoiCircle.svelte';
	import { parseShares, SERIES, RENEWABLES, MARGIN, endLabelRoom, fmt } from './series.js';
	import { voronoiByYear } from './voronoi.js';

	/** @type {Record<string, number>[]} */
	let rows = $state([]);
	/** @type {Map<number, any[]>} */
	let cells = $state(new Map());
	let year = $state(2025);
	let failed = $state(false);

	onMount(async () => {
		try {
			const res = await fetch(asset('data/1_generation_share_grouped.csv'));
			if (!res.ok) throw new Error(res.statusText);
			rows = parseShares(await res.text());
			// size the chart's right margin to the end labels, in the loaded fonts
			await document.fonts.ready;
			right = endLabelRoom(rows);
			year = rows.at(-1).year;
			cells = voronoiByYear(rows, SERIES, RENEWABLES);
		} catch (e) {
			console.error(e);
			failed = true;
		}
	});

	let width = $state(0);
	let right = $state(MARGIN.right);
	let innerHeight = $state(800);
	// height of the space the page gives the chart (wide screens fill it, so the whole
	// page, source included, fits in one screen)
	let holderH = $state(0);
	// opening the data table makes the page longer: keep the chart at the height it had
	let tableOpen = $state(false);
	let keptH = $state(0);

	// Three layouts:
	// - overlay (wide and tall): the chart fills the rest of the screen and the Voronoi panel
	//   sits in its empty top-right, above the lines (which all stay under 42%)
	// - side (wide but short): the panel sits beside the chart, so the lines aren't squashed
	// - stack (narrow): the panel goes below the chart
	const wide = $derived(width >= 900);
	const avail = $derived(tableOpen ? keptH : holderH);
	const mode = $derived(!wide ? 'stack' : avail >= 560 ? 'overlay' : 'side');
	const height = $derived(wide ? avail : Math.max(360, Math.min(560, innerHeight * 0.6)));
	const plotH = $derived(height - MARGIN.top - MARGIN.bottom);
	const size = $derived(
		mode === 'overlay'
			? Math.round(Math.max(170, Math.min(340, plotH * 0.42)))
			: mode === 'side'
				? Math.round(Math.max(150, Math.min(280, height - 110)))
				: Math.min(320, Math.max(0, width - 8))
	);
	const chartW = $derived(mode === 'side' ? width - size - 48 : width);
	// Overlay: headroom above the lines for the panel plus the crossing note under it
	const yMax = $derived.by(() => {
		if (mode !== 'overlay') return 45;
		const room = Math.min(0.6, (size + 70) / plotH); // share of the plot the panel needs
		return Math.max(75, Math.ceil(42 / (1 - room) / 5) * 5);
	});

	const first = $derived(rows[0]?.year ?? 2000);
	const last = $derived(rows.at(-1)?.year ?? 2025);
	const row = $derived(rows.find((r) => r.year === year));
</script>

<svelte:window bind:innerHeight />

{#snippet panel()}
	{@const overlay = mode === 'overlay'}
	<div class={overlay ? 'flex items-center gap-6' : 'flex flex-col items-center gap-2'}>
		<div class={overlay ? 'flex w-52 flex-col gap-3' : 'contents'}>
			<p class="m-0 text-md" class:text-center={!overlay}>
				World electricity mix in
				<strong class="block font-secondary text-2xl">{year}</strong>
			</p>
			<label class="flex w-full max-w-80 items-center gap-3 text-sm" class:order-last={!overlay}>
				<span class="font-secondary">{first}</span>
				<input
					type="range"
					min={first}
					max={last}
					step="1"
					bind:value={year}
					class="min-w-0 grow accent-pistachio"
					aria-label="Year"
					aria-valuetext={row
						? `${year}: renewables ${fmt(row.Renewables)}, coal ${fmt(row.Coal)}`
						: `${year}`}
				/>
				<span class="font-secondary">{last}</span>
			</label>
			{#if overlay}
				<p class="m-0 text-sm text-(--ink-soft)">
					Hover over the chart or drag the slider to go back in time.
				</p>
			{/if}
		</div>
		{#if cells.get(year)}
			<VoronoiCircle cells={cells.get(year)} {size} />
		{/if}
	</div>
{/snippet}

<div bind:clientWidth={width} class="flex w-full flex-1 flex-col">
	{#if failed}
		<p class="text-(--ink-soft)">The data couldn’t be loaded. Try refreshing the page.</p>
	{:else}
		<div
			class="relative"
			class:flex-1={wide && !tableOpen}
			style:min-height={wide ? '280px' : `${height}px`}
			style:height={wide && tableOpen ? `${keptH}px` : null}
			bind:clientHeight={holderH}
		>
			{#if rows.length && width && height}
				<div class="absolute inset-0">
					<LineChart {rows} bind:year width={chartW} {height} {yMax} {right} />
					{#if mode === 'side'}
						<div class="absolute top-0 right-0 flex h-full items-center">
							{@render panel()}
						</div>
					{:else if mode === 'overlay'}
						<div class="absolute" style:top={`${MARGIN.top}px`} style:right={`${right + 8}px`}>
							{@render panel()}
						</div>
					{/if}
				</div>
			{/if}
		</div>
		{#if rows.length && mode === 'stack'}
			<div class="mt-8">{@render panel()}</div>
		{/if}

		<details class="mt-6 text-md" class:hidden={!rows.length} bind:open={tableOpen}>
			<summary class="cursor-pointer" onclick={() => (keptH = holderH)}
				>Show the data as a table</summary
			>
			<div class="mt-3 overflow-x-auto">
				<table class="w-full text-right font-secondary text-sm">
					<thead>
						<tr>
							<th class="text-left">Year</th>
							{#each SERIES as key (key)}<th class="px-2">{key}</th>{/each}
							{#each RENEWABLES as key (key)}<th class="px-2 font-normal">{key}</th>{/each}
						</tr>
					</thead>
					<tbody>
						{#each rows as r (r.year)}
							<tr class="border-t border-current/10">
								<td class="text-left">{r.year}</td>
								{#each SERIES as key (key)}<td class="px-2">{fmt(r[key])}</td>{/each}
								{#each RENEWABLES as key (key)}<td class="px-2">{fmt(r[key])}</td>{/each}
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</details>
	{/if}
</div>
