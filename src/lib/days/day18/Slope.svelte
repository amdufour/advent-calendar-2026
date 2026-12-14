<script>
	// Slope chart: each state's yearly clearing in the first period (2001–02) and in the period the
	// slider picks. Slopes that fell are pistachio, any that rose grapefruit. Hovering a slope
	// highlights its state here and on the map (shared `hover`); the map's hover does the same here.
	// The states that clear little (under 150 km² a year at both ends) stay unlabelled, at the bottom.
	import { untrack } from 'svelte';
	import { Tween } from 'svelte/motion';
	import { cubicOut } from 'svelte/easing';
	import { scaleLinear } from 'd3-scale';
	import { fmt, EASE_MS } from './data.js';

	/** @typedef {import('./data.js').State} State */
	/** @type {{states: State[], periods: string[], at: number, width: number, height: number, hover?: string | null}} */
	let { states, periods, at, width, height, hover = $bindable(null) } = $props();

	const SMALL = 150;
	// each slope's right end glides to the new year: b is where it is now, to where it's going
	const tweens = untrack(() =>
		states.map((s) => new Tween(s.v[at], { duration: EASE_MS, easing: cubicOut }))
	);
	$effect(() => {
		for (const [i, s] of states.entries()) tweens[i].target = s.v[at];
	});
	const rows = $derived(
		states.map((s, i) => ({ uf: s.uf, name: s.name, a: s.v[0], b: tweens[i].current, to: s.v[at] }))
	);
	const big = (/** @type {{a: number, to: number}} */ r) => Math.max(r.a, r.to) >= SMALL;
	/** the most any state cleared in any year: the axis and the margins hold still through the years */
	const most = $derived(Math.max(...states.flatMap((s) => s.v)));

	// label sizes, measured in the page's fonts
	const ctx = document.createElement('canvas').getContext('2d');
	const textWidth = (/** @type {string} */ t, /** @type {string} */ font) => {
		if (!ctx) return t.length * 7;
		ctx.font = font;
		return ctx.measureText(t).width;
	};
	const NAME = "600 13px 'IBM Plex Sans', sans-serif";
	const VAL = "400 12px 'IBM Plex Mono', monospace";
	const endW = $derived(
		Math.max(...rows.map((r) => textWidth(r.name, NAME) + 6 + textWidth(fmt(most) + ' ', VAL)))
	);
	const M = $derived({ top: 40, right: Math.ceil(endW) + 14, bottom: 28, left: 54 });
	const x0 = $derived(M.left);
	const x1 = $derived(Math.max(M.left + 80, width - M.right));
	const yMax = $derived(Math.ceil(most / 1000) * 1000);
	const y = $derived(
		scaleLinear()
			.domain([0, yMax])
			.range([height - M.bottom, M.top])
	);

	/**
	 * labels that sit closer than LINE apart push each other away, staying in the plot
	 * @param {{y: number, y0: number}[]} items
	 */
	const LINE = 16;
	function separate(items) {
		items.sort((p, q) => p.y0 - q.y0);
		for (let round = 0; round < 80; round++) {
			let moved = false;
			for (let i = 1; i < items.length; i++) {
				const d = items[i].y - items[i - 1].y;
				if (d < LINE) {
					const push = (LINE - d) / 2 + 0.05;
					items[i - 1].y -= push;
					items[i].y += push;
					moved = true;
				}
			}
			for (const it of items) it.y = Math.max(M.top, Math.min(height - M.bottom, it.y));
			if (!moved) break;
		}
		return items;
	}
	const shown = $derived(rows.filter((r) => big(r) || r.uf === hover));
	const startLabels = $derived(separate(shown.map((r) => ({ r, y0: y(r.a), y: y(r.a) }))));
	const endLabels = $derived(separate(shown.map((r) => ({ r, y0: y(r.b), y: y(r.b) }))));

	const fell = $derived(rows.filter((r) => r.to < r.a).length);
	const first = $derived(periods[0]);
	const now = $derived(periods[at]);
</script>

