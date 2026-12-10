<script>
	// The change in the number of people priced out of a healthy diet (SOFI: who can't afford
	// one), 2021 to 2025, country by country: a waterfall, each bar starting where the one before
	// ended. Falls (fewer priced out) in teal, going down; rises in grapefruit, going up; the
	// countries without a figure in grey, and the world's net at the end, from zero.
	// Wide: countries across, bars up and down. Phones: one row per country, bars sideways.
	import { scaleLinear } from 'd3-scale';
	import { fmt } from './data.js';

	/** @typedef {import('./data.js').Step} Step */
	/** @type {{steps: Step[], width: number, height: number}} */
	let { steps, width, height } = $props();

	const across = $derived(width >= 600);
	const bars = $derived(steps.map((s) => ({ ...s, v: s.change, a: s.from, b: s.to })));
	const lo = $derived(Math.min(...bars.map((s) => Math.min(s.a, s.b))));
	const COLOR = {
		down: 'var(--color-teal)',
		up: 'var(--color-grapefruit)',
		rest: 'var(--color-grey-darker)',
		total: 'var(--ink)'
	};
	/** names too long for a column, with a place to break (a soft hyphen) */
	const breakable = (/** @type {string} */ n) => n.replace('Bangladesh', 'Bangla\u00addesh');
	const val = (/** @type {number} */ v) =>
		`${v > 0 ? '+' : '−'}${fmt(Math.abs(v), Math.abs(v) < 10 ? 1 : 0)}`;

	// ---- wide: columns ----
	const C = { top: 40, right: 8, bottom: 44, left: 44 }; // top: room for the axis label
	const colW = $derived((width - C.left - C.right) / bars.length);
	const barW = $derived(colW * 0.62);
	const yc = $derived(
		scaleLinear()
			.domain([lo, 0])
			.nice()
			.range([height - C.bottom, C.top])
	);
	const cx = (/** @type {number} */ i) => C.left + i * colW + colW / 2;

	// ---- phones: rows ----
	const LABEL = 116;
	const R = { top: 44, right: 44, bottom: 8 }; // top: room for the axis label
	/** an axis tick: a true minus sign */
	const tick = (/** @type {number} */ k) => (k < 0 ? `−${fmt(-k)}` : fmt(k));
	const row = $derived(Math.max(18, Math.min(34, (height - R.top - R.bottom) / bars.length)));
	const hr = $derived(R.top + row * bars.length + R.bottom);
	const xr = $derived(
		scaleLinear()
			.domain([lo, 0])
			.nice()
			.range([LABEL + 46, width - R.right])
	);
	const bar = $derived(row * 0.66);
	const yr = (/** @type {number} */ i) => R.top + i * row + row / 2;
</script>

