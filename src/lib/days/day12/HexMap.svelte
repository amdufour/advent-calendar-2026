<script>
	// The high seas filled with equal hexagons (Equal Earth, centred on the Pacific: each
	// hexagon the same area of sea), then shared out by fishing effort. Stages:
	// - ghost: only the outline of the high seas, over faint land
	// - fishing: every hexagon taken, a border around each flag's patch, the biggest named
	// - status: filled by treaty status (solid party, hatched signed, outline not signed, grey
	//   can't join, dashed no flag / not covered)
	// The patches are proportional, not geographic: a run of hexagons in a serpentine order.
	import { geoEqualEarth, geoPath } from 'd3-geo';
	import { feature } from 'topojson-client';
	import land110 from 'world-atlas/land-110m.json';
	import { statusOf, pct, short, list, YEAR } from './data.js';
	import Key from './Key.svelte';

	/**
	 * @type {{
	 *   hexes: {size: number, bounds: number[], hexes: [number, number, number, number][]},
	 *   units: import('./data.js').Unit[],
	 *   stage: 'ghost' | 'fishing' | 'status',
	 *   width: number,
	 *   bottom?: number,
	 *   hovered?: string | null
	 * }}
	 */
	// bottom: how much of the screen's foot is covered (the illustrated band): a tooltip there
	// opens above the pointer instead
	let { hexes, units, stage, width, bottom = 0, hovered = $bindable(null) } = $props();
	const uid = $props.id();

	const land = feature(/** @type {any} */ (land110), /** @type {any} */ (land110).objects.land);
	// fitted to the globe and the hexagons together (the outermost hexagons in the Southern
	// Ocean reach a little past the globe's edge); unit-scale coordinates, y down
	const PAD = 2;
	const unit = geoEqualEarth().rotate([150, 0]).scale(1).translate([0, 0]);
	const [[gx0, gy0], [gx1, gy1]] = geoPath(unit).bounds({ type: 'Sphere' });
	const ext = $derived.by(() => {
		const [hx0, hy0, hx1, hy1] = hexes.bounds; // y up
		return {
			x0: Math.min(gx0, hx0),
			x1: Math.max(gx1, hx1),
			y0: Math.min(gy0, -hy1),
			y1: Math.max(gy1, -hy0)
		};
	});
	const kFit = $derived((width - 2 * PAD) / (ext.x1 - ext.x0));
	const height = $derived(Math.ceil(kFit * (ext.y1 - ext.y0) + 2 * PAD));
	const projection = $derived(
		geoEqualEarth()
			.rotate([150, 0])
			.scale(kFit)
			.translate([PAD - kFit * ext.x0, PAD - kFit * ext.y0])
	);
	const path = $derived(geoPath(projection));
	const k = $derived(projection.scale());
	const [tx, ty] = $derived(projection.translate());
	const S = $derived(hexes.size);

	const NEIGHBOURS = [
		[1, 0],
		[-1, 0],
		[0, 1],
		[0, -1],
		[1, -1],
		[-1, 1]
	];

	// each hexagon's owner: the flags take their runs of hexagons in order (the hexagons come
	// in bands, so a run is a compact patch)
	const owner = $derived.by(() => {
		/** @type {number[]} */
		const out = [];
		units.forEach((u, i) => {
			for (let j = 0; j < u.n; j++) out.push(i);
		});
		return out;
	});

	const SQ3 = Math.sqrt(3);
	const corner = (/** @type {number} */ deg, /** @type {number} */ r) => [
		r * Math.cos((deg * Math.PI) / 180),
		r * Math.sin((deg * Math.PI) / 180)
	];
	/** a hexagon's outline at a fraction `f` of its size, around screen point (sx, sy) */
	const hexPath = (/** @type {number} */ sx, /** @type {number} */ sy, /** @type {number} */ f) =>
		'M' +
		[30, 90, 150, 210, 270, 330]
			.map((a) => corner(a, k * S * f))
			.map(([dx, dy]) => `${(sx + dx).toFixed(1)},${(sy + dy).toFixed(1)}`)
			.join('L') +
		'Z';

	const cells = $derived(
		hexes.hexes.map(([q, r, x, y], i) => {
			const sx = tx + k * x;
			const sy = ty - k * y;
			return { q, r, sx, sy, i, unit: owner[i] ?? -1 };
		})
	);

	// borders between two flags' patches only (the coastline needs none: the patches meet the
	// sea), and which flags touch, for their shading
	const between = $derived.by(() => {
		const at = new Map(cells.map((c) => [`${c.q},${c.r}`, c]));
		let d = '';
		/** @type {Record<string, true>} */
		const touch = {};
		for (const c of cells)
			for (const [dq, dr] of NEIGHBOURS) {
				const n = at.get(`${c.q + dq},${c.r + dr}`);
				if (!n || n.unit === c.unit) continue;
				touch[`${c.unit},${n.unit}`] = true;
				// the neighbour's direction on screen (y down), and the edge across it
				const th = Math.atan2(-1.5 * dr, SQ3 * (dq + dr / 2));
				const a = corner((th * 180) / Math.PI - 30, k * S);
				const b = corner((th * 180) / Math.PI + 30, k * S);
				d += `M${(c.sx + a[0]).toFixed(1)},${(c.sy + a[1]).toFixed(1)}L${(c.sx + b[0]).toFixed(1)},${(c.sy + b[1]).toFixed(1)}`;
			}
		return { d, touch };
	});
	// each patch's shade (0, 1 or 2): never the same as a patch it touches, biggest first
	const tone = $derived.by(() => {
		/** @type {number[]} */
		const out = units.map(() => -1);
		const order = units.map((u, i) => i).sort((a, b) => units[b].n - units[a].n);
		for (const i of order) {
			const taken = new Set(units.map((_, j) => (between.touch[`${i},${j}`] ? out[j] : -1)));
			out[i] = [0, 1, 2].find((t) => !taken.has(t)) ?? 0;
		}
		return out;
	});

	// how deep each hexagon sits inside its patch: 0 on the patch's edge (a neighbour that's
	// another flag's or not sea), 1 next to that, and so on
	const depth = $derived.by(() => {
		/** @type {Record<string, number>} */
		const at = {};
		cells.forEach((c, i) => (at[`${c.q},${c.r}`] = i));
		const out = cells.map(() => -1);
		/** @type {number[]} */
		let ring = [];
		cells.forEach((c, i) => {
			const edge = NEIGHBOURS.some(([dq, dr]) => {
				const n = at[`${c.q + dq},${c.r + dr}`];
				return n === undefined || cells[n].unit !== c.unit;
			});
			if (edge) {
				out[i] = 0;
				ring.push(i);
			}
		});
		for (let d = 1; ring.length; d++) {
			/** @type {number[]} */
			const next = [];
			for (const i of ring)
				for (const [dq, dr] of NEIGHBOURS) {
					const n = at[`${cells[i].q + dq},${cells[i].r + dr}`];
					if (n !== undefined && out[n] < 0) {
						out[n] = d;
						next.push(n);
					}
				}
			ring = next;
		}
		return out;
	});

	// names on the biggest patches, biggest first: on the hexagon deepest inside the patch (so
	// the label sits on it, not over its edge), the nearest the middle among equals; none where
	// it would run into one already placed (or where the map is too small)
	const labels = $derived.by(() => {
		// at least ~5% of the hexagons on wide screens, ~7% on phones
		const min = cells.length * (width < 600 ? 0.07 : 0.045);
		/** @type {{key: string, name: string, share: number, x: number, y: number, w: number}[]} */
		const out = [];
		const order = units.map((u, i) => ({ u, i })).sort((a, b) => b.u.n - a.u.n);
		for (const { u, i } of order) {
			const mine = cells.filter((c) => c.unit === i);
			if (u.n < min || !mine.length) continue;
			const mx = mine.reduce((s, c) => s + c.sx, 0) / mine.length;
			const my = mine.reduce((s, c) => s + c.sy, 0) / mine.length;
			// deepest first, then nearest the middle; the first whose label is clear of the others
			const w = Math.max(u.name.length, 4) * 6.8 + 14;
			const clear = (/** @type {{sx: number, sy: number}} */ c) =>
				!out.some((l) => Math.abs(l.x - c.sx) < (l.w + w) / 2 + 4 && Math.abs(l.y - c.sy) < 36);
			const c = [...mine]
				.sort(
					(a, b) =>
						depth[b.i] - depth[a.i] ||
						Math.hypot(a.sx - mx, a.sy - my) - Math.hypot(b.sx - mx, b.sy - my)
				)
				.find(clear);
			if (!c) continue;
			out.push({ key: u.key, name: u.name, share: u.share, x: c.sx, y: c.sy, w });
		}
		return out;
	});

	// filled hexagons touch (a patch reads as one region); outlines stay apart
	const FULL = ['taken', 'solid', 'hatch', 'grey'];

	/** a hexagon's look at this stage */
	function look(/** @type {number} */ unit) {
		if (stage === 'ghost' || unit < 0) return 'ghost';
		if (stage === 'fishing') return 'taken';
		return statusOf(units[unit].status).fill;
	}

	// hover: the patch under the pointer, its details beside it
	let tip = $state(/** @type {{x: number, y: number, up: boolean} | null} */ (null));
	const hoveredUnit = $derived(units.find((u) => u.key === hovered) ?? null);
	function enter(/** @type {PointerEvent} */ e, /** @type {number} */ unit) {
		if (stage === 'ghost' || unit < 0) return;
		hovered = units[unit].key;
		const box = /** @type {Element} */ (e.currentTarget)
			.closest('[data-map]')
			?.getBoundingClientRect();
		// in the lower part of the screen (or over the band), the tooltip opens upwards
		if (box)
			tip = {
				x: e.clientX - box.left,
				y: e.clientY - box.top,
				up: e.clientY > window.innerHeight - bottom - 190
			};
	}
	function leave() {
		hovered = null;
		tip = null;
	}
	const fmtHours = (/** @type {number} */ h) =>
		h >= 1e6
			? `${(h / 1e6).toFixed(1)} million`
			: `${Math.round(h / 1000).toLocaleString('en')},000`;
