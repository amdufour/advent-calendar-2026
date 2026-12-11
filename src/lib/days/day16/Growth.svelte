<script>
	// What met each year's new demand: one bar a year, the change in generation split into solar,
	// wind, the other clean sources (hydro, nuclear, bioenergy) and fossil fuels. Gains stack up
	// from zero, falls stack down from it (hydro in a dry year; fossil power in 2015 and 2025). A
	// line across each bar marks the growth in demand: when the greens reach it alone, clean power
	// met all the new demand.
	import { scaleBand, scaleLinear } from 'd3-scale';
	import { GROWTH, fmt } from './data.js';

	/** @typedef {import('./data.js').Year} Year */
	/** @type {{years: Year[], width: number, height: number}} */
	let { years, width, height } = $props();

	const wide = $derived(width >= 560);
	const M = $derived(
		wide
			? { top: 30, right: 24, bottom: 30, left: 52 }
			: { top: 30, right: 10, bottom: 30, left: 44 }
	);

	const bars = $derived(
		years
			.map((d, i) => ({ d, before: years[i - 1] }))
			.filter(({ d, before }) => before && d.demandGrowth !== null)
			.map(({ d, before }) => {
				const solar = d.twh.solar - before.twh.solar;
				const wind = d.twh.wind - before.twh.wind;
				const v = /** @type {Record<string, number>} */ ({
					solar,
					wind,
					otherClean: (d.cleanGrowth ?? 0) - solar - wind,
					fossil: d.fossilChange ?? 0
				});
				// gains up from zero, falls down from it, in the same order
				let up = 0;
				let down = 0;
				const parts = GROWTH.map((g) => {
					const val = v[g.key];
					const a = val >= 0 ? up : down;
					const b = a + val;
					if (val >= 0) up = b;
					else down = b;
					return { ...g, val, a, b };
				});
				const demand = d.demandGrowth ?? 0;
				const clean = d.cleanGrowth ?? 0;
				return { d, parts, demand, clean, met: (100 * clean) / demand };
			})
	);
	const x = $derived(
		scaleBand()
			.domain(bars.map((b) => String(b.d.year)))
			.range([M.left, width - M.right])
			.padding(0.3)
	);
	const y = $derived(
		scaleLinear()
			.domain([
				Math.min(0, ...bars.flatMap((b) => b.parts.map((p) => Math.min(p.a, p.b)))),
				Math.max(...bars.flatMap((b) => [b.demand, ...b.parts.map((p) => Math.max(p.a, p.b))]))
			])
			.nice()
			.range([height - M.bottom, M.top])
	);
	const bx = (/** @type {number} */ yr) => x(String(yr)) ?? 0;
	const last = $derived(bars.at(-1));
	/** the top of the last two bars (demand or stacked gains) */
	const labelTop = $derived(
		Math.max(
			...bars.slice(-2).map((b) => Math.max(b.demand, ...b.parts.map((p) => Math.max(p.a, p.b))))
		)
	);
	const signed = (/** @type {number} */ v) => `${v >= 0 ? '+' : ''}${fmt(v)}`;

	/** @type {(typeof bars)[number] | null} */
	let on = $state.raw(null);
	const pick = (/** @type {PointerEvent} */ e) => {
		const box = /** @type {Element} */ (e.currentTarget).getBoundingClientRect();
		const px = e.clientX - box.left;
		const step = x.step();
		on = bars.find((b) => Math.abs(bx(b.d.year) + x.bandwidth() / 2 - px) <= step / 2) ?? null;
	};
	/** the tooltip's width, measured, to keep it inside the chart */
	let tipW = $state(240);
	/** a tooltip's left edge: right of x, or left of it past the middle, never off the chart */
	const tipStyle = (/** @type {number} */ px) =>
		`left: ${Math.max(0, Math.min(width - tipW, px > width / 2 ? px - tipW - 14 : px + 14))}px`;
</script>