<svg
	{width}
	{height}
	class="block overflow-visible"
	style:--ease="{EASE_MS}ms"
	role="img"
	aria-labelledby="d18-slope"
	onpointerleave={() => (hover = null)}
>
	<desc id="d18-slope">
		Clearing in each Cerrado state, km² a year, {first} and {now}. It fell in {fell} of the {rows.length}
		states.
		{#each rows.filter(big) as r (r.uf)}
			{r.name}: {fmt(r.a)} to {fmt(r.to)}.
		{/each}
	</desc>

	<text x="0" y="12" class="axis-text">km² cleared a year</text>

	<g class="axis">
		{#each y.ticks(5) as t (t)}
			<line x1={x0 - 34} x2={x1 + 4} y1={y(t)} y2={y(t)} class={t === 0 ? 'base' : 'grid'} />
		{/each}
		<line x1={x0} x2={x0} y1={M.top - 6} y2={height - M.bottom} class="post" />
		<line {x1} x2={x1} y1={M.top - 6} y2={height - M.bottom} class="post" />
		<text x={x0} y={height - M.bottom + 18} text-anchor="middle">{first}</text>
		<text x={x1} y={height - M.bottom + 18} text-anchor="middle" class="now">{now}</text>
	</g>

	{#each rows as r (r.uf)}
		<g
			class="slope"
			class:up={r.to > r.a}
			class:on={hover === r.uf}
			class:off={hover !== null && hover !== r.uf}
			role="presentation"
			onpointerenter={() => (hover = r.uf)}
		>
			<line x1={x0} y1={y(r.a)} x2={x1} y2={y(r.b)} class="line" />
			<circle cx={x0} cy={y(r.a)} r="3.5" class="dot" />
			<circle cx={x1} cy={y(r.b)} r="3.5" class="dot" />
			<line x1={x0} y1={y(r.a)} x2={x1} y2={y(r.b)} class="hit" />
		</g>
	{/each}

	{#each startLabels as l (l.r.uf)}
		<text
			x={x0 - 8}
			y={l.y}
			dy="0.32em"
			text-anchor="end"
			class="val"
			class:off={hover !== null && hover !== l.r.uf}>{fmt(l.r.a)}</text
		>
	{/each}
	{#each endLabels as l (l.r.uf)}
		<text
			x={x1 + 8}
			y={l.y}
			dy="0.32em"
			class="end"
			class:on={hover === l.r.uf}
			class:off={hover !== null && hover !== l.r.uf}
			><tspan class="name">{l.r.name}</tspan><tspan class="val" dx="6">{fmt(l.r.b)}</tspan></text
		>
	{/each}
</svg>

<style>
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
	.axis .grid {
		stroke: rgb(243 239 230 / 0.08);
	}
	.axis .base {
		stroke: rgb(243 239 230 / 0.4);
	}
	.axis .post {
		stroke: rgb(243 239 230 / 0.25);
	}
	.slope .line {
		stroke: var(--color-pistachio);
		stroke-width: 2;
		stroke-linecap: round;
		transition:
			stroke var(--ease) ease-out,
			stroke-width 0.2s;
	}
	.slope .dot {
		fill: var(--color-pistachio);
		stroke: var(--gap);
		stroke-width: 1.5;
		transition: fill var(--ease) ease-out;
	}
	.slope {
		transition: opacity 0.2s;
	}
	.slope.up .line {
		stroke: var(--color-grapefruit);
	}
	.slope.up .dot {
		fill: var(--color-grapefruit);
	}
	.slope.on .line {
		stroke-width: 3.5;
	}
	.slope.on .dot {
		r: 5;
	}
	.slope.off {
		opacity: 0.25;
	}
	.hit {
		stroke: transparent;
		stroke-width: 14;
		cursor: pointer;
	}
	.val {
		fill: var(--ink-soft);
		font-family: var(--font-secondary);
		font-size: 12px;
	}
	.end .name {
		fill: var(--ink);
		font-size: 13px;
		font-weight: 600;
	}
	.end.on .val {
		fill: var(--ink);
	}
	.off {
		opacity: 0.35;
	}
</style>
