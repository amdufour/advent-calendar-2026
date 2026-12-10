<script>
	// 2021 to 2025, for each country: the change in the cost of a healthy diet (across, in %)
	// against the change in the share priced out (who can't afford one; up, in points): below
	// zero, fewer are. One circle per country, sized by the people priced out in 2025, teal when
	// that share fell, grapefruit when it didn't. The world in the ink, labelled; the five countries with
	// the most people unable to afford it named. Hover a circle for its figures.
	import { scaleLinear, scaleSqrt } from 'd3-scale';
	import { fmt, FROM, LAST } from './data.js';

	/** @typedef {import('./data.js').Move} Move */
	/** @type {{moves: Move[], world: Move, width: number, height: number}} */
	let { moves, world, width, height } = $props();

	const M = { top: 16, right: 16, bottom: 44, left: 48 };
	const x = $derived(
		scaleLinear()
			.domain([
				Math.min(0, ...[...moves, world].map(rise)),
				Math.max(0, ...[...moves, world].map(rise))
			])
			.nice()
			.range([M.left, width - M.right])
	);
	const all = $derived([...moves, world]);
	const y = $derived(
		scaleLinear()
			.domain([Math.min(0, ...all.map(drop)), Math.max(0, ...all.map(drop))])
			.nice()
			.range([height - M.bottom, M.top])
	);
	const r = $derived(
		scaleSqrt()
			.domain([0, Math.max(...moves.map((m) => m.n1 ?? 0))])
			.range([2.5, width >= 600 ? 22 : 14])
	);
	/** the circles' key: people priced out, millions */
	// (phones: two sizes, the small circles too close for three labels)
	const KEY = $derived(width >= 600 ? [500, 100, 10] : [500, 50]);
	const kr = $derived(r(KEY[0])); // the key's biggest circle
	const kx = $derived(M.left + 10 + kr); // its centre, across
	// the circles' shared bottom: bottom left on wide screens; phones, top left, clear of the
	// corner labels
	const ky = $derived(width >= 600 ? height - M.bottom - 10 : M.top + 48 + kr * 2);
	/** the biggest first, so the small ones sit on top */
	const bySize = $derived([...moves].sort((a, b) => (b.n1 ?? 0) - (a.n1 ?? 0)));
	const named = $derived(
		[...moves]
			.filter((m) => m.n1 != null)
			.sort((a, b) => (b.n1 ?? 0) - (a.n1 ?? 0))
			.slice(0, width >= 600 ? 5 : 2)
			.map((m) => m.name)
	);
	const fell = (/** @type {Move} */ m) => m.s1 < m.s0;
	/** how much dearer a healthy diet got since 2021, in % */
	function rise(/** @type {Move} */ m) {
		return (m.c1 / m.c0 - 1) * 100;
	}
	const cx = (/** @type {Move} */ m) => x(rise(m));
	/** the change in the share priced out, in points */
	function drop(/** @type {Move} */ m) {
		return m.s1 - m.s0;
	}
	const cy = (/** @type {Move} */ m) => y(drop(m));
	const rOf = (/** @type {Move} */ m) => (m === world ? 7 : r(m.n1 ?? 0));
	const pts = (/** @type {number} */ v) =>
		`${v > 0 ? '+' : v < 0 ? '−' : ''}${fmt(Math.abs(v), 1)} pts`;
	const signed = (/** @type {number} */ v) =>
		`${v > 0 ? '+' : v < 0 ? '−' : ''}${fmt(Math.abs(v))}%`;

	// ---- hover: the circle nearest the pointer ----
	/** @type {Move | null} */
	let hovered = $state.raw(null); // raw: compared with the moves themselves
	let tipW = $state(200);
	function move(/** @type {PointerEvent} */ e) {
		const r = /** @type {SVGElement} */ (e.currentTarget).getBoundingClientRect();
		const px = e.clientX - r.left;
		const py = e.clientY - r.top;
		let best = null;
		let bd = 24 * 24;
		for (const m of [...moves, world]) {
			// distance to the circle's edge, so big circles are easy to reach
			const d = Math.max(0, Math.hypot(cx(m) - px, cy(m) - py) - rOf(m)) ** 2;
			if (d < bd) {
				bd = d;
				best = m;
			}
		}
		hovered = best;
	}
	const pct = (/** @type {number} */ v) => `${fmt(v, 1)}%`;
	const usd = (/** @type {number} */ v) => `$${fmt(v, 2)}`;
</script>

