<script>
	// Dec 19 · Gavi beats its HPV goal. A stacked area: the girls Gavi has helped fully vaccinate
	// against HPV since 2014, by the end of each year, one layer per year's new girls (the brightest
	// teal the latest) on top of the 2014–2022 total (muted). Catmull-Rom curves; each year's layer
	// grows from nothing at the end of the year before. A dashed line marks the goal of 86 million by
	// the end of 2025, which the top edge passes.
	import { onMount } from 'svelte';
	import { asset } from '$app/paths';
	import { scaleLinear } from 'd3-scale';
	import { area, line, curveCatmullRom } from 'd3-shape';
	import { FILE, FIRST, parse, fmt, mil } from './data.js';

	/** @typedef {import('./data.js').Year} Year */

	/** @type {Year[]} */
	let years = $state.raw([]);
	let failed = $state(false);
	onMount(async () => {
		try {
			const res = await fetch(asset(encodeURI(FILE)));
			if (!res.ok) throw new Error(res.statusText);
			years = parse(await res.text());
		} catch (e) {
			console.error(e);
			failed = true;
		}
	});

	const first = $derived(years[0] ?? null);
	const last = $derived(years.at(-1) ?? null);
	const goal = $derived(last?.goal ?? 86);
	/** girls added since the end of the first year shown */
	const since = $derived(first && last ? last.total - first.total : 0);

	// ---- the layers: the first year's total, then each year's new girls ----
	const SHADES = ['#56606f', '#136f73', '#1a969a', 'var(--color-teal)'];
	const layers = $derived(
		years.map((d, k) => ({
			k,
			year: d.year,
			label: k === 0 ? `${FIRST}–${String(d.year).slice(2)}` : `in ${d.year}`,
			value: k === 0 ? d.total : d.added,
			fill: SHADES[Math.min(k, SHADES.length - 1)]
		}))
	);
	/** layer k's bottom and top at the right edge (for its label) */
	const lower = (/** @type {number} */ k) => layers.slice(0, k).reduce((s, l) => s + l.value, 0);
	const upper = (/** @type {number} */ k) => lower(k) + layers[k].value;

	// ---- layout ----
	let pageW = $state(0);
	const width = $derived(pageW);
	const wide = $derived(width >= 560);
	const H = $derived(wide ? 420 : 360);
	// the right margin holds the labels: each layer's size, and the total
	const M = $derived({ top: 62, right: wide ? 150 : 112, bottom: 46, left: wide ? 44 : 36 });
	const x = $derived(
		scaleLinear()
			.domain([first?.year ?? 2022, last?.year ?? 2025])
			.range([M.left + 20, width - M.right])
	);
	const yMax = $derived(Math.max(100, Math.ceil(Math.max(...years.map((d) => d.total)) / 10) * 10));
	const y = $derived(
		scaleLinear()
			.domain([0, yMax])
			.range([H - M.bottom, M.top])
	);
	const idx = $derived(years.map((_, j) => j));
	const xj = (/** @type {number} */ j) => x(years[j].year);
	const n = $derived(years.length);
	// The total's top edge is a Catmull-Rom curve. Each year's layer grows under it during its year
	// and holds flat after: the top of layer k is the curve up to year k, then a level line. So
	// each layer is drawn as everything under its top, newest first, the older ones over it.
	const curve = curveCatmullRom.alpha(0.5);
	const totalLine = $derived(
		line()
			.x((j) => xj(/** @type {any} */ (j)))
			.y((j) => y(years[/** @type {any} */ (j)].total))
			.curve(curve)(/** @type {any} */ (idx)) ?? ''
	);
	const totalArea = $derived(
		area()
			.x((j) => xj(/** @type {any} */ (j)))
			.y0(() => y(0))
			.y1((j) => y(years[/** @type {any} */ (j)].total))
			.curve(curve)(/** @type {any} */ (idx)) ?? ''
	);
	/** a layer's label: level with its middle at the right edge */
	const labelY = (/** @type {number} */ k) => y((lower(k) + upper(k)) / 2);

	// ---- hover: the nearest year ----
	/** @type {number | null} */
	let onJ = $state(null);
	const on = $derived(onJ === null ? null : years[onJ]);
	const pick = (/** @type {PointerEvent} */ e) => {
		const box = /** @type {Element} */ (e.currentTarget).getBoundingClientRect();
		const at = x.invert(e.clientX - box.left);
		onJ = idx.reduce(
			(a, b) => (Math.abs(years[b].year - at) < Math.abs(years[a].year - at) ? b : a),
			0
		);
	};
	let tipW = $state(220);
	let tipH = $state(90);
	/** under the total's dot, so the dot and its label stay in view */
	const tipTop = $derived(
		on ? Math.max(M.top, Math.min(H - M.bottom - tipH, y(on.total) + 18)) : 0
	);
	const tipLeft = $derived(
		onJ === null
			? 0
			: Math.max(
					0,
					Math.min(width - tipW, xj(onJ) > width / 2 ? xj(onJ) - tipW - 14 : xj(onJ) + 14)
				)
	);
