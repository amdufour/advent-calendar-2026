<script>
	// Dec 23 · Hunger falls in Southern Asia: 84 million fewer undernourished people in four years.
	// Two charts side by side on desktop, sized to fit the screen below the headline: the line for
	// Southern Asia since 2019, and each subregion's change since 2021.
	import { onMount, tick } from 'svelte';
	import { asset } from '$app/paths';
	import SouthAsia from './SouthAsia.svelte';
	import { FILES, SUBREGIONS, parseHungry, parseShare, fmt, signed } from './data.js';

	/** @typedef {import('./data.js').Region} Region */

	/** @type {Map<string, Region>} */
	let hungry = $state.raw(new Map());
	/** @type {Map<string, Region>} */
	let share = $state.raw(new Map());
	let failed = $state(false);

	onMount(async () => {
		try {
			const get = async (/** @type {string} */ f) => {
				const res = await fetch(asset(encodeURI(f)));
				if (!res.ok) throw new Error(`${f}: ${res.statusText}`);
				return res.text();
			};
			const [h, s] = await Promise.all([get(FILES.hungry), get(FILES.share)]);
			hungry = parseHungry(h);
			share = parseShare(s);
		} catch (e) {
			console.error(e);
			failed = true;
		}
	});

	const YEARS = [2019, 2020, 2021, 2022, 2023, 2024, 2025];
	const v = (
		/** @type {Map<string, Region>} */ m,
		/** @type {string} */ k,
		/** @type {number} */ y
	) => m.get(k)?.values.get(y) ?? 0;

	// ---- fit the charts to the screen ----
	let pageW = $state(0);
	let innerHeight = $state(0);
	/** @type {HTMLDivElement | undefined} */
	let charts = $state();
	let top = $state(0);
	const measure = async () => {
		await tick();
		if (charts) top = charts.getBoundingClientRect().top + scrollY;
	};
	$effect(() => {
		// again whenever the layout above the charts may have moved
		void pageW;
		void innerHeight;
		void hungry;
		measure();
	});
	/** room for the legend and the chart titles above the plots, and a margin below */
	const ABOVE = 72;
	const BELOW = 28;
	const height = $derived(Math.max(300, Math.min(560, innerHeight - top - ABOVE - BELOW)));
</script>

<svelte:window bind:innerHeight onresize={measure} />

<div bind:clientWidth={pageW} class="relative flex w-full flex-col gap-8 pb-8">
	{#if failed}
		<p class="text-(--ink-soft)">The data couldn’t be loaded. Try refreshing the page.</p>
	{:else if hungry.size && pageW}
		<div bind:this={charts}>
			<SouthAsia {hungry} {share} width={pageW} {height} />
		</div>

		<div class="max-w-[70ch] font-secondary text-xs text-(--ink-soft)">
			<p class="m-0">
				Notes. Undernourishment from SOFI 2026 (FAO, IFAD, UNICEF, WFP and WHO): people who don’t
				get enough food energy for a healthy, active life. Southern Asia groups Afghanistan,
				Bangladesh, Bhutan, India, Iran, the Maldives, Nepal, Pakistan and Sri Lanka. The 2025
				figures are nowcasts. Eastern Asia and Northern America and Europe are below 2.5% and not
				reported, so the subregions don’t add up exactly to the world.
			</p>
		</div>

		<details class="text-md">
			<summary class="cursor-pointer">Show the data as a table</summary>
			<div class="mt-3 overflow-x-auto">
				<table class="w-full font-secondary text-sm">
					<caption class="mb-2 text-left font-body text-(--ink-soft)">
						Undernourished people, millions (SOFI 2026; 2025 is a nowcast)
					</caption>
					<thead>
						<tr>
							<th class="text-left">Region</th>
							{#each YEARS as y (y)}
								<th class="pl-2 text-right">{y}</th>
							{/each}
							<th class="pl-2 text-right">2021–25</th>
						</tr>
					</thead>
					<tbody>
						{#each [{ key: 'WORLD', name: 'World' }, ...SUBREGIONS] as r (r.key)}
							<tr class="border-t border-current/10">
								<td class="text-left font-body">{r.name}</td>
								{#each YEARS as y (y)}
									<td class="pl-2 text-right">{fmt(v(hungry, r.key, y), 1)}</td>
								{/each}
								<td class="pl-2 text-right"
									>{signed(v(hungry, r.key, 2025) - v(hungry, r.key, 2021))}</td
								>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</details>
	{/if}
</div>
