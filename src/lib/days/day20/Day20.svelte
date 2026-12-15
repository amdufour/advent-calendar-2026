<script>
	// Dec 20 · The ten biggest fossil-power countries of 2000, then and now. Small multiples, one per
	// country: a round Voronoi for 2000 and one for 2025 (Circle.svelte), each split into fossil,
	// nuclear and renewables by their shares of the country's generation. Every circle is on the same
	// scale, its area the country's electricity demand that year, so China's grows past all others.
	import { onMount } from 'svelte';
	import { asset } from '$app/paths';
	import Circle from './Circle.svelte';
	import { twoLevel } from './voronoi.js';
	import {
		FILE,
		GEN_FILE,
		YEARS,
		GROUPS,
		SOURCES,
		HATCH,
		parse,
		parseGen,
		mixOf,
		fmt
	} from './data.js';

	/** @typedef {import('./data.js').Country} Country */
	/** @typedef {import('./voronoi.js').Layout} Layout */

	/** @type {Country[]} */
	let countries = $state.raw([]);
	/** @type {Map<string, Record<number, Layout>>} */
	let layouts = $state.raw(new Map());
	let failed = $state(false);
	onMount(async () => {
		try {
			const [main, gen] = await Promise.all(
				[FILE, GEN_FILE].map(async (f) => {
					const res = await fetch(asset(encodeURI(f)));
					if (!res.ok) throw new Error(res.statusText);
					return res.text();
				})
			);
			countries = parse(main).countries;
			const twh = parseGen(gen);
			// a circle's groups and their sources, by their generation (the circle itself is sized by
			// demand); each country: 2000 first, then 2025 from 2000's sites, so the parts keep places
			const groupsOf = (/** @type {Country} */ c, /** @type {number} */ year) => {
				const by = twh.get(c.name)?.[year] ?? {};
				return GROUPS.map((g) => {
					const parts = SOURCES.filter((src) => src.group === g.key).map((src) => ({
						key: src.key,
						value: by[src.key] ?? 0
					}));
					return { key: g.key, value: parts.reduce((s, p) => s + p.value, 0), parts };
				});
			};
			layouts = new Map(
				countries.map((c) => {
					const a = twoLevel(groupsOf(c, 2000), null);
					const b = twoLevel(groupsOf(c, 2025), a.memory);
					return [c.name, { 2000: a, 2025: b }];
				})
			);
		} catch (e) {
			console.error(e);
			failed = true;
		}
	});

	// ---- the numbers ----
	const total = (/** @type {number} */ year) =>
		countries.reduce((s, c) => s + mixOf(c, year).demand, 0);
	const lowerShare = $derived(countries.filter((c) => c.y2025.fossil < c.y2000.fossil));
	const higherShare = $derived(countries.filter((c) => c.y2025.fossil >= c.y2000.fossil));
	const lessFossil = $derived(countries.filter((c) => c.y2025.fossilTwh < c.y2000.fossilTwh));
	const country = (/** @type {string} */ name) => countries.find((c) => c.name === name);
	const list = (/** @type {string[]} */ names) =>
		names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;

	// ---- layout: a grid of countries; every circle on one scale ----
	let pageW = $state(0);
	const GAP = 20; // between the cards
	const CARD_PAD = 14; // inside a card
	const PAIR_GAP = 12; // between a country's two circles
	// a 12-column grid: the two biggest users (the US and China) get large cards on the top row, the
	// others smaller ones under them. Desktop: 2 large, then 4 a row; tablets: 2, then 3; small
	// screens: 1, then 2; phones: one card a row, so the circles have room beside their TWh labels
	const BIG = ['United States', 'China'];
	const spans = $derived(
		pageW >= 1000
			? { big: 6, small: 3 }
			: pageW >= 720
				? { big: 6, small: 4 }
				: pageW >= 520
					? { big: 12, small: 6 }
					: { big: 12, small: 12 }
	);
	const spanOf = (/** @type {Country} */ c) => (BIG.includes(c.name) ? spans.big : spans.small);
	/** a card's width when it spans n of the 12 columns */
	const cardW = (/** @type {number} */ n) => ((pageW - 11 * GAP) / 12) * n + (n - 1) * GAP;
	const most = $derived(Math.max(1, ...countries.flatMap((c) => [c.y2000.demand, c.y2025.demand])));
	/** a circle's column is at least as wide as the TWh under it (12px mono, "10,486 TWh") */
	const LABEL_W = 76;
	const MAX_D = 340; // the biggest circle at most, so the top row doesn't grow too tall
	/** the biggest circle's diameter: as big as it can be with every country's pair (each column
	 * the wider of its circle and its label) fitting inside its card */
	const D = $derived.by(() => {
		const fits = (/** @type {number} */ d) =>
			countries.every(
				(c) =>
					Math.max(LABEL_W, d * Math.sqrt(c.y2000.demand / most)) +
						Math.max(LABEL_W, d * Math.sqrt(c.y2025.demand / most)) <=
					cardW(spanOf(c)) - 2 * CARD_PAD - PAIR_GAP
			);
		let [lo, hi] = [0, MAX_D];
		for (let i = 0; i < 30; i++) {
			const mid = (lo + hi) / 2;
			if (fits(mid)) lo = mid;
			else hi = mid;
		}
		return Math.floor(lo);
	});
	const sizeOf = (/** @type {number} */ demand) => Math.max(6, D * Math.sqrt(demand / most));
	const pct = (/** @type {number} */ v) => `${fmt(v)}%`;
	/** the circles in the size key, TWh, biggest first */
	const SIZE_KEY = [1000, 500, 100];
	const keyBig = $derived(sizeOf(SIZE_KEY[0]));
