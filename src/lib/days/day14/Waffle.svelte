<script>
	// Two grids of 100 squares, one per year: each square 1% of the world's people, filled in
	// grapefruit when they can't afford a healthy diet, from the bottom row up.
	import { fmt } from './data.js';

	/** @type {{width: number, height: number, a: {year: number, share: number, number: number}, b: {year: number, share: number, number: number}}} */
	let { width, height, a, b } = $props();

	const n0 = $derived(Math.round(a.share));
	const n1 = $derived(Math.round(b.share));
	const TOP = 58; // the year and its count
	const BOTTOM = 34; // the people
	const GAP = $derived(width >= 600 ? 64 : 24); // between the grids
	const cell = $derived(
		Math.max(8, Math.min((width - GAP) / 20, (height - TOP - BOTTOM) / 10, 30))
	);
	const pad = $derived(Math.max(1.5, cell * 0.12));
	const gridW = $derived(cell * 10);
	const x0 = $derived((width - (gridW * 2 + GAP)) / 2);
	const gridH = $derived(cell * 10);
	const h = $derived(TOP + gridH + BOTTOM);
	const IDX = Array.from({ length: 100 }, (_, i) => i);
	/** square i: filled from the bottom row up, left to right */
	const at = (/** @type {number} */ i) => ({ col: i % 10, row: 9 - Math.floor(i / 10) });
	const billions = (/** @type {number} */ m) => `${fmt(m / 1000, 2)} billion people`;
</script>

<svg {width} height={h} role="img" aria-labelledby="d14-waffle">
	<desc id="d14-waffle">
		Out of 100 people, {n0} couldn’t afford a healthy diet in {a.year} and {n1} in {b.year}: {n0 -
			n1} fewer.
	</desc>
	{#each [{ d: a, n: n0, x: x0 }, { d: b, n: n1, x: x0 + gridW + GAP }] as g, k (k)}
		<g transform={`translate(${g.x},0)`}>
			<text x="0" y="20" class="year">{g.d.year}</text>
			<text x="0" y="44" class="count"><tspan class="big">{g.n}</tspan> in 100 can’t afford it</text
			>
			<g transform={`translate(0,${TOP})`}>
				{#each IDX as i (i)}
					{@const p = at(i)}
					<rect
						x={p.col * cell + pad / 2}
						y={p.row * cell + pad / 2}
						width={cell - pad}
						height={cell - pad}
						rx={Math.min(3, cell * 0.15)}
						class={i < g.n ? 'on' : 'off'}
					/>
				{/each}
			</g>
			<text x="0" y={TOP + gridH + 22} class="people">{billions(g.d.number)}</text>
		</g>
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
		font-size: 18px;
		font-weight: 600;
	}
	.count,
	.people {
		fill: var(--ink-soft);
		font-size: 14px;
	}
	.count .big {
		fill: var(--ink);
		font-family: var(--font-secondary);
		font-size: 20px;
		font-weight: 600;
	}
	.on {
		fill: var(--color-grapefruit);
	}
	.off {
		fill: rgb(243 239 230 / 0.12);
	}
</style>
