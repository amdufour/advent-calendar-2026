<script>
	// One year of the round Voronoi: renewables grouped (pistachio, outlined),
	// coal (base), other sources (grey). Cells are labelled when big enough.
	import { polygonCentroid } from 'd3-polygon';
	import { R } from './voronoi.js';
	import { COLORS, fmt } from './series.js';

	/** @type {{ cells: {key: string, value: number, polygon: [number, number][], group: boolean, child: boolean}[], size: number }} */
	const { cells, size } = $props();

	const k = $derived(size / (2 * R));
	// Cell outline with rounded corners: at each vertex, cut back along both edges (by up to
	// RADIUS px, never more than half an edge) and curve through the corner. Short edges, like
	// the many small ones along the circle, get almost no rounding, so the rim stays smooth.
	const RADIUS = 7;
	function path(poly) {
		const pts = poly.map(([x, y]) => [x * k, y * k]);
		const n = pts.length;
		const toward = (a, b, d) => {
			const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
			return [a[0] + ((b[0] - a[0]) * d) / len, a[1] + ((b[1] - a[1]) * d) / len];
		};
		const half = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]) / 2;
		let d = '';
		for (let i = 0; i < n; i++) {
			const prev = pts[(i - 1 + n) % n];
			const cur = pts[i];
			const next = pts[(i + 1) % n];
			const r = Math.min(RADIUS, half(prev, cur), half(cur, next));
			const a = toward(cur, prev, r);
			const b = toward(cur, next, r);
			d += `${i === 0 ? 'M' : 'L'}${a[0]},${a[1]}Q${cur[0]},${cur[1]} ${b[0]},${b[1]}`;
		}
		return d + 'Z';
	}

	const fill = (c) => (c.child || c.key === 'Renewables' ? COLORS.Renewables : COLORS[c.key]);

	// draw order: top-level cells (renewables cell is covered by its children), then children, then the group outline
	const top = $derived(cells.filter((c) => c.group));
	const kids = $derived(cells.filter((c) => c.child));
	const ren = $derived(top.find((c) => c.key === 'Renewables'));

	/** Width of a convex polygon along the horizontal line at y (or vertical at x). */
	function chord(poly, at, axis) {
		const [a, b] = axis === 'x' ? [0, 1] : [1, 0];
		let lo = Infinity;
		let hi = -Infinity;
		for (let i = 0; i < poly.length; i++) {
			const p = poly[i];
			const q = poly[(i + 1) % poly.length];
			if ((p[b] - at) * (q[b] - at) > 0 || p[b] === q[b]) continue;
			const v = p[a] + ((at - p[b]) / (q[b] - p[b])) * (q[a] - p[a]);
			lo = Math.min(lo, v);
			hi = Math.max(hi, v);
		}
		return hi > lo ? hi - lo : 0;
	}

	// Label a cell only where the text fits: name alone, or name + value on two lines
	const labels = $derived(
		[...top.filter((c) => c.key !== 'Renewables'), ...kids]
			.map((c) => {
				const poly = c.polygon.map(([x, y]) => [x * k, y * k]);
				const [x, y] = polygonCentroid(poly);
				const textW = c.key.length * 6.6 + 8;
				const wide = (dy) => Math.min(chord(poly, y - dy, 'x'), chord(poly, y + dy, 'x'));
				const tall = chord(poly, x, 'y');
				const value = wide(14) >= textW && tall >= 34;
				const show = value || (wide(7) >= textW && tall >= 18);
				return { c, x, y, show, value };
			})
			.filter((l) => l.show)
	);

	// Tooltip for cells whose value isn't written on them (too small for a full label)
	const fullyLabelled = $derived(new Set(labels.filter((l) => l.value).map((l) => l.c.key)));
	/** @type {{ c: any, x: number, y: number } | null} */
	let hover = $state(null);
	/** @type {HTMLElement | undefined} */
	let box = $state();

	function over(e, c) {
		if (fullyLabelled.has(c.key) || !box) {
			hover = null;
			return;
		}
		const r = box.getBoundingClientRect();
		hover = { c, x: e.clientX - r.left, y: e.clientY - r.top };
	}
</script>

