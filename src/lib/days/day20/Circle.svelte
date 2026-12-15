<script>
	// One country's electricity in one year: a circle, its area the country's demand, split as a
	// two-level Voronoi: fossil, nuclear and renewables (thick borders), then their sources in Dec 9's
	// shades (greys, a hatch, greens). Hovering shows the numbers.
	import { polygonCentroid } from 'd3-polygon';
	import { R } from './voronoi.js';
	import { GROUPS, fillOf, fmt } from './data.js';

	/** @typedef {import('./voronoi.js').Layout} Layout */
	/** @typedef {import('./data.js').Mix} Mix */
	/** @type {{layout: Layout, mix: Mix, name: string, year: number, size: number}} */
	let { layout, mix, name, year, size } = $props();

	const k = $derived(size / (2 * R));

	// ---- source labels, where they fit: the name, and its share under it when there's room ----
	/** a convex polygon's width along the horizontal line at y (or its height along x) */
	function chord(
		/** @type {number[][]} */ poly,
		/** @type {number} */ at,
		/** @type {'x' | 'y'} */ axis
	) {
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
	const ctx = document.createElement('canvas').getContext('2d');
	const textW = (/** @type {string} */ t, /** @type {string} */ font) => {
		if (!ctx) return t.length * 7;
		ctx.font = font;
		return ctx.measureText(t).width;
	};
	const NAME = "600 12px 'IBM Plex Sans', sans-serif";
	const VAL = "400 12px 'IBM Plex Mono', monospace";
	/** dark text on the light fills, light text on the dark ones (and on nuclear's hatch) */
	const LIGHT = ['Gas', 'Other fossil', 'Wind', 'Solar', 'Hydro'];
	const total = $derived(layout.parts.reduce((s, p) => s + p.value, 0));
	const labels = $derived(
		layout.parts
			.map((p) => {
				const poly = p.polygon.map(([x, y]) => [x * k, y * k]);
				const [x, y] = polygonCentroid(/** @type {[number, number][]} */ (poly));
				const share = `${fmt((100 * p.value) / total)}%`;
				const name =
					p.key === 'Other fossil' ? 'Other' : p.key === 'Other renewables' ? 'Other' : p.key;
				const wide = (/** @type {number} */ dy) =>
					Math.min(chord(poly, y - dy, 'x'), chord(poly, y + dy, 'x'));
				const tall = chord(poly, x, 'y');
				const pad = 8;
				const two = wide(14) >= Math.max(textW(name, NAME), textW(share, VAL)) + pad && tall >= 36;
				const one = wide(7) >= textW(name, NAME) + pad && tall >= 20;
				return {
					key: p.key,
					x,
					y,
					name,
					share,
					two,
					show: two || one,
					dark: LIGHT.includes(p.key)
				};
			})
			.filter((l) => l.show)
	);
	// outlines with rounded corners (as on Dec 1): cut back along both edges at each vertex and curve
	// through it; short edges, like the many along the rim, barely round
	/** @param {[number, number][]} poly @param {number} round */
	function path(poly, round) {
		const radius = Math.min(round, size / 14);
		const pts = poly.map(([x, y]) => [x * k, y * k]);
		const n = pts.length;
		/** @param {number[]} a @param {number[]} b @param {number} d */
		const toward = (a, b, d) => {
			const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
			return [a[0] + ((b[0] - a[0]) * d) / len, a[1] + ((b[1] - a[1]) * d) / len];
		};
		/** @param {number[]} a @param {number[]} b */
		const half = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]) / 2;
		let d = '';
		for (let i = 0; i < n; i++) {
			const prev = pts[(i - 1 + n) % n];
			const cur = pts[i];
			const next = pts[(i + 1) % n];
			const r = Math.min(radius, half(prev, cur), half(cur, next));
			const a = toward(cur, prev, r);
			const b = toward(cur, next, r);
			d += `${i === 0 ? 'M' : 'L'}${a[0]},${a[1]}Q${cur[0]},${cur[1]} ${b[0]},${b[1]}`;
		}
		return d + 'Z';
	}
	// thinner gaps in small circles, so the parts still show; the groups' borders twice as thick
	const gap = $derived(Math.max(0.6, Math.min(1.5, size / 80)));

	/** @type {HTMLElement | undefined} */
	let box = $state();
	let on = $state(false);
	// pointer in viewport coordinates, and the box's top-left corner
	let cx = $state(0);
	let cy = $state(0);
	let bx = $state(0);
	let by = $state(0);
	let tipW = $state(0);
	let tipH = $state(0);
	const over = (/** @type {PointerEvent} */ e) => {
		if (!box) return;
		const r = box.getBoundingClientRect();
		cx = e.clientX;
		cy = e.clientY;
		bx = r.left;
		by = r.top;
		on = true;
	};
	// Keep the tooltip on screen: right of / below the pointer, flipping to
	// the other side when it would overflow, then clamped to the viewport.
	const tip = $derived.by(() => {
		const M = 8;
		const O = 14;
		const vw = typeof window === 'undefined' ? 1e4 : document.documentElement.clientWidth;
		const vh = typeof window === 'undefined' ? 1e4 : window.innerHeight;
		let x = cx + O;
		if (x + tipW > vw - M) x = cx - O - tipW;
		x = Math.max(M, Math.min(x, vw - M - tipW));
		let y = cy + O;
		if (y + tipH > vh - M) y = cy - O - tipH;
		y = Math.max(M, Math.min(y, vh - M - tipH));
		return { x: x - bx, y: y - by };
	});
