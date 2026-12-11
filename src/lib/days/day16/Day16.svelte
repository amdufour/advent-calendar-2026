<script>
	// Dec 16 · China's CO2 emissions plateau. Two charts:
	// 1. The CO2 emitted in the past 12 months, month by month since 2016: a climb, a Covid wobble,
	//    a peak in early 2024, then a plateau that edges down. The line turns teal at the peak; a
	//    dashed line holds the peak's level across, so the dip under it shows.
	// 2. Why: each year's growth in electricity demand, and what met it: solar, wind, the other
	//    clean sources and fossil power (Growth.svelte). In 2025 clean power grew by more than
	//    demand did, and fossil power fell.
	import { onMount } from 'svelte';
	import Growth from './Growth.svelte';
	import { asset } from '$app/paths';
	import { scaleLinear } from 'd3-scale';
	import { line } from 'd3-shape';
	import { FILES, COVID, MONTH_NAMES, SOURCES, parseCO2, parsePower, fmt } from './data.js';

	/** @typedef {import('./data.js').Month} Month */
	/** @typedef {import('./data.js').Year} Year */

	/** @type {Month[]} */
	let months = $state.raw([]);
	/** @type {Year[]} */
	let years = $state.raw([]);
	let failed = $state(false);
	onMount(async () => {
		try {
			const [co2, power] = await Promise.all(
				[FILES.co2, FILES.power].map(async (f) => {
					const res = await fetch(asset(encodeURI(f)));
					if (!res.ok) throw new Error(res.statusText);
					return res.text();
				})
			);
			months = parseCO2(co2);
			years = parsePower(power);
		} catch (e) {
			console.error(e);
			failed = true;
		}
	});

	// desktop: the two charts side by side, so both are in view at once
	let pageW = $state(0);
	const side = $derived(pageW >= 1000);
	const GUTTER = 40;
	/** each chart's width: half the page beside the other, the whole page under it */
	const width = $derived(side ? Math.floor((pageW - GUTTER) / 2) : pageW);
	const wide = $derived(width >= 560);
	const monthName = (/** @type {Month} */ d) => `${MONTH_NAMES[d.month]} ${d.year}`;
	const shortMonth = (/** @type {Month} */ d) => `${MONTH_NAMES[d.month].slice(0, 3)} ${d.year}`;

	// ---- 1. the CO2 line ----
	const peak = $derived(months.length ? months.reduce((a, b) => (b.mt > a.mt ? b : a)) : null);
	const latest = $derived(months.at(-1) ?? null);
	const L = $derived(
		wide
			? { top: 46, right: 24, bottom: 30, left: 52 }
			: { top: 46, right: 12, bottom: 30, left: 46 }
	);
	const lineH = $derived(side ? 300 : wide ? 340 : 280);
	const x = $derived(
		scaleLinear()
			.domain([months[0]?.year ?? 2016, (latest?.date ?? 2026.7) + 1 / 24])
			.range([L.left, width - L.right])
	);
	// not from zero: the data fills the top third of the axis, the space below it twice as tall
	const yTop = $derived(Math.ceil(Math.max(...months.map((d) => d.mt), 12000) / 1000) * 1000);
	const yBottom = $derived.by(() => {
		const low = Math.min(...months.map((d) => d.mt));
		return Math.max(0, Math.round((yTop - 3 * (yTop - low)) / 1000) * 1000);
	});
	const y = $derived(
		scaleLinear()
			.domain([yBottom, yTop])
			.range([lineH - L.bottom, L.top])
	);
	const yearTicks = $derived(wide ? [2016, 2018, 2020, 2022, 2024, 2026] : [2016, 2020, 2024]);
	const draw = $derived(
		line()
			.x((d) => x(/** @type {any} */ (d).date))
			.y((d) => y(/** @type {any} */ (d).mt))
	);
	// before the peak, and from it on (the plateau)
	const upPath = $derived(
		peak ? draw(/** @type {any} */ (months.filter((d) => d.date <= peak.date))) : ''
	);
	const flatPath = $derived(
		peak ? draw(/** @type {any} */ (months.filter((d) => d.date >= peak.date))) : ''
	);

	/** @type {Month | null} */
	let onMonth = $state.raw(null);
	const pickMonth = (/** @type {PointerEvent} */ e) => {
		const box = /** @type {Element} */ (e.currentTarget).getBoundingClientRect();
		const at = x.invert(e.clientX - box.left);
		onMonth = months.reduce((a, b) => (Math.abs(b.date - at) < Math.abs(a.date - at) ? b : a));
	};

	// ---- 2. the electricity ----
	const first = $derived(years[0] ?? null);
	const last = $derived(years.at(-1) ?? null);
	/** the clean sources' share of generation, % */
	const share = (/** @type {Year} */ d) => (100 * d.clean) / d.generation;

	/** the tooltip's width, measured, to keep it inside the chart */
	let tipW = $state(240);
	/** a tooltip's left edge: right of x, or left of it past the middle, never off the chart */
	const tipStyle = (/** @type {number} */ px) =>
		`left: ${Math.max(0, Math.min(width - tipW, px > width / 2 ? px - tipW - 14 : px + 14))}px`;
