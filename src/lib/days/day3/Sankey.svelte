<script>
	// Sankey of countries' trachoma status, one column per WHO table. Time runs left to right
	// (`vertical`: top to bottom, for narrow screens). The layout works in "main" (time) and
	// "cross" (countries) coordinates, turned into x/y by `pt`, so both directions share it.
	// Columns sit on a time scale, at the date of each table. WHO's 2030 goal is a bar at
	// the end, with no flows into it: there's no data yet.
	import { scaleLinear } from 'd3-scale';
	import { STATUSES, STATUS, COLUMNS, GOAL_YEAR, byContinent } from './data.js';

	/**
	 * @type {{
	 *   data: ReturnType<typeof import('./data.js').sankeyData>,
	 *   width: number,
	 *   height: number,
	 *   vertical?: boolean
	 * }}
	 */
	let { data, width, height, vertical = false } = $props();
	const uid = $props.id();

	const NODE = 14; // node thickness, along time
	const M = $derived(
		vertical
			? { top: 14, right: 10, bottom: 10, left: 46 }
			: { top: 34, right: 10, bottom: 6, left: 0 }
	);
	const GAP = $derived(vertical ? 7 : 10); // between nodes of a column
	const cols = COLUMNS.length;
	const FIRST_YEAR = Math.floor(COLUMNS[0].date);
	const YEARS = Array.from({ length: GOAL_YEAR - FIRST_YEAR + 1 }, (_, i) => FIRST_YEAR + i);
	const BAR = 6; // the goal bar's thickness
	const mainLen = $derived(vertical ? height - M.top - M.bottom : width - M.left - M.right);
	const crossLen = $derived(vertical ? width - M.left - M.right : height - M.top - M.bottom);
	const main0 = $derived(vertical ? M.top : M.left);
	const cross0 = $derived(vertical ? M.left : M.top);
	/** (main, cross) → [x, y] */
	const pt = (m, c) => (vertical ? [c, m] : [m, c]);
	// time → main position; the goal bar ends the axis
	const t = $derived(
		scaleLinear()
			// starts at the first column, its node flush with the edge
			.domain([COLUMNS[0].date, GOAL_YEAR])
			.range([main0 + NODE / 2, main0 + mainLen - BAR / 2])
	);
	// the goal bar, and its label's anchor on the near side of it
	const goalBar = $derived([...pt(t(GOAL_YEAR) - BAR / 2, cross0), ...pt(BAR, crossLen)]);
	const gm = $derived(t(GOAL_YEAR) - BAR / 2 - 14);
	// left to right, the label gets the room between the last column's counts and the bar
	const goalRoom = $derived(gm - (colPos(COLUMNS.length - 1) + NODE + 36));
	// the last mid-year label is dropped when it would run into the goal year's
	const crowded = (year) =>
		year === GOAL_YEAR - 1 && t(GOAL_YEAR) - t(year + 0.5) < (vertical ? 16 : 44);
	// a node's count sits after it, or before it when the next column is too close
	const countBefore = (n) =>
		!vertical &&
		n.col < COLUMNS.length - 1 &&
		colPos(n.col + 1) - (n.m + NODE) < 30 &&
		(n.col === 0 || n.m - (colPos(n.col - 1) + NODE) > 30);
	/** where a column's node starts: centred on its date */
	const colPos = (col) => t(COLUMNS[col].date) - NODE / 2;

	const order = (key) => STATUSES.findIndex((s) => s.key === key);

	const layout = $derived.by(() => {
		const { nodes, links, total } = data;
		const most = Math.max(
			...Array.from({ length: cols }, (_, col) => nodes.filter((n) => n.col === col).length)
		);
		const k = (crossLen - GAP * (most - 1)) / total; // cross size of one country

		// nodes: stacked top to bottom in status order
		/** @type {Record<string, any>} */
		const placed = {};
		for (let col = 0; col < cols; col++) {
			let c = cross0;
			for (const n of nodes.filter((n) => n.col === col)) {
				const size = n.countries.length * k;
				placed[`${col}:${n.status}`] = {
					...n,
					m: colPos(col),
					c0: c,
					c1: c + size,
					out: c,
					in: c
				};
				c += size + GAP;
			}
		}

		// links: leave a node in the order of their targets, enter in the order of their sources
		const bands = links.map((l) => ({ ...l, size: l.countries.length * k }));
		for (const b of [...bands].sort((p, q) => order(p.to) - order(q.to))) {
			const s = placed[`${b.col}:${b.from}`];
			b.s0 = s.out;
			s.out += b.size;
		}
		for (const b of [...bands].sort((p, q) => order(p.from) - order(q.from))) {
			const t = placed[`${b.col + 1}:${b.to}`];
			b.t0 = t.in;
			t.in += b.size;
		}
		return { nodes: Object.values(placed), bands, k };
	});

	/** a band from (m0, s0..s0+size) to (m1, t0..t0+size), as a filled ribbon */
	function ribbon(b) {
		const m0 = colPos(b.col) + NODE;
		const m1 = colPos(b.col + 1);
		const mid = (m0 + m1) / 2;
		const [s0, s1, t0, t1] = [b.s0, b.s0 + b.size, b.t0, b.t0 + b.size];
		const p = (m, c) => pt(m, c).join(',');
		return `M${p(m0, s0)}C${p(mid, s0)} ${p(mid, t0)} ${p(m1, t0)}L${p(m1, t1)}C${p(mid, t1)} ${p(mid, s1)} ${p(m0, s1)}Z`;
	}

	// hover: a link, or a node and the links through it
	// On touch, a tap shows the tooltip until the next tap elsewhere (a lifted finger
	// "leaves" at once, so leaving only clears it for a mouse or pen).
	/** @type {{kind: 'link' | 'node', item: any, x: number, y: number, top: number, bottom: number} | null} */
	let hover = $state.raw(null); // raw: hover.item is compared with layout objects
	/** @type {HTMLElement | undefined} */
	let box = $state();
	function over(e, kind, item) {
		if (!box || hover?.item === item) return; // keep the first pointer position per item
		const r = box.getBoundingClientRect();
		// the screen, in chart coordinates, so the tooltip shows where it can be seen
		const top = -r.top;
		const bottom = window.innerHeight - r.top;
		hover = { kind, item, x: e.clientX - r.left, y: e.clientY - r.top, top, bottom };
	}
	function leave(e) {
		if (e.pointerType !== 'touch') hover = null;
	}
	/** a tap (or click) outside the flows and nodes closes the tooltip */
	function outside(e) {
		if (hover && !(e.target instanceof Element && e.target.closest('[data-hit]'))) hover = null;
	}
	const lit = (b) =>
		!hover ||
		(hover.kind === 'link'
			? hover.item === b
			: (b.col === hover.item.col && b.from === hover.item.status) ||
				(b.col + 1 === hover.item.col && b.to === hover.item.status));
	const nodeLit = (n) =>
		!hover ||
		(hover.kind === 'node'
			? hover.item === n
			: (n.col === hover.item.col && n.status === hover.item.from) ||
				(n.col === hover.item.col + 1 && n.status === hover.item.to));

	// Tooltip placement: beside the highlighted shapes, never on them.
	let tipW = $state(0);
	let tipH = $state(0);
	const PAD = 10;
	/** cross extent [top, bottom] of a band at main position m (null outside it): its edges
	 * are cubic Béziers, solved for m by bisection */
	function bandAt(b, m) {
		const m0 = colPos(b.col) + NODE;
		const m1 = colPos(b.col + 1);
		if (m < m0 || m > m1) return null;
		const u = (m - m0) / (m1 - m0);
		let lo = 0;
		let hi = 1;
		for (let i = 0; i < 20; i++) {
			const tt = (lo + hi) / 2;
			const x = 1.5 * tt * (1 - tt) + tt ** 3; // main position along the curve, 0..1
			if (x < u) lo = tt;
			else hi = tt;
		}
		const e = 3 * lo ** 2 - 2 * lo ** 3; // cross easing along the curve
		const top = b.s0 + (b.t0 - b.s0) * e;
		return [top, top + b.size];
	}
	// Searched over the whole chart once per hovered item (the tooltip then stays put): the
	// spot that covers the least of the lit shapes, then the closest to the pointer.
	const tip = $derived.by(() => {
		if (!hover || !tipW || !tipH) return null;
		const bands = layout.bands.filter(lit);
		const nodes = layout.nodes.filter(nodeLit);
		const [mainMax, crossMax] = vertical ? [height, width] : [width, height];
		const [L, C] = vertical ? [tipH, tipW] : [tipW, tipH]; // tooltip size along main, across
		const [pm, pc] = vertical ? [hover.y, hover.x] : [hover.x, hover.y];
		// what's lit, every STEP px along time: [top, bottom] intervals across
		const STEP = 8;
		const lanes = [];
		for (let m = 0; m <= mainMax; m += STEP) {
			const spans = [];
			for (const b of bands) {
				const e = bandAt(b, m);
				if (e) spans.push(e);
			}
			for (const n of nodes) if (m >= n.m - 2 && m <= n.m + NODE + 2) spans.push([n.c0, n.c1]);
			lanes.push(spans);
		}
		let best = null;
		// screen-vertical range the tooltip may use: what's on screen (past the chart's edges
		// if need be, at a cost), or the whole chart if the tooltip is taller than the screen
		const fits = hover.bottom - hover.top >= tipH;
		const [y0, y1] = fits ? [hover.top, hover.bottom] : [0, height];
		const [m0, m1] = vertical ? [y0, y1] : [0, mainMax];
		const [c0, c1] = vertical ? [0, crossMax] : [y0, y1];
		for (let m = m0; m + L <= m1; m += 12) {
			for (let c = c0; c + C <= c1; c += 8) {
				let covered = 0;
				for (
					let i = Math.max(0, Math.floor(m / STEP));
					i * STEP <= m + L && i < lanes.length;
					i++
				) {
					for (const [t, bt] of lanes[i])
						covered += Math.max(0, Math.min(bt, c + C + PAD) - Math.max(t, c - PAD));
				}
				const dm = Math.max(m - pm, 0, pm - m - L);
				const dc = Math.max(c - pc, 0, pc - c - C);
				const [s0, s1] = vertical ? [m, m + L] : [c, c + C]; // its screen-vertical span
				const outside = Math.max(0, -s0) + Math.max(0, s1 - height);
				const score = covered * 1000 + outside * 20 + Math.hypot(dm, dc);
				if (!best || score < best.score) best = { score, m, c };
			}
		}
		if (!best) return { x: 0, y: 0 };
		const [x, y] = pt(best.m, best.c);
		return { x, y };
	});

	const plural = (n) => `${n} ${n === 1 ? 'country' : 'countries'}`;