</script>

<div class="relative" data-map style:height="{height}px">
	<svg {width} {height} class="block" role="img" aria-labelledby={`${uid}-desc`}>
		<desc id={`${uid}-desc`}>
			The high seas, filled with {cells.length} equal hexagons and shared out by fishing effort in 2025.
			{units
				.filter((u) => !u.pooled)
				.slice(0, 8)
				.map((u) => `${u.name}: ${u.n} hexagons, ${statusOf(u.status).short}`)
				.join('; ')}.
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

		<path d={path({ type: 'Sphere' })} class="sphere" />
		<path d={path(land)} class="land" />

		<g class="hexes">
			{#each cells as c (c.i)}
				{@const l = look(c.unit)}
				<path
					d={hexPath(c.sx, c.sy, FULL.includes(l) ? 1.02 : l === 'ghost' ? 0.86 : 0.78)}
					class="hex {l}"
					style:--t={stage === 'fishing' && c.unit >= 0 ? tone[c.unit] : 0}
					class:dim={hovered && c.unit >= 0 && units[c.unit].key !== hovered}
					fill={l === 'hatch' ? `url(#${uid}-hatch)` : null}
					style:transition-delay={stage === 'fishing'
						? `${Math.round((c.i * 900) / cells.length)}ms`
						: '0ms'}
				/>
			{/each}
		</g>
		<path d={between.d} class="borders" class:on={stage !== 'ghost'} class:thin={width < 600} />

		<!-- hover: invisible full-size hexagons over the drawn ones, touching, so the pointer
		     never falls through a gap (outline hexagons are drawn smaller) -->
		<g onpointerleave={leave} role="presentation">
			{#each cells as c (c.i)}
				<path
					d={hexPath(c.sx, c.sy, 1.02)}
					class="hit"
					onpointerenter={(e) => enter(e, c.unit)}
					onpointermove={(e) => enter(e, c.unit)}
					role="presentation"
				/>
			{/each}
		</g>

		{#if stage !== 'ghost'}
			{#each labels as l (l.key)}
				<!-- a dark pill under each name, so it reads on any fill -->
				<g class="label" transform={`translate(${l.x},${l.y})`}>
					<rect x={-l.w / 2} y="-16" width={l.w} height="32" rx="6" />
					<text text-anchor="middle">
						<tspan x="0" y="-2.5" font-weight="600">{l.name}</tspan>
						<tspan x="0" y="11">{pct(l.share)}</tspan>
					</text>
				</g>
			{/each}
		{/if}
	</svg>

	{#if hoveredUnit && tip}
		{@const st = statusOf(hoveredUnit.status)}
		<div
			class="tooltip"
			style:left="{Math.min(tip.x + 14, width - 240)}px"
			style:top={tip.up ? null : `${tip.y + 14}px`}
			style:bottom={tip.up ? `${height - tip.y + 14}px` : null}
		>
			<div class="tip-name">{hoveredUnit.name}</div>
			<div class="tip-stats">
				<span class="big">{pct(hoveredUnit.share)}</span>
				<span class="unit">of high-seas fishing</span>
			</div>
			<div class="tip-soft">
				{fmtHours(hoveredUnit.hours)} hours in {YEAR} · {hoveredUnit.n} hexagon{hoveredUnit.n === 1
					? ''
					: 's'}
			</div>
			<div class="tip-sec">
				<Key fill={st.fill} />
				{st.name}
			</div>
			{#if hoveredUnit.pooled}
				<div class="tip-sec tip-soft">
					{list(
						hoveredUnit.members
							.slice(0, 12)
							.map((m) => short(m.name))
							.concat(
								hoveredUnit.members.length > 12 ? [`${hoveredUnit.members.length - 12} more`] : []
							)
					)}
				</div>
			{/if}
		</div>
	{/if}
</div>

<style>
	.sphere {
		fill: rgb(243 239 230 / 0.03);
	}
	.land {
		fill: rgb(243 239 230 / 0.12);
	}
	.hexes {
		pointer-events: none;
	}
	.hit {
		fill: transparent;
	}
	.hex {
		stroke-width: 0;
		transition:
			fill 0.5s ease,
			fill-opacity 0.5s ease,
			stroke 0.5s ease,
			opacity 0.2s ease;
	}
	.hex.ghost {
		fill: transparent;
		stroke: rgb(243 239 230 / 0.3);
		stroke-width: 0.6;
	}
	/* filled: a faint lattice keeps the honeycomb; in the fishing view (grey, no key) a patch's
	   shade (--t) sets it apart from the patches it touches; by treaty status, one shade per
	   status (a lighter teal would read as another status), the borders alone part the flags */
	.hex.taken,
	.hex.solid,
	.hex.grey,
	.hex.hatch {
		stroke: var(--gap);
		stroke-opacity: 0.3;
		stroke-width: 0.6;
	}
	.hex.taken {
		fill: var(--ink);
		fill-opacity: calc(0.66 - var(--t) * 0.13);
	}
	.hex.solid {
		fill: var(--color-teal);
		fill-opacity: calc(0.95 - var(--t) * 0.17);
	}
	.hex.open {
		fill: transparent;
		stroke: var(--color-teal);
		stroke-width: 1.1;
	}
	.hex.grey {
		fill: var(--color-grey-darker);
		fill-opacity: calc(0.95 - var(--t) * 0.2);
	}
	.hex.dashed {
		fill: transparent;
		stroke: var(--color-grey-darker);
		stroke-width: 1;
		stroke-dasharray: 1.5 1.5;
	}
	.hex.dim {
		opacity: 0.3;
	}
	/* between two flags: a dark line, as wide as a road on a map */
	.borders {
		fill: none;
		stroke: var(--gap);
		stroke-width: 2.4;
		stroke-linecap: round;
		opacity: 0;
		pointer-events: none;
		transition: opacity 0.6s ease 0.6s;
	}
	.borders.thin {
		stroke-width: 1.5;
	}
	.borders.on {
		opacity: 1;
	}
	/* names on a dark pill */
	.label {
		pointer-events: none;
	}
	.label rect {
		fill: var(--gap);
		fill-opacity: 0.88;
	}
	.label text {
		fill: var(--ink);
		font-size: 12px;
	}
	@media (prefers-reduced-motion: reduce) {
		.hex,
		.borders {
			transition: none;
		}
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
	.tip-name {
		font-weight: 600;
	}
	.tip-stats {
		display: flex;
		align-items: baseline;
		gap: 8px;
	}
	.tip-stats .big {
		font-family: var(--font-secondary);
		font-size: 22px;
		font-weight: 600;
		line-height: 1.2;
	}
	.tip-stats .unit,
	.tip-soft {
		font-size: 12px;
		color: var(--ink-soft);
	}
	.tip-sec {
		display: flex;
		align-items: center;
		gap: 6px;
		margin-top: 6px;
		padding-top: 6px;
		border-top: 1px solid rgb(243 239 230 / 0.14);
	}
</style>