</script>

<div bind:clientWidth={pageW} class="flex w-full flex-col gap-6 pb-8">
	{#if failed}
		<p class="text-(--ink-soft)">The data couldn’t be loaded. Try refreshing the page.</p>
	{:else if months.length && years.length && peak && latest && first && last && width}
		<div class="pair" class:side style:--gutter="{GUTTER}px">
			<!-- 1. the plateau -->
			<div class="col">
				<section class="flex flex-col gap-3">
					<h3 class="chart-title">
						China’s CO<sub>2</sub> emissions are stable or edging down since early 2024
					</h3>
					<div class="key">
						<span class="flex items-center gap-1.5"
							><span class="stroke"></span>Before the peak</span
						>
						<span class="flex items-center gap-1.5"
							><span class="stroke teal"></span>Since the peak</span
						>
						<span class="flex items-center gap-1.5"
							><span class="stroke dashed"></span>The peak’s level</span
						>
					</div>
					<div class="relative" style:height="{lineH}px">
						<svg
							{width}
							height={lineH}
							class="block overflow-visible"
							role="img"
							aria-labelledby="d16-line"
							onpointermove={pickMonth}
							onpointerleave={() => (onMonth = null)}
						>
							<desc id="d16-line">
								China’s CO2 emissions over the previous 12 months, from {fmt(months[0].mt)} million tonnes
								in
								{monthName(months[0])} to a peak of {fmt(peak.mt)} in {monthName(peak)}, then a
								plateau:
								{fmt(latest.mt)} in {monthName(latest)}, {fmt(-latest.vsPeak, 1)}% below the peak.
							</desc>

							<!-- the y axis's label, above its ticks -->
							<text x="0" y="12" class="axis-text">Mt CO₂, 12-month total</text>

							<!-- Covid -->
							<rect
								x={x(COVID[0])}
								y={L.top - 22}
								width={x(COVID[1]) - x(COVID[0])}
								height={lineH - L.bottom - L.top + 22}
								class="covid"
							/>
							<text x={x(COVID[0]) + 6} y={wide ? L.top - 8 : lineH - L.bottom - 8} class="small"
								>Covid</text
							>

							<g class="axis">
								{#each y.ticks(4) as k (k)}
									<line x1={L.left} x2={width - L.right} y1={y(k)} y2={y(k)} class="grid" />
									<text x={L.left - 8} y={y(k)} dy="0.32em" text-anchor="end">{fmt(k)}</text>
								{/each}
								{#each yearTicks as yr (yr)}
									<line
										x1={x(yr)}
										x2={x(yr)}
										y1={lineH - L.bottom}
										y2={lineH - L.bottom + 4}
										class="base"
									/>
									<text x={x(yr)} y={lineH - L.bottom + 18} text-anchor="middle">{yr}</text>
								{/each}
								<line
									x1={L.left}
									x2={width - L.right}
									y1={lineH - L.bottom}
									y2={lineH - L.bottom}
									class="base"
								/>
							</g>

							<!-- the peak's level, held across -->
							<line
								x1={x(peak.date)}
								x2={width - L.right}
								y1={y(peak.mt)}
								y2={y(peak.mt)}
								class="held"
							/>

							<path d={upPath} class="co2" />
							<path d={flatPath} class="co2 flat" />

							<!-- the peak -->
							<circle cx={x(peak.date)} cy={y(peak.mt)} r="4.5" class="dot" />
							<text x={x(peak.date) - 8} y={y(peak.mt) - 12} text-anchor="end" class="note">
								<tspan class="strong">Peak</tspan>, early 2024: {fmt(peak.mt)}
							</text>
							<!-- the latest -->
							<circle cx={x(latest.date)} cy={y(latest.mt)} r="4.5" class="dot flat" />
							<text
								x={x(latest.date)}
								y={y(latest.mt) + (wide ? 22 : 64)}
								text-anchor="end"
								class="note"
							>
								<tspan class="strong">{shortMonth(latest)}: {fmt(latest.mt)}</tspan>
								<tspan x={x(latest.date)} dy="1.3em">{fmt(latest.vsPeak, 1)}% from the peak</tspan>
							</text>

							{#if onMonth}
								<line
									x1={x(onMonth.date)}
									x2={x(onMonth.date)}
									y1={L.top}
									y2={lineH - L.bottom}
									class="cross"
								/>
								<circle
									cx={x(onMonth.date)}
									cy={y(onMonth.mt)}
									r="4"
									class="dot"
									class:flat={onMonth.date >= peak.date}
								/>
							{/if}
						</svg>

						{#if onMonth}
							<div
								class="tooltip"
								bind:offsetWidth={tipW}
								style="{tipStyle(x(onMonth.date))}; top: {L.top}px"
							>
								<div class="tip-year">12 months to {monthName(onMonth)}</div>
								<div class="tip-stats">
									<span class="big">{fmt(onMonth.mt)}</span><span class="unit"
										>Mt CO<sub>2</sub></span
									>
								</div>
								{#if onMonth.vsYear !== null}
									<div class="tip-note">
										{onMonth.vsYear > 0 ? '+' : ''}{fmt(onMonth.vsYear, 1)}% on 12 months earlier
									</div>
								{/if}
								<div class="tip-note">
									{onMonth.vsPeak === 0
										? 'At the peak'
										: `${fmt(onMonth.vsPeak, 1)}% from the 2024 peak`}
								</div>
							</div>
						{/if}
					</div>
				</section>

				<p class="m-0 max-w-[70ch] text-md text-(--ink-soft)">
					China’s emissions climbed until early 2024 and have
					<span class="text-(--ink)">held flat or edged down since</span>: the 12 months to {monthName(
						latest
					)}
					were {fmt(-latest.vsPeak, 1)}% under the peak. The last quarter alone, July to September
					2026, was 3.1% lower than a year earlier, the biggest drop since Covid.
				</p>
			</div>

			<!-- 2. what met the new demand -->
			<div class="col">
				<section class="flex flex-col gap-3">
					<h3 class="chart-title">
						China’s electricity demand almost doubled since 2014 and is largely met by clean sources
					</h3>
					<Growth {years} {width} height={side ? 300 : wide ? 340 : 280} />
				</section>

				<p class="m-0 max-w-[70ch] text-md text-(--ink-soft)">
					China used {fmt(last.demand / first.demand, 1).replace('.0', '')} times as much electricity
					in {last.year}
					as in {first.year}, and clean sources covered a growing share of it:
					<span class="text-(--ink)">{fmt(share(first))}% to {fmt(share(last))}%</span>. Solar alone
					made {fmt(last.twh.solar)} TWh, {fmt(last.twh.solar / first.twh.solar)} times as much as in
					{first.year}.
				</p>

				<p class="m-0 max-w-[70ch] text-md text-(--ink-soft)">
					From 2016 to 2024, clean power met between 37% and 83% of each year’s new demand; fossil
					power met the rest. In {last.year}, clean generation grew by {fmt(last.cleanGrowth ?? 0)} TWh,
					more than demand did ({fmt(last.demandGrowth ?? 0)} TWh); wind and solar alone grew by {fmt(
						last.windSolarGrowth ?? 0
					)} TWh. So
					<span class="text-(--ink)">fossil power fell by {fmt(-(last.fossilChange ?? 0))} TWh</span
					>, its first fall since 2015, when demand barely grew.
				</p>
			</div>
		</div>

		<div class="max-w-[70ch] font-secondary text-xs text-(--ink-soft)">
			<p class="m-0">
				Notes. CO<sub>2</sub> from fossil fuels and cement, analysis by CREA for Carbon Brief;
				monthly values read off its chart, so to within about 10 Mt. CREA dates the peak to March
				2024; on the chart, March and April 2024 are within 10 Mt of each other. The CO<sub>2</sub>
				axis starts at {fmt(yBottom)} Mt. Electricity from Ember: shares are of generation, which differs
				slightly from demand. “Clean” is Ember’s: renewables and nuclear. “Bioenergy and other” holds
				the renewables besides sun, wind and water; “Gas and other fossil”, all fossil fuels but coal.
				In the growth chart, “Other clean” is hydro, nuclear and bioenergy; it falls when hydro has a
				dry year (2023). Generation and demand grow by slightly different amounts.
			</p>
		</div>

		<details class="text-md">
			<summary class="cursor-pointer">Show the data as a table</summary>
			<div class="mt-3 overflow-x-auto">
				<table class="w-full font-secondary text-sm">
					<caption class="mb-2 text-left font-body text-(--ink-soft)">
						China’s electricity, TWh (Ember)
					</caption>
					<thead>
						<tr>
							<th class="text-left">Year</th>
							<th class="pl-2 text-right">Demand</th>
							{#each [...SOURCES].reverse() as s (s.key)}
								<th class="pl-2 text-right">{s.name}</th>
							{/each}
							<th class="pl-2 text-right">Clean share</th>
						</tr>
					</thead>
					<tbody>
						{#each years as d (d.year)}
							<tr class="border-t border-current/10">
								<td class="text-left">{d.year}</td>
								<td class="pl-2 text-right">{fmt(d.demand)}</td>
								{#each [...SOURCES].reverse() as s (s.key)}
									<td class="pl-2 text-right">{fmt(d.twh[s.key])}</td>
								{/each}
								<td class="pl-2 text-right">{fmt(share(d), 1)}%</td>
							</tr>
						{/each}
					</tbody>
				</table>
				<table class="mt-6 w-full font-secondary text-sm">
					<caption class="mb-2 text-left font-body text-(--ink-soft)">
						Change on the year before, TWh (Ember)
					</caption>
					<thead>
						<tr>
							<th class="text-left">Year</th>
							<th class="pl-2 text-right">Demand</th>
							<th class="pl-2 text-right">Wind and solar</th>
							<th class="pl-2 text-right">Other clean</th>
							<th class="pl-2 text-right">Fossil</th>
							<th class="pl-2 text-right">Clean ÷ demand</th>
						</tr>
					</thead>
					<tbody>
						{#each years.filter((d) => d.demandGrowth !== null) as d (d.year)}
							<tr class="border-t border-current/10">
								<td class="text-left">{d.year}</td>
								<td class="pl-2 text-right">{fmt(d.demandGrowth ?? 0)}</td>
								<td class="pl-2 text-right">{fmt(d.windSolarGrowth ?? 0)}</td>
								<td class="pl-2 text-right"
									>{fmt((d.cleanGrowth ?? 0) - (d.windSolarGrowth ?? 0))}</td
								>
								<td class="pl-2 text-right">{fmt(d.fossilChange ?? 0)}</td>
								<td class="pl-2 text-right"
									>{fmt((100 * (d.cleanGrowth ?? 0)) / (d.demandGrowth ?? 1))}%</td
								>
							</tr>
						{/each}
					</tbody>
				</table>
				<table class="mt-6 w-full font-secondary text-sm">
					<caption class="mb-2 text-left font-body text-(--ink-soft)">
						China’s CO2 emissions over the previous 12 months, Mt (CREA, Carbon Brief)
					</caption>
					<thead>
						<tr>
							<th class="text-left">12 months to</th>
							<th class="pl-2 text-right">CO2</th>
							<th class="pl-2 text-right">On 12 months earlier</th>
							<th class="pl-2 text-right">From the 2024 peak</th>
						</tr>
					</thead>
					<tbody>
						{#each months.filter((d) => d.month % 3 === 2) as d (d.date)}
							<tr class="border-t border-current/10">
								<td class="text-left">{shortMonth(d)}</td>
								<td class="pl-2 text-right">{fmt(d.mt)}</td>
								<td class="pl-2 text-right">{d.vsYear === null ? '' : `${fmt(d.vsYear, 1)}%`}</td>
								<td class="pl-2 text-right">{fmt(d.vsPeak, 1)}%</td>
							</tr>
						{/each}
					</tbody>
				</table>
				<p class="mt-2 font-secondary text-xs text-(--ink-soft)">
					Quarter ends shown; the chart uses every month.
				</p>
			</div>
		</details>
	{/if}
</div>

<style>
	.pair,
	.col {
		display: flex;
		flex-direction: column;
		gap: 24px;
	}
	.key {
		display: flex;
		flex-wrap: wrap;
		gap: 6px 14px;
		font-size: 13px;
		color: var(--ink-soft);
	}
	.stroke {
		display: inline-block;
		width: 18px;
		height: 0;
		border-top: 2px solid var(--ink);
	}
	.stroke.teal {
		border-top: 2.5px solid var(--color-teal);
	}
	.stroke.dashed {
		border-top: 1px dashed var(--ink-soft);
	}
	.pair.side {
		display: grid;
		grid-template-columns: 1fr 1fr;
		column-gap: var(--gutter);
		align-items: start;
	}
	.chart-title {
		margin: 0;
		font-size: 15px;
		font-weight: 600;
		color: var(--ink);
	}
	.axis text,
	.axis-text {
		fill: var(--ink-soft);
		font-family: var(--font-secondary);
		font-size: 12px;
	}
	.axis .grid {
		stroke: rgb(243 239 230 / 0.1);
	}
	.axis .base {
		stroke: rgb(243 239 230 / 0.4);
	}
	.covid {
		fill: rgb(243 239 230 / 0.06);
	}
	.small {
		fill: var(--ink-soft);
		font-size: 12px;
	}
	.co2 {
		fill: none;
		stroke: var(--ink);
		stroke-width: 2;
		stroke-linejoin: round;
	}
	.co2.flat {
		stroke: var(--color-teal);
		stroke-width: 2.5;
	}
	.held {
		stroke: var(--ink-soft);
		stroke-dasharray: 3 3;
	}
	.dot {
		fill: var(--ink);
		stroke: var(--gap);
		stroke-width: 2;
	}
	.dot.flat {
		fill: var(--color-teal);
	}
	.cross {
		stroke: rgb(243 239 230 / 0.35);
	}
	.note {
		fill: var(--ink);
		font-size: 13px;
		paint-order: stroke;
		stroke: var(--gap);
		stroke-width: 4px;
		stroke-linejoin: round;
	}
	.note .strong {
		font-weight: 700;
	}
	.tooltip {
		position: absolute;
		z-index: 20;
		width: max-content;
		max-width: 280px;
		padding: 8px 12px;
		border-radius: 8px;
		font-size: 13px;
		line-height: 1.45;
		pointer-events: none;
		color: var(--ink);
		background: var(--panel);
		backdrop-filter: blur(6px);
		box-shadow: 0 4px 18px rgb(0 0 0 / 0.35);
	}
	.tip-year {
		font-weight: 600;
	}
	.tip-stats {
		display: flex;
		align-items: baseline;
		gap: 6px;
	}
	.tip-stats .big {
		font-family: var(--font-secondary);
		font-size: 22px;
		font-weight: 600;
		line-height: 1.1;
	}
	.tip-stats .unit,
	.tip-note {
		font-size: 12px;
		color: var(--ink-soft);
	}
</style>
