<script>
	// The share priced out of a healthy diet (who can't afford one) in each region, 2017 and 2025:
	// one line each. Falling lines in teal, rising in grapefruit, the rest (within a point) in grey. Each end
	// labelled with its share, the region's name at the right; labels pushed apart where close.
	import { scaleLinear } from 'd3-scale';
	import { fmt, FIRST, LAST } from './data.js';

	/** @type {{regions: {name: string, s0: number, s1: number}[], width: number, height: number}} */
	let { regions, width, height } = $props();

	const wide = $derived(width >= 600);
	const M = $derived({ top: 34, bottom: 16, left: 52, right: wide ? 250 : 150 });
	const x0 = $derived(M.left);
	const x1 = $derived(Math.max(M.left + 120, width - M.right));
	const y = $derived(
		scaleLinear()
			.domain([0, 75])
			.range([height - M.bottom, M.top])
	);
	const color = (/** @type {{s0: number, s1: number}} */ r) =>
		r.s1 - r.s0 < -1
			? 'var(--color-teal)'
			: r.s1 - r.s0 > 1
				? 'var(--color-grapefruit)'
				: 'var(--color-grey-darker)';
	const MIN = 16;
	/** label heights at one end: in order of value, each at least MIN from the next */
	const spread = (/** @type {number[]} */ ys) => {
		const order = ys.map((v, i) => ({ v, i })).sort((a, b) => b.v - a.v); // bottom first
		const out = [...ys];
		for (let k = 1; k < order.length; k++) {
			const prev = out[order[k - 1].i];
			if (out[order[k].i] > prev - MIN) out[order[k].i] = prev - MIN;
		}
		return out;
	};
	const left = $derived(spread(regions.map((r) => y(r.s0))));
	const right = $derived(spread(regions.map((r) => y(r.s1))));
</script>

<svg {width} {height} role="img" aria-labelledby="d14-slope">
	<desc id="d14-slope">
		Share of people priced out of a healthy diet, {FIRST} and {LAST}: {regions
			.map((r) => `${r.name} ${fmt(r.s0, 1)}% to ${fmt(r.s1, 1)}%`)
			.join('; ')}.
	</desc>
	<text x={x0} y="14" text-anchor="middle" class="year">{FIRST}</text>
	<text x={x1} y="14" text-anchor="middle" class="year">{LAST}</text>
	<line x1={x0} x2={x0} y1={M.top - 8} y2={height - M.bottom} class="rule" />
	<line {x1} x2={x1} y1={M.top - 8} y2={height - M.bottom} class="rule" />
	{#each regions as r, i (r.name)}
		<line x1={x0} x2={x1} y1={y(r.s0)} y2={y(r.s1)} stroke={color(r)} class="slope" />
		<circle cx={x0} cy={y(r.s0)} r="4" fill={color(r)} class="dot" />
		<circle cx={x1} cy={y(r.s1)} r="4" fill={color(r)} class="dot" />
		<text x={x0 - 10} y={left[i]} dy="0.34em" text-anchor="end" class="val">{fmt(r.s0, 0)}%</text>
		<text x={x1 + 10} y={right[i]} dy="0.34em" class="label">
			<tspan class="val strong">{fmt(r.s1, 0)}%</tspan>
			<tspan dx="6">{r.name}</tspan>
		</text>
	{/each}
</svg>

<style>
	svg {
		display: block;
		overflow: visible;
	}
	.year {
		fill: var(--ink);
		font-family: var(--font-secondary);
		font-size: 14px;
		font-weight: 600;
	}
	.rule {
		stroke: rgb(243 239 230 / 0.2);
	}
	.slope {
		stroke-width: 3;
		stroke-linecap: round;
	}
	.dot {
		stroke: var(--gap);
		stroke-width: 2;
	}
	.val {
		fill: var(--ink-soft);
		font-family: var(--font-secondary);
		font-size: 13px;
	}
	.label {
		fill: var(--ink);
		font-size: 14px;
	}
	.strong {
		fill: var(--ink);
		font-weight: 600;
	}
</style>
