<script>
	// The Cerrado's 1,433 municipalities, coloured by the share of their Cerrado area cleared in the
	// period the slider picks, under the states' borders. The shapes come projected, as SVG paths
	// in a 1000-unit-wide frame (scripts/build-day18.mjs); the frame scales to the width given.
	// Hovering a municipality shows its numbers and highlights its state, here and in the slope
	// chart (shared `hover`); a state hovered there dims the others here.
	import { colorOf, fmt, periodLong, EASE_MS } from './data.js';

	/** @typedef {import('./data.js').Data} Data */
	/** @typedef {import('./data.js').Muni} Muni */
	/** @type {{data: Data, at: number, width: number, hover?: string | null}} */
	let { data, at, width, hover = $bindable(null) } = $props();

	const [W, H] = $derived(data.size);
	const k = $derived(width / W);
	const height = $derived(Math.round(H * k));
	const pct = (/** @type {Muni} */ m) => (m.km2 > 0 ? (100 * m.v[at]) / m.km2 : 0);

	// the bigger states get a name on the map
	const LABELLED = ['MA', 'PI', 'TO', 'BA', 'MT', 'GO', 'MG', 'MS', 'SP'];

	/** @type {Muni | null} */
	let onMuni = $state.raw(null);
	let px = $state(0);
	let py = $state(0);
	const move = (/** @type {PointerEvent} */ e) => {
		const t = /** @type {Element} */ (e.target);
		const i = t.getAttribute?.('data-i');
		const box = /** @type {Element} */ (e.currentTarget).getBoundingClientRect();
		px = e.clientX - box.left;
		py = e.clientY - box.top;
		if (i === null || i === undefined) {
			onMuni = null;
			return;
		}
		onMuni = data.munis[+i];
		hover = onMuni.uf;
	};
	const leave = () => {
		onMuni = null;
		hover = null;
	};

	let tipW = $state(220);
	let tipH = $state(90);
	const tipLeft = $derived(
		Math.max(0, Math.min(width - tipW, px > width / 2 ? px - tipW - 14 : px + 14))
	);
	const tipTop = $derived(Math.max(0, Math.min(height - tipH, py - tipH / 2)));
	const stateName = (/** @type {string} */ uf) => data.states.find((s) => s.uf === uf)?.name ?? uf;
</script>

<div class="relative" style:height="{height}px" style:--ease="{EASE_MS}ms">
	<svg
		{width}
		{height}
		viewBox="0 0 {W} {H}"
		class="block"
		role="img"
		aria-label="Map of the Cerrado's municipalities, coloured by the share of their area cleared in {periodLong(
			data.periods[at]
		)}"
		onpointermove={move}
		onpointerleave={leave}
	>
		<g class="munis" class:dim={hover !== null}>
			{#each data.munis as m, i (m.id)}
				{@const c = colorOf(pct(m))}
				<path
					d={m.d}
					data-i={i}
					style:fill={c}
					style:stroke={c}
					class:on={hover === m.uf}
					class:picked={onMuni === m}
				/>
			{/each}
		</g>
		<g class="states">
			{#each data.states as s (s.uf)}
				<path d={s.d} class:on={hover === s.uf} />
			{/each}
		</g>
		<path d={data.biome.d} class="biome" />
		{#if onMuni}
			<path d={onMuni.d} class="muni-ring" />
		{/if}
	</svg>

	<!-- state names, in screen pixels so they keep their size -->
	<svg {width} {height} class="pointer-events-none absolute inset-0 block" aria-hidden="true">
		{#each data.states.filter((s) => LABELLED.includes(s.uf)) as s (s.uf)}
			<text
				x={s.label[0] * k}
				y={s.label[1] * k}
				text-anchor="middle"
				dy="0.32em"
				class="state-name"
				class:on={hover === s.uf}
				class:off={hover !== null && hover !== s.uf}>{s.name}</text
			>
		{/each}
	</svg>

	{#if onMuni}
		<div
			class="tooltip"
			bind:offsetWidth={tipW}
			bind:offsetHeight={tipH}
			style="left: {tipLeft}px; top: {tipTop}px"
		>
			<div class="tip-year">{onMuni.name}, {stateName(onMuni.uf)}</div>
			<div class="tip-stats">
				<span class="big">{fmt(onMuni.v[at], onMuni.v[at] < 10 ? 1 : 0)}</span><span class="unit"
					>km² cleared</span
				>
			</div>
			<div class="tip-note">
				{fmt(pct(onMuni), pct(onMuni) < 1 ? 2 : 1)}% of its Cerrado area, in {periodLong(
					data.periods[at]
				)}
			</div>
		</div>
	{/if}
</div>

<style>
	.munis path {
		stroke-width: 0.6px;
		vector-effect: non-scaling-stroke;
		transition:
			fill var(--ease) ease-out,
			stroke var(--ease) ease-out,
			opacity 0.2s;
	}
	.munis.dim path:not(.on) {
		opacity: 0.3;
	}
	.states path {
		fill: none;
		stroke: rgb(243 239 230 / 0.45);
		stroke-width: 0.8px;
		vector-effect: non-scaling-stroke;
		stroke-linejoin: round;
		pointer-events: none;
	}
	.states path.on {
		stroke: var(--ink);
		stroke-width: 2px;
	}
	.biome {
		fill: none;
		stroke: rgb(243 239 230 / 0.3);
		stroke-width: 1px;
		vector-effect: non-scaling-stroke;
		pointer-events: none;
	}
	.muni-ring {
		fill: none;
		stroke: var(--ink);
		stroke-width: 1.5px;
		vector-effect: non-scaling-stroke;
		pointer-events: none;
	}
	.state-name {
		fill: var(--ink);
		font-size: 12px;
		font-weight: 600;
		paint-order: stroke;
		stroke: var(--gap);
		stroke-width: 3px;
		stroke-linejoin: round;
		transition: opacity 0.2s;
	}
	.state-name.off {
		opacity: 0.35;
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
