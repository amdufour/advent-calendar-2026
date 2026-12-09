<script>
	// The International Seabed Authority's exploration contracts, by sponsoring state: one
	// nodule per contract, drawn by the state's treaty status (as the map's hexagons). The
	// Interoceanmetal consortium's contract is shared by six states: a ring marks it in each.
	// Two layouts: `horizontal` (desktop), a column per state growing up, most contracts on the
	// left, names below; otherwise (phones) a row per state.
	import { statusOf } from './data.js';

	/**
	 * @type {{
	 *   sponsors: ReturnType<typeof import('./data.js').sponsors>,
	 *   width: number,
	 *   horizontal?: boolean
	 * }}
	 */
	let { sponsors, width, horizontal = false } = $props();
	const uid = $props.id();

	const small = $derived(width < 480);
	// rows
	const ROW = $derived(small ? 13 : 24);
	const LABEL = $derived(small ? 86 : 110);
	// columns: as wide as the space allows, the nodules as big as fit in them
	const COL = $derived(width / sponsors.length);
	const most = $derived(Math.max(...sponsors.map((s) => s.contracts.length)));
	const TOP = 24; // the counts, above the columns
	const NAMES = 40; // the names, below (two lines at most)
	const R = $derived(horizontal ? Math.min(16, COL * 0.34) : small ? 4.6 : 8);
	const STEP = $derived(horizontal ? R * 2.15 : small ? 12 : 21);
	const base = $derived(TOP + most * STEP);
	const height = $derived(horizontal ? base + NAMES : sponsors.length * ROW + 4);
	const nodule = (/** @type {number} */ cx, /** @type {number} */ cy) =>
		`M${cx - R},${cy} Q${cx - R},${cy - R * 0.9} ${cx - 1},${cy - R * 0.85} Q${cx + R},${cy - R} ${cx + R},${cy + 0.5} Q${cx + R * 0.8},${cy + R * 0.9} ${cx},${cy + R * 0.8} Q${cx - R * 0.95},${cy + R * 0.85} ${cx - R},${cy} Z`;
</script>

<svg {width} {height} class="block" class:small role="img" aria-labelledby={`${uid}-desc`}>
	<desc id={`${uid}-desc`}>
		Seabed exploration contracts by sponsoring state: {sponsors
			.map((s) => `${s.name} ${s.contracts.length} (${statusOf(s.status).short})`)
			.join(', ')}.
	</desc>
	<defs>
		<pattern
			id={`${uid}-hatch`}
			patternUnits="userSpaceOnUse"
			width="4"
			height="4"
			patternTransform="rotate(45)"
		>
			<rect width="4" height="4" fill="var(--color-teal)" fill-opacity="0.12" />
			<line x1="0" y1="0" x2="0" y2="4" stroke="var(--color-teal)" stroke-width="2.2" />
		</pattern>
	</defs>
	{#if horizontal}
		{#each sponsors as s, i (s.name)}
			{@const cx = (i + 0.5) * COL}
			{@const fill = statusOf(s.status).fill}
			<g class="row" style:--d={`${i * 40}ms`}>
				{#each s.contracts as c, j (c.contract.no)}
					{@const cy = base - R - j * STEP}
					<path
						d={nodule(cx, cy)}
						class="nodule {fill}"
						fill={fill === 'hatch' ? `url(#${uid}-hatch)` : null}
					/>
					{#if c.shared}
						<circle {cx} {cy} r={R + 3} class="shared" />
					{/if}
				{/each}
				<text x={cx} y={base - s.contracts.length * STEP - 8} text-anchor="middle" class="count"
					>{s.contracts.length}</text
				>
				<foreignObject x={i * COL} y={base + 6} width={COL} height={NAMES - 6}>
					<p class="col-name">{s.name}</p>
				</foreignObject>
			</g>
		{/each}
	{:else}
		{#each sponsors as s, i (s.name)}
			{@const y = i * ROW + ROW / 2 + 2}
			{@const fill = statusOf(s.status).fill}
			<g class="row" style:--d={`${i * 40}ms`}>
				<text x={LABEL - 10} {y} dy="0.32em" text-anchor="end" class="name">{s.name}</text>
				{#each s.contracts as c, j (c.contract.no)}
					{@const cx = LABEL + R + j * STEP}
					<path
						d={nodule(cx, y)}
						class="nodule {fill}"
						fill={fill === 'hatch' ? `url(#${uid}-hatch)` : null}
					/>
					{#if c.shared}
						<circle {cx} cy={y} r={R + 2.6} class="shared" />
					{/if}
				{/each}
				<text x={LABEL + R + s.contracts.length * STEP + 2} {y} dy="0.32em" class="count"
					>{s.contracts.length}</text
				>
			</g>
		{/each}
	{/if}
</svg>

<style>
	.name {
		fill: var(--ink);
		font-size: 13px;
	}
	.col-name {
		margin: 0;
		padding: 0 2px;
		font-size: 12px;
		line-height: 1.2;
		text-align: center;
		color: var(--ink);
	}
	.small .name {
		font-size: 12px;
	}
	.count {
		fill: var(--ink-soft);
		font-family: var(--font-secondary);
		font-size: 12px;
	}
	.nodule {
		stroke-linejoin: round;
	}
	.nodule.solid {
		fill: var(--color-teal);
		fill-opacity: 0.9;
	}
	.nodule.open {
		fill: transparent;
		stroke: var(--color-teal);
		stroke-width: 1.6;
	}
	.nodule.grey {
		fill: var(--color-grey-darker);
	}
	.nodule.dashed {
		fill: transparent;
		stroke: var(--color-grey-darker);
		stroke-width: 1.4;
		stroke-dasharray: 2 2;
	}
	.shared {
		fill: none;
		stroke: var(--ink);
		stroke-width: 1;
		stroke-dasharray: 2 1.6;
		opacity: 0.8;
	}
	@media (prefers-reduced-motion: no-preference) {
		.row {
			animation: rise 0.4s ease-out var(--d) both;
		}
	}
	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(6px);
		}
	}
</style>