<div class="key">
	{#each GROWTH as g (g.key)}
		<span class="flex items-center gap-1.5"
			><span class="swatch" style:background={g.color}></span>{g.name}</span
		>
	{/each}
	<span class="flex items-center gap-1.5"><span class="tick"></span>Growth in demand</span>
</div>

<div class="relative" style:height="{height}px">
	<svg
		{width}
		{height}
		class="block overflow-visible"
		role="img"
		aria-labelledby="d16-growth"
		onpointermove={pick}
		onpointerleave={() => (on = null)}
	>
		<desc id="d16-growth">
			Each year’s growth in electricity demand and what met it, in TWh:
			{bars
				.map(
					(b) =>
						`${b.d.year}: demand ${signed(b.demand)}, ${b.parts.map((p) => `${p.name.toLowerCase()} ${signed(p.val)}`).join(', ')}`
				)
				.join('; ')}.
		</desc>

		<text x="0" y="12" class="axis-text">TWh, change on the year before</text>
		<g class="axis">
			{#each y.ticks(4) as k (k)}
				<line
					x1={M.left}
					x2={width - M.right}
					y1={y(k)}
					y2={y(k)}
					class={k === 0 ? 'base' : 'grid'}
				/>
				<text x={M.left - 8} y={y(k)} dy="0.32em" text-anchor="end"
					>{k < 0 ? `−${fmt(-k)}` : fmt(k)}</text
				>
			{/each}
		</g>

		{#each bars as b (b.d.year)}
			<g class:dim={on && on !== b}>
				{#each b.parts as p (p.key)}
					{#if p.val !== 0}
						<rect
							x={bx(b.d.year)}
							y={y(Math.max(p.a, p.b))}
							width={x.bandwidth()}
							height={Math.max(1, Math.abs(y(p.a) - y(p.b)) - 1)}
							fill={p.color}
						/>
					{/if}
				{/each}
				<!-- the growth in demand -->
				<line
					x1={bx(b.d.year) - 4}
					x2={bx(b.d.year) + x.bandwidth() + 4}
					y1={y(b.demand)}
					y2={y(b.demand)}
					class="demand"
				/>
			</g>
			{#if wide || b.d.year % 5 === 0}
				<text
					x={bx(b.d.year) + x.bandwidth() / 2}
					y={height - M.bottom + 18}
					text-anchor="middle"
					class="axis-text">{b.d.year}</text
				>
			{/if}
		{/each}

		{#if last}
			<!-- over the last two bars, so it clears the taller 2024 -->
			<text
				x={bx(last.d.year) + x.bandwidth()}
				y={y(labelTop) - (wide ? 28 : 10)}
				text-anchor="end"
				class="note"
			>
				<tspan class="strong">{fmt(last.met)}%</tspan>{#if wide}<tspan dx="0.3em"
						>of new demand</tspan
					><tspan x={bx(last.d.year) + x.bandwidth()} dy="1.3em">met by clean power</tspan>{/if}
			</text>
		{/if}
	</svg>

	{#if on}
		<div
			class="tooltip"
			bind:offsetWidth={tipW}
			style="{tipStyle(bx(on.d.year) + x.bandwidth())}; top: {M.top}px"
		>
			<div class="tip-year">{on.d.year}</div>
			<div class="tip-grid mt-1">
				<span>Demand</span><span class="num strong">{signed(on.demand)}</span>
				{#each on.parts as p (p.key)}
					<span class="flex items-center gap-1.5"
						><span class="swatch small" style:background={p.color}></span>{p.name}</span
					>
					<span class="num">{signed(p.val)}</span>
				{/each}
			</div>
			<div class="tip-sec tip-note">
				Clean power met {fmt(on.met)}% of the new demand{on.parts[3].val < 0
					? ', and fossil power fell'
					: ''}.
			</div>
		</div>
	{/if}
</div>

<style>
	.key {
		display: flex;
		flex-wrap: wrap;
		gap: 6px 14px;
		font-size: 13px;
		color: var(--ink-soft);
	}
	.swatch {
		display: inline-block;
		width: 12px;
		height: 12px;
		border-radius: 2px;
		flex-shrink: 0;
	}
	.swatch.small {
		width: 10px;
		height: 10px;
	}
	.tick {
		display: inline-block;
		width: 16px;
		height: 0;
		border-top: 2px solid var(--ink);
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
		stroke: rgb(243 239 230 / 0.45);
	}
	g rect {
		transition: opacity 0.15s;
	}
	.dim rect,
	.dim line {
		opacity: 0.45;
	}
	.demand {
		stroke: var(--ink);
		stroke-width: 2;
	}
	.note {
		fill: var(--ink);
		font-size: 13px;
		paint-order: stroke;
		stroke: var(--gap);
		stroke-width: 4px;
		stroke-linejoin: round;
	}
	.strong {
		font-weight: 700;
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
	.tip-grid {
		display: grid;
		grid-template-columns: auto auto;
		column-gap: 14px;
		align-items: baseline;
	}
	.tip-grid .num {
		text-align: right;
		font-family: var(--font-secondary);
		font-variant-numeric: tabular-nums;
	}
	.tip-note {
		font-size: 12px;
		color: var(--ink-soft);
	}
	.tip-sec {
		margin-top: 8px;
		padding-top: 8px;
		border-top: 1px solid rgb(243 239 230 / 0.14);
	}
</style>