</script>

<div class="relative" bind:this={box} style:width="{size}px" style:height="{size}px">
	<svg
		viewBox="{-size / 2} {-size / 2} {size} {size}"
		width={size}
		height={size}
		class="block overflow-visible"
		role="img"
		aria-label="{name}, {year}: {fmt(mix.demand)} TWh used; {fmt(mix.fossil)}% fossil, {fmt(
			mix.nuclear
		)}% nuclear, {fmt(mix.renewables)}% renewables"
		onpointermove={over}
		onpointerdown={over}
		onpointerleave={() => (on = false)}
	>
		<circle r={size / 2} fill="var(--gap)" />
		{#each layout.parts as p (p.key)}
			<path d={path(p.polygon, 3)} fill={fillOf(p.key)} class="part" style:stroke-width={gap} />
		{/each}
		{#each layout.groups as g (g.key)}
			<path d={path(g.polygon, 5)} class="group" style:stroke-width={Math.max(2.5, gap * 3.5)} />
		{/each}
		{#if on}<circle r={size / 2 + 1.5} class="ring" />{/if}
		{#each labels as l (l.key)}
			<text x={l.x} y={l.y} text-anchor="middle" class="src" class:dark={l.dark}>
				<tspan x={l.x} dy={l.two ? '-0.2em' : '0.35em'}>{l.name}</tspan>
				{#if l.two}<tspan x={l.x} dy="1.2em" class="pct">{l.share}</tspan>{/if}
			</text>
		{/each}
	</svg>

	{#if on}
		<div
			class="tooltip"
			bind:offsetWidth={tipW}
			bind:offsetHeight={tipH}
			style:left="{tip.x}px"
			style:top="{tip.y}px"
		>
			<div class="tip-year">{name}, {year}</div>
			<div class="tip-stats">
				<span class="big">{fmt(mix.demand)}</span><span class="unit">TWh used</span>
			</div>
			<div class="tip-grid">
				{#each GROUPS as g (g.key)}
					<span class="swatch" class:hatch={!g.color} style:background={g.color}></span>
					<span>{g.name}</span>
					<span class="num"
						>{fmt(mix[/** @type {'fossil' | 'nuclear' | 'renewables'} */ (g.key)], 1)}%</span
					>
				{/each}
			</div>
		</div>
	{/if}
</div>

<style>
	.part {
		stroke: var(--gap);
		stroke-linejoin: round;
	}
	.group {
		fill: none;
		stroke: var(--gap);
		stroke-linejoin: round;
	}
	.src {
		fill: var(--ink);
		font-size: 12px;
		font-weight: 600;
		pointer-events: none;
	}
	.src.dark {
		fill: var(--color-base);
	}
	.src .pct {
		font-family: var(--font-secondary);
		font-weight: 400;
	}
	.ring {
		fill: none;
		stroke: var(--ink);
		stroke-width: 1.5;
	}
	.tooltip {
		position: absolute;
		z-index: 20;
		width: max-content;
		max-width: 240px;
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
	.tip-stats .unit {
		font-size: 12px;
		color: var(--ink-soft);
	}
	.tip-grid {
		display: grid;
		grid-template-columns: auto auto auto;
		align-items: center;
		gap: 2px 8px;
		margin-top: 4px;
		font-size: 12px;
	}
	.tip-grid .num {
		text-align: right;
		font-family: var(--font-secondary);
		font-variant-numeric: tabular-nums;
	}
	.swatch {
		display: inline-block;
		width: 10px;
		height: 10px;
		border-radius: 2px;
	}
	.swatch.hatch {
		background: repeating-linear-gradient(
			45deg,
			rgb(243 239 230 / 0.55) 0 1.4px,
			rgb(243 239 230 / 0.08) 1.4px 3.5px
		);
	}
</style>