</script>

<!-- nuclear's hatch -->
<svg width="0" height="0" class="absolute" aria-hidden="true">
	<defs>
		<pattern
			id={HATCH}
			width="5"
			height="5"
			patternUnits="userSpaceOnUse"
			patternTransform="rotate(45)"
		>
			<rect width="5" height="5" fill="rgb(243 239 230 / 0.08)" />
			<line x1="0" y1="0" x2="0" y2="5" stroke="rgb(243 239 230 / 0.55)" stroke-width="1.4" />
		</pattern>
	</defs>
</svg>

<div bind:clientWidth={pageW} class="flex w-full flex-col gap-6 pb-8">
	{#if failed}
		<p class="text-(--ink-soft)">The data couldn’t be loaded. Try refreshing the page.</p>
	{:else if countries.length && layouts.size && pageW}
		<section class="flex flex-col gap-3">
			<h3 class="chart-title">
				Where electricity came from in the ten countries that made the most from fossil fuels in
				2000
			</h3>
			<div class="key">
				{#each GROUPS as g (g.key)}
					<span class="flex flex-wrap items-center gap-x-3 gap-y-1">
						<strong class="font-semibold text-(--ink)">{g.name}</strong>
						{#if g.key === 'nuclear'}
							<span class="swatch hatch"></span>
						{:else}
							{#each SOURCES.filter((src) => src.group === g.key) as src (src.key)}
								<span class="flex items-center gap-1.5"
									><span class="swatch" style:background={src.color}></span>{src.key}</span
								>
							{/each}
						{/if}
					</span>
				{/each}
			</div>
			<!-- the circles' scale: nested circles on the same scale, bottoms together, each labelled at
			     its top -->
			<div class="flex flex-wrap items-end gap-x-6 gap-y-2">
				<svg
					width={keyBig + 92}
					height={keyBig + 4}
					class="block overflow-visible"
					role="img"
					aria-label="Circle sizes: {SIZE_KEY.map((v) => `${fmt(v)} TWh`).join(', ')}"
				>
					{#each SIZE_KEY as v (v)}
						{@const d = sizeOf(v)}
						<circle cx={keyBig / 2 + 2} cy={keyBig + 2 - d / 2} r={d / 2} class="size-c" />
						<line
							x1={keyBig / 2 + 2}
							x2={keyBig + 14}
							y1={keyBig + 2 - d}
							y2={keyBig + 2 - d}
							class="size-l"
						/>
						<text x={keyBig + 18} y={keyBig + 2 - d} dy="0.32em" class="size-t"
							>{fmt(v)}{v === SIZE_KEY[0] ? ' TWh' : ''}</text
						>
					{/each}
				</svg>
				<p class="m-0 max-w-[40ch] text-sm text-(--ink-soft)">
					Each circle’s area is the country’s electricity demand that year.
				</p>
			</div>
			<div class="grid" style:--col-gap="{GAP}px" style:--card-pad="{CARD_PAD}px">
				{#each countries as c (c.name)}
					{@const l = layouts.get(c.name)}
					<div class="cell" style:grid-column="span {spanOf(c)}">
						<div>
							<div class="name">{c.name}</div>
							<div class="sub">
								Fossil {pct(c.y2000.fossil)} →
								<span class="text-(--ink)">{pct(c.y2025.fossil)}</span>
							</div>
						</div>
						<div class="pair" style:gap="{PAIR_GAP}px">
							{#each YEARS as year (year)}
								{@const m = mixOf(c, year)}
								<div class="flex flex-col items-center gap-1" style:min-width="{LABEL_W}px">
									{#if l}
										<Circle layout={l[year]} mix={m} name={c.name} {year} size={sizeOf(m.demand)} />
									{/if}
									<span class="year" class:now={year === 2025}>{year}</span>
									<span class="twh">{fmt(m.demand)} TWh</span>
								</div>
							{/each}
						</div>
					</div>
				{/each}
			</div>
		</section>

		<p class="m-0 max-w-[70ch] text-md text-(--ink-soft)">
			These ten countries use {fmt(total(2025) / total(2000), 1)} times as much electricity as in 2000,
			mostly because of China and India. Yet
			<span class="text-(--ink)"
				>{lowerShare.length} of the 10 make a smaller share of it from fossil fuels</span
			>; the exception, {list(higherShare.map((c) => c.name))}, closed most of its nuclear plants
			after Fukushima. {list(lessFossil.map((c) => c.name))} burn less fossil fuel for power than in 2000,
			in absolute terms. The United Kingdom’s fossil share fell from {fmt(
				country('United Kingdom')?.y2000.fossil ?? 0
			)}% to {fmt(country('United Kingdom')?.y2025.fossil ?? 0)}%; Germany’s renewables went from {fmt(
				country('Germany')?.y2000.renewables ?? 0
			)}% to {fmt(country('Germany')?.y2025.renewables ?? 0)}%.
		</p>

		<details class="text-md">
			<summary class="cursor-pointer">Show the data as a table</summary>
			<div class="mt-3 overflow-x-auto">
				<table class="w-full font-secondary text-sm">
					<caption class="mb-2 text-left font-body text-(--ink-soft)">
						Electricity demand, TWh, and shares of generation, % (Ember)
					</caption>
					<thead>
						<tr>
							<th class="text-left">Country</th>
							{#each YEARS as y (y)}
								<th class="pl-3 text-right">Demand {y}</th>
							{/each}
							{#each GROUPS as g (g.key)}
								{#each YEARS as y (y)}
									<th class="pl-3 text-right">{g.name} {y}</th>
								{/each}
							{/each}
						</tr>
					</thead>
					<tbody>
						{#each countries as c (c.name)}
							<tr class="border-t border-current/10">
								<td class="text-left">{c.name}</td>
								{#each YEARS as y (y)}
									<td class="pl-3 text-right">{fmt(mixOf(c, y).demand)}</td>
								{/each}
								{#each GROUPS as g (g.key)}
									{#each YEARS as y (y)}
										<td class="pl-3 text-right"
											>{fmt(
												mixOf(c, y)[/** @type {'fossil' | 'nuclear' | 'renewables'} */ (g.key)],
												1
											)}</td
										>
									{/each}
								{/each}
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</details>
	{/if}
</div>

<style>
	.chart-title {
		margin: 0;
		font-size: 15px;
		font-weight: 600;
		color: var(--ink);
	}
	.key {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px 14px;
		font-size: 13px;
		color: var(--ink-soft);
	}
	.swatch {
		display: inline-block;
		width: 12px;
		height: 12px;
		border-radius: 2px;
	}
	.swatch.hatch {
		background: repeating-linear-gradient(
			45deg,
			rgb(243 239 230 / 0.55) 0 1.4px,
			rgb(243 239 230 / 0.08) 1.4px 3.5px
		);
	}
	.size-c {
		fill: none;
		stroke: rgb(243 239 230 / 0.55);
	}
	.size-l {
		stroke: rgb(243 239 230 / 0.35);
		stroke-dasharray: 2 2;
	}
	.size-t {
		fill: var(--ink-soft);
		font-family: var(--font-secondary);
		font-size: 12px;
	}
	.grid {
		display: grid;
		grid-template-columns: repeat(12, minmax(0, 1fr));
		gap: var(--col-gap);
	}
	/* a card per country: the name, then its circles right under it */
	.cell {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: 12px;
		padding: var(--card-pad);
		border-radius: 10px;
		background: rgb(243 239 230 / 0.04);
		border: 1px solid rgb(243 239 230 / 0.1);
		transition:
			background 0.15s,
			border-color 0.15s;
	}
	.cell:hover {
		background: rgb(243 239 230 / 0.07);
		border-color: rgb(243 239 230 / 0.22);
	}
	.name {
		font-size: 14px;
		font-weight: 600;
		color: var(--ink);
	}
	.sub {
		font-family: var(--font-secondary);
		font-size: 12px;
		color: var(--ink-soft);
	}
	.pair {
		display: flex;
		align-items: flex-end;
	}
	.year {
		font-family: var(--font-secondary);
		font-size: 12px;
		color: var(--ink-soft);
	}
	.twh {
		margin-top: -4px;
		font-family: var(--font-secondary);
		font-size: 12px;
		color: var(--ink-soft);
		white-space: nowrap;
	}
	.year.now {
		color: var(--ink);
		font-weight: 600;
	}
</style>