</script>

<svelte:window onpointerdown={outside} />

<div class="relative" bind:this={box}>
	<svg
		{width}
		{height}
		class="block overflow-visible"
		role="img"
		aria-label="Sankey diagram of countries' trachoma status in WHO's tables from 2017 to 2026, ahead of WHO's 2030 goal of elimination everywhere"
	>
		<defs>
			{#each layout.bands as b, i (i)}
				{@const [x1, y1] = pt(colPos(b.col) + NODE, 0)}
				{@const [x2, y2] = pt(colPos(b.col + 1), 0)}
				<linearGradient id={`${uid}-g${i}`} gradientUnits="userSpaceOnUse" {x1} {y1} {x2} {y2}>
					<stop offset="0" style:stop-color={STATUS[b.from].color} />
					<stop offset="1" style:stop-color={STATUS[b.to].color} />
				</linearGradient>
			{/each}
		</defs>

		<!-- time axis: ticks at the start of each year, labels mid-year (the goal year's at its bar) -->
		{#each YEARS as year (year)}
			{@const goal = year === GOAL_YEAR}
			{@const [x1, y1] = pt(t(year), cross0 - 8)}
			{@const [x2, y2] = pt(t(year), cross0 - 3)}
			{@const [x, y] = pt(t(goal ? year : year + 0.5), cross0 - (vertical ? 10 : 18))}
			{#if !goal && year >= COLUMNS[0].date}<line {x1} {y1} {x2} {y2} class="tick" />{/if}
			<text
				class:hidden={crowded(year)}
				{x}
				{y}
				class="year"
				class:goal
				text-anchor={vertical ? 'end' : 'middle'}
				dominant-baseline="middle">{year}</text
			>
		{/each}

		<!-- WHO's goal: a bar across the whole axis at 2030 -->
		<rect
			x={goalBar[0]}
			y={goalBar[1]}
			width={goalBar[2]}
			height={goalBar[3]}
			rx="3"
			fill="var(--color-pistachio)"
			class="goal-bar"
		/>

		<!-- links -->
		{#each layout.bands as b, i (i)}
			<path
				d={ribbon(b)}
				class="link"
				class:green={b.to === 'validated'}
				class:on={hover?.kind === 'node' && lit(b)}
				class:dim={!lit(b)}
				fill={`url(#${uid}-g${i})`}
				role="presentation"
				onpointermove={(e) => over(e, 'link', b)}
				onpointerdown={(e) => over(e, 'link', b)}
				onpointerleave={leave}
				data-hit
			/>
		{/each}

		<!-- nodes -->
		{#each layout.nodes as n (`${n.col}:${n.status}`)}
			{@const [x, y] = pt(n.m, n.c0)}
			{@const [w, h] = pt(NODE, n.c1 - n.c0)}
			{@const before = countBefore(n)}
			{@const [lx, ly] = pt(before ? n.m - 5 : n.m + NODE + (vertical ? 11 : 5), (n.c0 + n.c1) / 2)}
			<rect
				{x}
				{y}
				width={w}
				height={h}
				rx="3"
				fill={STATUS[n.status].color}
				class="node"
				class:green={n.status === 'validated'}
				class:dim={!nodeLit(n)}
			/>
			<!-- a bigger hit target than the node itself -->
			<rect
				x={x - (vertical ? 0 : 4)}
				y={y - (vertical ? 4 : 0)}
				width={w + (vertical ? 0 : 8)}
				height={h + (vertical ? 8 : 0)}
				fill="transparent"
				role="presentation"
				onpointermove={(e) => over(e, 'node', n)}
				onpointerdown={(e) => over(e, 'node', n)}
				onpointerleave={leave}
				data-hit
			/>
			<text
				x={lx}
				y={ly}
				class="count"
				class:strong={n.status === 'validated'}
				text-anchor={vertical ? 'middle' : before ? 'end' : 'start'}
				dominant-baseline="middle">{n.countries.length}</text
			>
		{/each}
	</svg>

	<!-- the goal's label, on the near side of its bar -->
	<p
		class="goal-label"
		style:left={vertical ? `${cross0 + crossLen / 2}px` : `${gm}px`}
		style:top={vertical ? `${gm}px` : `${cross0 + crossLen / 2}px`}
		style:transform={vertical ? 'translate(-50%, -100%)' : 'translate(-100%, -50%)'}
		style:text-align={vertical ? 'center' : 'right'}
		style:max-width={vertical ? null : `${Math.min(210, Math.max(110, goalRoom))}px`}
	>
		WHO’s goal is to eliminate trachoma as a public health problem by <strong>{GOAL_YEAR}</strong>
	</p>

	<!-- the count as a pill in the status colour (like the page intro), then names by continent -->
	{#snippet countries(/** @type {string[]} */ names, /** @type {string} */ color)}
		<p class="count-line">
			<span class="pill" style:background={color}>{plural(names.length)}</span>
		</p>
		{#each byContinent(names) as [continent, list] (continent)}
			<p class="names"><strong>{continent}</strong> {list.join(', ')}</p>
		{/each}
	{/snippet}

	{#if hover}
		<div
			class="tooltip"
			style:left={`${tip?.x ?? 0}px`}
			style:top={`${tip?.y ?? 0}px`}
			style:visibility={tip ? 'visible' : 'hidden'}
			bind:offsetWidth={tipW}
			bind:offsetHeight={tipH}
		>
			{#if hover.kind === 'link'}
				{@const b = hover.item}
				<h3 class="mb-2">
					{b.from === b.to
						? STATUS[b.from].label
						: `${STATUS[b.from].label} → ${STATUS[b.to].label}`}
				</h3>
				<p class="sub">{COLUMNS[b.col].long} → {COLUMNS[b.col + 1].long}</p>
				{@render countries(b.countries, STATUS[b.to].color)}
			{:else}
				{@const n = hover.item}
				<h3 class="mb-2">{STATUS[n.status].label}</h3>
				<p class="sub">{COLUMNS[n.col].long}</p>
				{@render countries(n.countries, STATUS[n.status].color)}
			{/if}
		</div>
	{/if}
</div>

<style>
	.year {
		font-family: var(--font-secondary);
		font-size: 13px;
		fill: var(--ink-soft);
	}
	.year.goal {
		fill: var(--color-pistachio);
		font-weight: 700;
	}
	/* flows into "validated" stand out; the rest stay in the background */
	.link {
		fill-opacity: 0.2;
		transition: fill-opacity 0.15s;
	}
	.link.green {
		fill-opacity: 0.7;
	}
	.link.dim {
		fill-opacity: 0.08;
	}
	/* the flows through a hovered node, and the flow under the pointer */
	.link.on,
	.link:not(.dim):hover {
		fill-opacity: 0.7;
	}
	.node {
		opacity: 0.85;
		transition: opacity 0.15s;
	}
	/* green bars glow: the validated nodes and the 2030 goal */
	.node.green,
	.goal-bar {
		opacity: 1;
		filter: drop-shadow(0 0 3px rgb(202 207 133 / 0.5))
			drop-shadow(0 0 14px rgb(202 207 133 / 0.25));
	}
	.node.green.dim {
		filter: none;
	}
	.node.dim {
		opacity: 0.35;
	}
	.tick {
		stroke: var(--ink-soft);
		stroke-width: 1;
	}
	.goal-label {
		position: absolute;
		width: max-content;
		max-width: 210px;
		margin: 0;
		font-size: 15px;
		line-height: 1.35;
		color: var(--ink);
		pointer-events: none;
	}
	.goal-label strong {
		color: var(--color-pistachio);
	}
	.count {
		font-family: var(--font-secondary);
		font-size: 12px;
		fill: var(--ink);
		paint-order: stroke;
		stroke: var(--gap);
		stroke-width: 3px;
		stroke-linejoin: round;
		pointer-events: none;
	}
	.count.strong {
		font-size: 14px;
		font-weight: 700;
	}
	.tooltip {
		position: absolute;
		z-index: 2;
		pointer-events: none;
		max-width: 280px;
		padding: 0rem 0.65rem 1rem;
		border: 1px solid rgb(243 239 230 / 0.15);
		border-radius: 6px;
		background: var(--panel);
		backdrop-filter: blur(4px);
		box-shadow: 0 4px 16px rgb(0 0 0 / 0.3);
		font-size: 13px;
		line-height: 1.45;
		color: var(--ink);
	}
	.tooltip p {
		margin: 0;
	}
	.tooltip .sub,
	.tooltip .names {
		color: var(--ink-soft);
	}
	.tooltip .count-line {
		margin: 0.1rem 0 1rem;
	}
	.tooltip .sub {
		font-size: 13px;
	}
	.tooltip .pill {
		display: inline-block;
		padding: 1px 4px 3px;
		border-radius: 4px;
		color: var(--color-base);
		font-size: 13px;
		font-weight: 600;
		line-height: 1;
		white-space: nowrap;
		letter-spacing: 0.5px;
	}
	.tooltip .names {
		margin-top: 0.15rem;
	}
	.tooltip .names strong {
		color: var(--ink);
		font-weight: 600;
	}
</style>