<svg {width} height={across ? height : hr} role="img" aria-labelledby="d14-waterfall">
	<desc id="d14-waterfall">
		Change in the number of people priced out of a healthy diet, 2021 to 2025, in millions:
		{bars.map((s) => `${s.name} ${val(s.v)}`).join(', ')}.
	</desc>

	{#if across}
		<g class="axis">
			<text x={C.left - 8} y="14" class="label">Millions of people</text>
			{#each yc.ticks(5) as k (k)}
				<line
					x1={C.left}
					x2={width - C.right}
					y1={yc(k)}
					y2={yc(k)}
					class={k === 0 ? 'base' : 'grid'}
				/>
				<text x={C.left - 8} y={yc(k)} dy="0.32em" text-anchor="end">{tick(k)}</text>
			{/each}
		</g>
		{#each bars as s, i (s.key)}
			{@const top = yc(Math.max(s.a, s.b))}
			{@const bottom = yc(Math.min(s.a, s.b))}
			<!-- the connector from the previous bar's end -->
			{#if i > 0 && s.kind !== 'total'}
				<line
					x1={cx(i - 1) + barW / 2}
					x2={cx(i) - barW / 2}
					y1={yc(s.a)}
					y2={yc(s.a)}
					class="link"
				/>
			{/if}
			{#if s.kind === 'total'}
				<line
					x1={cx(i) - colW / 2}
					x2={cx(i) - colW / 2}
					y1={C.top}
					y2={height - C.bottom + 40}
					class="sep"
				/>
			{/if}
			<rect
				x={cx(i) - barW / 2}
				y={top}
				width={barW}
				height={Math.max(1.5, bottom - top)}
				rx="2"
				fill={COLOR[s.kind]}
			/>
			<!-- the value: above a gain, below a loss -->
			<text
				x={cx(i)}
				y={s.v > 0 ? top - 6 : bottom + 14}
				text-anchor="middle"
				class="val"
				class:strong={s.kind === 'total'}>{val(s.v)}</text
			>
			<!-- the name under the axis, wrapping inside its column -->
			<foreignObject x={cx(i) - colW / 2} y={height - C.bottom + 6} width={colW} height="40">
				<div lang="en" class="col-name" class:bold={s.kind === 'total'}>{breakable(s.name)}</div>
			</foreignObject>
		{/each}
	{:else}
		<g class="axis">
			<!-- right-aligned to the chart's edge, so it fits a phone's width -->
			<text x={width} y="14" text-anchor="end" class="label"
				>Change in people priced out, in millions</text
			>
			{#each xr.ticks(3) as k (k)}
				<line
					x1={xr(k)}
					x2={xr(k)}
					y1={R.top - 6}
					y2={hr - R.bottom}
					class={k === 0 ? 'base' : 'grid'}
				/>
				<text x={xr(k)} y={R.top - 12} text-anchor="middle">{tick(k)}</text>
			{/each}
		</g>
		{#each bars as s, i (s.key)}
			{@const left = xr(Math.min(s.a, s.b))}
			{@const right = xr(Math.max(s.a, s.b))}
			{#if i > 0 && s.kind !== 'total'}
				<line
					x1={xr(s.a)}
					x2={xr(s.a)}
					y1={yr(i) - row + bar / 2}
					y2={yr(i) - bar / 2}
					class="link"
				/>
			{/if}
			{#if s.kind === 'total'}
				<line
					x1="0"
					x2={width - R.right}
					y1={yr(i) - row / 2 - 2}
					y2={yr(i) - row / 2 - 2}
					class="sep"
				/>
			{/if}
			<text
				x={LABEL}
				y={yr(i)}
				dy="0.34em"
				text-anchor="end"
				class="name"
				class:strong={s.kind === 'total'}>{s.name}</text
			>
			<rect
				x={left}
				y={yr(i) - bar / 2}
				width={Math.max(1.5, right - left)}
				height={bar}
				rx="2"
				fill={COLOR[s.kind]}
			/>
			<!-- the value: right of a gain, left of a loss -->
			{#if s.v > 0}
				<text x={right + 6} y={yr(i)} dy="0.34em" class="val" class:strong={s.kind === 'total'}
					>{val(s.v)}</text
				>
			{:else}
				<text x={left - 6} y={yr(i)} dy="0.34em" text-anchor="end" class="val">{val(s.v)}</text>
			{/if}
		{/each}
	{/if}
</svg>

<style>
	svg {
		display: block;
		overflow: visible;
	}
	.axis text {
		fill: var(--ink-soft);
		font-family: var(--font-secondary);
		font-size: 12px;
	}
	.axis .label {
		font-family: var(--font-body);
		font-size: 13px;
	}
	.axis .grid {
		stroke: rgb(243 239 230 / 0.1);
	}
	.axis .base {
		stroke: rgb(243 239 230 / 0.45);
	}
	.link {
		stroke: rgb(243 239 230 / 0.35);
		stroke-dasharray: 2 2;
	}
	.sep {
		stroke: rgb(243 239 230 / 0.25);
	}
	.name {
		fill: var(--ink);
		font-size: 13px;
	}
	.col-name {
		font-size: 12px;
		line-height: 1.2;
		text-align: center;
		hyphens: auto;
		color: var(--ink);
	}
	.col-name.bold {
		font-weight: 700;
	}
	.val {
		fill: var(--ink-soft);
		font-family: var(--font-secondary);
		font-size: 12px;
	}
	.strong {
		fill: var(--ink);
		font-weight: 700;
	}
</style>