<div class="relative">
	<svg {width} {height} role="img" aria-labelledby="d14-scatter">
		<desc id="d14-scatter">
			For {moves.length} countries, the cost of a healthy diet and the share who can’t afford it, {FROM}
			to {LAST}: {moves.filter((m) => m.c1 > m.c0 && fell(m)).length} cost more while the share fell.
		</desc>
		<g class="axis">
			{#each y.ticks(6) as k (k)}
				<line
					x1={M.left}
					x2={width - M.right}
					y1={y(k)}
					y2={y(k)}
					class={k === 0 ? 'zero' : 'grid'}
				/>
				<text x={M.left - 8} y={y(k)} dy="0.32em" text-anchor="end"
					>{k > 0 ? '+' : k < 0 ? '−' : ''}{Math.abs(k)}</text
				>
			{/each}
			{#each x.ticks(width >= 600 ? 7 : 4) as k (k)}
				<line
					x1={x(k)}
					x2={x(k)}
					y1={M.top}
					y2={height - M.bottom}
					class={k === 0 ? 'zero' : 'grid'}
				/>
				<text x={x(k)} y={height - M.bottom + 18} text-anchor="middle">{signed(k)}</text>
			{/each}
			<text x={width - M.right} y={height - 4} text-anchor="end" class="title"
				>Change in the cost of a healthy diet since {FROM} →</text
			>
			<text x={M.left} y={M.top - 4} class="title"
				>↑ Change in the share of people priced out, in points</text
			>
			<!-- what the two halves right of zero mean -->
			<text x={width - M.right - 6} y={M.top + 16} text-anchor="end" class="quad"
				>Costs more and more people are priced out</text
			>
			<text x={width - M.right - 6} y={height - M.bottom - 10} text-anchor="end" class="quad good"
				>Costs more yet fewer people are priced out</text
			>
		</g>
		<!-- the circles' key: nested circles sharing their bottom, in an empty corner -->
		<g class="size-key">
			<text x={M.left + 10} y={ky - kr * 2 - 10 - 2} class="key-title">Priced out in {LAST}</text>
			{#each KEY as v, k (v)}
				<circle cx={kx} cy={ky - r(v)} r={r(v)} />
				<line x1={kx} x2={kx + kr + 8} y1={ky - r(v) * 2} y2={ky - r(v) * 2} />
				<text x={kx + kr + 12} y={ky - r(v) * 2} dy="0.34em">{v}{k === 0 ? ' million' : ''}</text>
			{/each}
		</g>
		{#each bySize as m (m.name)}
			<circle
				cx={cx(m)}
				cy={cy(m)}
				r={rOf(m)}
				fill={fell(m) ? 'var(--color-teal)' : 'var(--color-grapefruit)'}
				class="dot"
				class:dim={hovered && hovered !== m}
				class:on={hovered === m}
			/>
		{/each}
		{#each moves.filter((m) => named.includes(m.name)) as m (m.name)}
			<text x={cx(m) + rOf(m) + 4} y={cy(m)} dy="0.34em" class="name">{m.name}</text>
		{/each}
		<circle cx={cx(world)} cy={cy(world)} r="7" class="dot world" />
		<text x={cx(world) - 12} y={cy(world)} dy="0.34em" text-anchor="end" class="name strong"
			>World</text
		>
		<rect
			x="0"
			y="0"
			{width}
			{height}
			fill="transparent"
			role="presentation"
			onpointermove={move}
			onpointerdown={move}
			onpointerleave={(e) => e.pointerType !== 'touch' && (hovered = null)}
		/>
	</svg>
	{#if hovered}
		{@const flip = cx(hovered) > width * 0.6}
		<!-- beside the circle, kept inside the chart's width -->
		{@const raw = flip ? cx(hovered) - 14 - tipW : cx(hovered) + 14}
		<div
			class="tooltip"
			bind:offsetWidth={tipW}
			style:left="{Math.max(0, Math.min(raw, width - tipW))}px"
			style:top="{Math.max(0, cy(hovered) - 30)}px"
		>
			<div class="font-semibold">{hovered.name}</div>
			<div>
				<span class="soft">Cost</span>
				{usd(hovered.c0)} → <strong>{usd(hovered.c1)}</strong>
				({signed(rise(hovered))})
			</div>
			<div>
				<span class="soft">Priced out</span>
				{pct(hovered.s0)} → <strong>{pct(hovered.s1)}</strong>
				({pts(drop(hovered))})
			</div>
			{#if hovered.n1 != null && hovered !== world}
				<div class="soft">
					{fmt(hovered.n1, hovered.n1 < 10 ? 1 : 0)} million priced out in {LAST}
				</div>
			{/if}
		</div>
	{/if}
</div>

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
	.axis .title {
		font-family: var(--font-body);
		font-size: 13px;
	}
	.axis .zero {
		stroke: rgb(243 239 230 / 0.45);
	}
	.axis .grid {
		stroke: rgb(243 239 230 / 0.1);
	}
	.size-key circle {
		fill: none;
		stroke: var(--ink-soft);
		stroke-width: 1;
	}
	.size-key line {
		stroke: var(--ink-soft);
		stroke-width: 0.8;
		stroke-dasharray: 2 2;
	}
	.size-key text {
		fill: var(--ink-soft);
		font-family: var(--font-secondary);
		font-size: 12px;
	}
	.size-key .key-title {
		fill: var(--ink);
		font-family: var(--font-body);
		font-size: 13px;
	}
	.dot {
		opacity: 0.85;
		stroke: var(--gap);
		stroke-width: 1;
		transition: opacity 0.15s;
	}
	.dot.dim {
		opacity: 0.3;
	}
	.dot.on {
		opacity: 1;
		stroke: var(--ink);
		stroke-width: 2;
	}
	.axis .quad {
		fill: var(--color-grapefruit);
		font-family: var(--font-body);
		font-size: 13px;
	}
	.axis .quad.good {
		fill: var(--color-teal);
	}
	.dot.world {
		fill: var(--ink);
		opacity: 1;
		stroke-width: 2;
	}
	.name {
		fill: var(--ink);
		font-size: 12px;
		paint-order: stroke;
		stroke: var(--gap);
		stroke-width: 3px;
		stroke-linejoin: round;
		pointer-events: none;
	}
	.strong {
		font-size: 13px;
		font-weight: 700;
	}
	.tooltip {
		position: absolute;
		z-index: 20;
		width: max-content;
		padding: 8px 12px;
		border-radius: 8px;
		font-size: 13px;
		line-height: 1.5;
		pointer-events: none;
		color: var(--ink);
		background: var(--panel);
		backdrop-filter: blur(6px);
		box-shadow: 0 4px 18px rgb(0 0 0 / 0.35);
	}
	.soft {
		color: var(--ink-soft);
	}
</style>