</script>

<div bind:clientWidth={pageW} class="flex w-full flex-col gap-6 pb-8">
	{#if failed}
		<p class="text-(--ink-soft)">The data couldn’t be loaded. Try refreshing the page.</p>
	{:else if years.length && first && last && width}
		<section class="flex flex-col gap-3">
			<div class="relative" style:height="{H}px">
				<svg
					{width}
					height={H}
					class="block overflow-visible"
					role="img"
					aria-labelledby="d19-desc"
					onpointermove={pick}
					onpointerleave={() => (onJ = null)}
				>
					<desc id="d19-desc">
						Girls fully vaccinated against HPV with Gavi’s support since {FIRST}, in millions, by
						the end of each year:
						{#each years as d (d.year)}{d.year}: {mil(d.total)}.
						{/each} The goal was {goal} million by the end of {last.year}; {mil(last.total)} million is
						{fmt(last.share)}% of it.
					</desc>

					<text x="0" y={M.top - 44} class="axis-text">Millions of girls</text>
					<g class="axis">
						{#each y.ticks(5) as t (t)}
							<line
								x1={M.left}
								x2={width - M.right}
								y1={y(t)}
								y2={y(t)}
								class={t ? 'grid' : 'base'}
							/>
							<text x={M.left - 8} y={y(t)} dy="0.32em" text-anchor="end">{t}</text>
						{/each}
						{#each years as d, j (d.year)}
							<text x={xj(j)} y={H - M.bottom + 20} text-anchor="middle" class:now={d === last}
								>{d.year}</text
							>
							{#if j === 0}
								<text x={xj(j)} y={H - M.bottom + 36} text-anchor="middle" class="sub"
									>since {FIRST}</text
								>
							{/if}
						{/each}
					</g>

					<!-- the layers: each one everything under its top, newest first, so older ones cover it;
					     the curve up to the layer's year (clipped), then flat to the right edge -->
					<defs>
						{#each layers as l (l.k)}
							<clipPath id="d19-upto-{l.k}">
								<rect x="0" y="0" width={xj(l.k)} height={H} />
							</clipPath>
						{/each}
					</defs>
					{#each [...layers].reverse() as l (l.k)}
						<g style:fill={l.fill}>
							<path d={totalArea} clip-path="url(#d19-upto-{l.k})" />
							{#if l.k < n - 1}
								<rect
									x={xj(l.k)}
									y={y(years[l.k].total)}
									width={xj(n - 1) - xj(l.k)}
									height={y(0) - y(years[l.k].total)}
								/>
							{/if}
						</g>
						{#if l.k < n - 1}
							<!-- its top, as a dark seam with the layer above -->
							<line
								x1={xj(l.k)}
								x2={xj(n - 1)}
								y1={y(years[l.k].total)}
								y2={y(years[l.k].total)}
								class="seam"
							/>
						{/if}
					{/each}
					<!-- the total -->
					<path d={totalLine} class="total" />

					<!-- each layer named in the right margin, level with its middle -->
					{#each layers as l (l.k)}
						<text x={xj(n - 1) + 10} y={labelY(l.k)} dy="0.32em" class="in" class:old={l.k === 0}>
							<tspan class="strong">{l.k === 0 ? '' : '+'}{mil(l.value)}M</tspan>
							<tspan dx="0.3em">{l.label}</tspan>
						</text>
					{/each}

					<!-- the goal -->
					<line x1={M.left} x2={width - M.right} y1={y(goal)} y2={y(goal)} class="goal" />
					<text x={M.left + 4} y={y(goal) - 8} class="goal-text">
						<tspan class="strong">Goal: {goal} million</tspan>
						{#if wide}<tspan dx="0.3em">by the end of {last.year}</tspan>{/if}
					</text>

					<!-- the totals at each year's end; the latest big -->
					{#each years as d, j (d.year)}
						<circle cx={xj(j)} cy={y(d.total)} r={onJ === j ? 5.5 : 4} class="dot" />
						{#if j > 0 && j < n - 1}
							<text x={xj(j) - 8} y={y(d.total) - 10} text-anchor="end" class="val"
								>{mil(d.total)}</text
							>
						{:else if j === 0}
							<text x={xj(j)} y={y(d.total) - 12} text-anchor="middle" class="val"
								>{mil(d.total)}</text
							>
						{/if}
					{/each}
					<text x={xj(n - 1) + 10} y={y(last.total) - 6} class="big">{mil(last.total)}M</text>
					<text x={xj(n - 1) + 10} y={y(last.total) + 12} class="note"
						>{fmt(last.share)}% of the goal</text
					>

					{#if onJ !== null}
						<line x1={xj(onJ)} x2={xj(onJ)} y1={M.top} y2={H - M.bottom} class="cross" />
					{/if}
				</svg>

				{#if on}
					<div
						class="tooltip"
						bind:offsetWidth={tipW}
						bind:offsetHeight={tipH}
						style="left: {tipLeft}px; top: {tipTop}px"
					>
						<div class="tip-year">End of {on.year}</div>
						<div class="tip-stats">
							<span class="big">{mil(on.total)}</span><span class="unit"
								>million girls since {FIRST}</span
							>
						</div>
						{#if on !== first}
							<div class="tip-note">
								+{mil(on.added)} million in {on.year}{on.how.startsWith('Derived')
									? ' (by subtraction)'
									: ''}
							</div>
						{/if}
						<div class="tip-note">{fmt(on.share)}% of the {goal} million goal</div>
					</div>
				{/if}
			</div>
		</section>

		<p class="m-0 max-w-[70ch] text-md text-(--ink-soft)">
			By the end of {last.year},
			<span class="text-(--ink)">{mil(last.total)} million girls</span> had been fully vaccinated
			against HPV, the virus behind most cervical cancers, in the countries Gavi supports,
			surpassing their {goal} million goal. That is {fmt(last.total / first.total, 1)} times as many as
			in
			{first.year}. {mil(since)} million were vaccinated in the last three years alone.
		</p>

		<div class="max-w-[70ch] font-secondary text-xs text-(--ink-soft)">
			<p class="m-0">
				Notes. These are Gavi’s own figures, as of July 2026. The {first.year} figure covers all the years
				from {FIRST} to {first.year}. Gavi gives no figure for 2024 alone: here, it is the 2024
				total minus the 2023 total. Gavi’s July 2026 press release says 79 million girls were
				vaccinated in the past three years; the totals here add up to {mil(since)} million.
			</p>
		</div>

		<details class="text-md">
			<summary class="cursor-pointer">Show the data as a table</summary>
			<div class="mt-3 overflow-x-auto">
				<table class="w-full font-secondary text-sm">
					<caption class="mb-2 text-left font-body text-(--ink-soft)">
						Girls fully vaccinated against HPV with Gavi’s support, millions (Gavi)
					</caption>
					<thead>
						<tr>
							<th class="text-left">End of year</th>
							<th class="pl-2 text-right">Since {FIRST}</th>
							<th class="pl-2 text-right">Added that year</th>
							<th class="pl-2 text-right">Share of goal</th>
							<th class="pl-2 text-left">How the yearly figure was obtained</th>
						</tr>
					</thead>
					<tbody>
						{#each years as d (d.year)}
							<tr class="border-t border-current/10">
								<td class="text-left">{d.year}</td>
								<td class="pl-2 text-right">{mil(d.total)}</td>
								<td class="pl-2 text-right">{mil(d.added)}</td>
								<td class="pl-2 text-right">{fmt(d.share)}%</td>
								<td class="pl-2 text-left font-body">{d.how}</td>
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
	.axis text,
	.axis-text {
		fill: var(--ink-soft);
		font-family: var(--font-secondary);
		font-size: 12px;
	}
	.axis .now {
		fill: var(--ink);
		font-weight: 600;
	}
	.axis .sub {
		font-size: 12px;
	}
	.axis .grid {
		stroke: rgb(243 239 230 / 0.1);
	}
	.axis .base {
		stroke: rgb(243 239 230 / 0.4);
	}
	.in {
		fill: var(--ink);
		font-size: 13px;
		pointer-events: none;
	}
	.in .strong {
		font-family: var(--font-secondary);
		font-weight: 600;
	}
	.in.old {
		fill: var(--ink-soft);
	}
	.seam {
		fill: none;
		stroke: var(--gap);
		stroke-width: 1.5;
	}
	.total {
		fill: none;
		stroke: var(--ink);
		stroke-width: 2;
	}
	.dot {
		fill: var(--ink);
		stroke: var(--gap);
		stroke-width: 2;
	}
	.cross {
		stroke: rgb(243 239 230 / 0.35);
		pointer-events: none;
	}
	.val {
		fill: var(--ink);
		font-family: var(--font-secondary);
		font-size: 13px;
		font-weight: 600;
		paint-order: stroke;
		stroke: var(--gap);
		stroke-width: 4px;
		stroke-linejoin: round;
	}
	.goal {
		stroke: var(--color-yellow);
		stroke-width: 2;
		stroke-dasharray: 6 4;
		pointer-events: none;
	}
	.goal-text {
		fill: var(--color-yellow);
		font-size: 13px;
		paint-order: stroke;
		stroke: var(--gap);
		stroke-width: 4px;
		stroke-linejoin: round;
	}
	.goal-text .strong,
	.note {
		font-weight: 600;
	}
	.big {
		fill: var(--ink);
		font-family: var(--font-secondary);
		font-size: 24px;
		font-weight: 700;
	}
	.note {
		fill: var(--ink);
		font-size: 13px;
	}
	.tooltip {
		position: absolute;
		z-index: 20;
		width: max-content;
		max-width: 260px;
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