<div class="relative" bind:this={box}>
	<svg
		viewBox={`${-size / 2 - 2} ${-size / 2 - 2} ${size + 4} ${size + 4}`}
		width={size + 4}
		height={size + 4}
		class="block max-w-full overflow-visible"
		role="img"
		aria-label="Share of world electricity by source, as areas of a circle"
	>
		<!-- the spaces between rounded cells are filled with the border colour: a disc behind
		     everything, and the renewables cell under its sources drawn in that colour too -->
		<circle r={size / 2} fill="var(--gap)" />
		{#each top as c (c.key)}
			<path
				d={path(c.polygon)}
				fill={c.key === 'Renewables' ? 'var(--gap)' : fill(c)}
				class="cell"
				class:hot={hover?.c.key === c.key}
				role="presentation"
				onpointermove={(e) => over(e, c)}
				onpointerdown={(e) => over(e, c)}
				onpointerleave={() => (hover = null)}
			/>
		{/each}
		{#each kids as c (c.key)}
			<path
				d={path(c.polygon)}
				fill={fill(c)}
				class="cell child"
				class:hot={hover?.c.key === c.key}
				role="presentation"
				onpointermove={(e) => over(e, c)}
				onpointerdown={(e) => over(e, c)}
				onpointerleave={() => (hover = null)}
			/>
		{/each}
		{#if ren}<path d={path(ren.polygon)} class="group" />{/if}

		{#each labels as l (l.c.key)}
			<text
				x={l.x}
				y={l.y}
				fill={l.c.key === 'Coal' ? 'var(--ink)' : 'var(--color-base)'}
				class="lbl"
				text-anchor="middle"
			>
				<tspan x={l.x} dy={l.value ? '-0.15em' : '0.35em'}>{l.c.key}</tspan>
				{#if l.value}<tspan x={l.x} dy="1.15em" class="val">{fmt(l.c.value)}</tspan>{/if}
			</text>
		{/each}
	</svg>
	{#if hover}
		<!-- opens towards the centre of the circle, so it never runs off the page edge -->
		{@const left = hover.x > (size + 4) / 2}
		{@const up = hover.y > (size + 4) / 2}
		<div
			class="tip"
			style:left={`${hover.x + (left ? -12 : 12)}px`}
			style:top={`${hover.y + (up ? -12 : 12)}px`}
			style:transform={`translate(${left ? '-100%' : '0'}, ${up ? '-100%' : '0'})`}
		>
			<span class="swatch" style:background={fill(hover.c)}></span>
			<span>
				<strong>{hover.c.key}</strong>
				<span class="val">{fmt(hover.c.value)}</span>
				{#if hover.c.child}<span class="sub">part of renewables</span>{/if}
			</span>
		</div>
	{/if}
</div>

<style>
	.cell {
		stroke: var(--gap);
		stroke-width: 4;
		stroke-linejoin: round;
	}
	.cell.child {
		stroke-width: 2.5;
	}
	.cell.hot {
		filter: brightness(1.08);
	}
	.tip {
		position: absolute;
		z-index: 1;
		display: flex;
		gap: 0.5rem;
		align-items: baseline;
		padding: 0.4rem 0.65rem;
		border-radius: 6px;
		border: 1px solid rgb(243 239 230 / 0.15);
		background: var(--panel);
		backdrop-filter: blur(4px);
		box-shadow: 0 4px 16px rgb(0 0 0 / 0.3);
		font-size: 13px;
		line-height: 1.5;
		color: var(--ink);
		white-space: nowrap;
		pointer-events: none;
	}
	.tip .val {
		margin-left: 0.4rem;
	}
	.tip .sub {
		display: block;
		font-size: 12px;
		color: var(--ink-soft);
	}
	.swatch {
		display: inline-block;
		width: 10px;
		height: 10px;
		border-radius: 50%;
		flex: none;
	}
	.group {
		fill: none;
		stroke: var(--ink);
		stroke-width: 4;
		stroke-linejoin: round;
	}
	.lbl {
		font-size: 11px;
		font-weight: 600;
		pointer-events: none;
	}
	.val {
		font-family: var(--font-secondary);
		font-weight: 400;
	}
</style>
