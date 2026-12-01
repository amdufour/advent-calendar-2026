<script>
	// Slope chart: each country's share of women married by 18, at two surveys about
	// 10 years apart. Every survey year used gets its own vertical axis, placed on a time
	// scale, and each country's slope runs from its first survey's axis to its second's.
	// Slopes going down are pistachio, going up grapefruit. Hover (or tap) a slope to
	// highlight it; the focus countries (2025 surveys) and the world (dashed, as a reference)
	// always are. Highlighted slopes are labelled "value" at the start and "name value" at
	// the end; labels that would collide are pushed apart, with a leader line to their dot.
	import { scaleLinear } from 'd3-scale';
	import { FOCUS, fmt } from './data.js';

	/** @typedef {{country: string, from: number, to: number, a: number, b: number}} Slope */
	/** @type {{ slopes: Slope[], world?: Slope | null, width: number, height: number, year?: number, hover?: string | null }} */
	// year: the selected year, shared with the map; moving across the chart sets it
	// hover: the hovered slope's country, shared so the map can outline it
	let {
		slopes,
		world = null,
		width,
		height,
		year = $bindable(),
		hover = $bindable(null)
	} = $props();
	// everything drawn and hoverable: the countries, plus the world when there is one
	const all = $derived(world ? [...slopes, world] : slopes);

	const years = $derived([...new Set(all.flatMap((s) => [s.from, s.to]))].sort((a, b) => a - b));

	// ---- label sizes, measured in the page's fonts ----
	const ctx = document.createElement('canvas').getContext('2d');
	function textWidth(text, font) {
		ctx.font = font;
		return ctx.measureText(text).width;
	}
	const NAME_FONT = "700 13px 'IBM Plex Sans', sans-serif";
	const VAL_FONT = "400 12px 'IBM Plex Mono', monospace";
	const NAME_GAP = 5; // between name and value in an end label
	const endLabelWidth = (s) =>
		textWidth(s.country, NAME_FONT) + NAME_GAP + textWidth(fmt(s.b), VAL_FONT);

	// right margin: room for the widest end label of any slope ending at the last year
	// (so labels never run off the edge, and the chart doesn't shift on hover)
	const M = $derived({
		top: 36,
		bottom: 34,
		left: 40,
		right: Math.max(
			16,
			Math.ceil(Math.max(0, ...all.filter((s) => s.to === years.at(-1)).map(endLabelWidth))) + 4
		)
	});
	const x = $derived(
		scaleLinear()
			.domain([years[0], years.at(-1)])
			.range([M.left + 8, width - M.right - 8])
	);
	const yMax = $derived(Math.ceil(Math.max(...slopes.flatMap((s) => [s.a, s.b])) / 10) * 10);
	const y = $derived(
		scaleLinear()
			.domain([0, yMax])
			.range([height - M.bottom, M.top])
	);
	const yTicks = $derived(y.ticks(Math.min(6, Math.floor(height / 70))));

	// year labels under the axes: the first and last always, the others when they don't
	// touch a label already placed
	const yearLabels = $derived.by(() => {
		const GAP = 34;
		const placed = [years[0], years.at(-1)];
		for (const yr of years.slice(1, -1)) {
			if (placed.every((p) => Math.abs(x(p) - x(yr)) >= GAP)) placed.push(yr);
		}
		return placed.sort((a, b) => a - b);
	});

	const hovered = $derived(all.find((s) => s.country === hover));
	const focus = $derived(slopes.filter((s) => FOCUS.includes(s.country)));
	// drawn on top, in this order
	const highlighted = $derived(
		[world, ...focus, hovered].filter((s, i, arr) => s && arr.indexOf(s) === i)
	);

	// ---- labels of the highlighted slopes, pushed apart where they'd collide ----
	const LINE_H = 16; // min distance between two label centres that overlap horizontally
	const OFFSET = 8; // from the dot to the label
	/**
	 * Labels that overlap horizontally and sit closer than LINE_H vertically push each
	 * other apart (a few rounds of relaxation), staying inside the plot.
	 * @param {{x0: number, x1: number, y: number}[]} items
	 */
	function separate(items) {
		for (let round = 0; round < 60; round++) {
			let moved = false;
			for (let i = 0; i < items.length; i++) {
				for (let j = i + 1; j < items.length; j++) {
					const a = items[i];
					const b = items[j];
					if (a.x1 < b.x0 || b.x1 < a.x0) continue;
					const d = b.y - a.y;
					if (Math.abs(d) >= LINE_H) continue;
					const push = (LINE_H - Math.abs(d)) / 2 + 0.1;
					const dir = d >= 0 ? 1 : -1;
					a.y -= dir * push;
					b.y += dir * push;
					moved = true;
				}
			}
			for (const it of items) it.y = Math.max(M.top, Math.min(height - M.bottom, it.y));
			if (!moved) break;
		}
		return items;
	}
	// start labels (value, left of the dot) and end labels (name + value, right of the dot)
	// are separated together, so a start label can't sit on another slope's end label
	const labels = $derived.by(() => {
		const starts = highlighted.map((s) => {
			const w = textWidth(fmt(s.a), VAL_FONT);
			const xr = x(s.from) - OFFSET;
			return { s, end: false, x: xr, x0: xr - w, x1: xr, dotX: x(s.from), y0: y(s.a), y: y(s.a) };
		});
		const ends = highlighted.map((s) => {
			const w = endLabelWidth(s);
			// slopes ending before the last year have no reserved margin: keep them on the chart
			const xl = Math.min(x(s.to) + OFFSET, width - w);
			return { s, end: true, x: xl, x0: xl, x1: xl + w, dotX: x(s.to), y0: y(s.b), y: y(s.b) };
		});
		return separate([...starts, ...ends]);
	});
	const startLabels = $derived(labels.filter((l) => !l.end));
	const endLabels = $derived(labels.filter((l) => l.end));
	const classes = (s) => ({
		up: s.b > s.a,
		focus: FOCUS.includes(s.country),
		world: s === world
	});

	// Tooltip anchored to the hovered slope, never on it: centred over the slope, above its
	// higher end (clearing the name label), or below its lower end when there's no room above.
	let tipW = $state(190);
	let tipH = $state(110);
	const tip = $derived.by(() => {
		if (!hovered) return null;
		const GAP = 26;
		const top = Math.min(y(hovered.a), y(hovered.b));
		const bottom = Math.max(y(hovered.a), y(hovered.b));
		const roomAbove = top - GAP - tipH;
		const roomBelow = height - (bottom + GAP + tipH);
		const ty =
			roomAbove >= 0 || roomAbove > roomBelow ? Math.max(0, top - GAP - tipH) : bottom + GAP;
		const cx = (x(hovered.from) + x(hovered.to)) / 2;
		const left = Math.max(0, Math.min(width - tipW, cx - tipW / 2));
		return { left, top: Math.min(ty, height - tipH) };
	});

	// hovering a slope sets the year to its end, so the map shows the survey the slope ends on
	// the tooltip shows only when the pointer is on a slope here (not when the map sets hover)
	let pointerOnSlope = $state(false);
	function over(e, s) {
		hover = s.country;
		year = s.to;
		pointerOnSlope = true;
	}

	// pointer anywhere over the chart → the nearest year on the time scale
	function pickYear(e) {
		if (e.target.classList?.contains('hit')) return; // over a slope: its end year wins
		const r = e.currentTarget.getBoundingClientRect();
		const yr = Math.round(x.invert(e.clientX - r.left));
		year = Math.max(years[0], Math.min(years.at(-1), yr));
	}

	const fell = $derived(slopes.filter((s) => s.b < s.a).length);
</script>

<div class="relative" style:height={`${height}px`}>
	<svg
		{width}
		{height}
		class="block overflow-visible"
		role="img"
		aria-labelledby="d2-desc"
		onpointermove={pickYear}
		onpointerdown={pickYear}
	>
		<desc id="d2-desc">
			Slope chart of the share of women aged 20 to 24 who were first married before 18, in {slopes.length}
			countries, between two surveys about ten years apart. It fell in {fell} countries and rose in
			{slopes.length - fell}.
			{#each focus as f (f.country)}
				In {f.country} it went from {fmt(f.a)} in {f.from} to {fmt(f.b)} in {f.to}.
			{/each}{#if world}
				Worldwide it went from {fmt(world.a)} in {world.from} to {fmt(world.b)} in {world.to}.{/if}
		</desc>

		<text x="0" y={y(yTicks.at(-1)) - 24} class="ytitle"
			>Women aged 20–24 first married before 18</text
		>

		<!-- horizontal grid and % labels -->
		{#each yTicks as t (t)}
			<line
				x1={M.left}
				x2={width - M.right}
				y1={y(t)}
				y2={y(t)}
				class={t === 0 ? 'base' : 'grid'}
			/>
			<text x={M.left - 8} y={y(t)} dy="0.32em" text-anchor="end" class="tick">{t}%</text>
		{/each}

		<!-- one vertical axis per survey year -->
		{#each years as yr (yr)}
			<line x1={x(yr)} x2={x(yr)} y1={M.top} y2={height - M.bottom} class="year-axis" />
		{/each}
		{#each yearLabels as yr (yr)}
			<text x={x(yr)} y={height - M.bottom + 20} text-anchor="middle" class="tick">{yr}</text>
		{/each}

		<!-- the selected year (shared with the map) -->
		{#if year != null && year >= years[0] && year <= years.at(-1)}
			<line x1={x(year)} x2={x(year)} y1={M.top} y2={height - M.bottom} class="year-rule" />
			<text x={x(year)} y={M.top - 6} text-anchor="middle" class="year-tag">{year}</text>
		{/if}

		<!-- all slopes, quiet -->
		{#each slopes as s (s.country)}
			<line
				x1={x(s.from)}
				y1={y(s.a)}
				x2={x(s.to)}
				y2={y(s.b)}
				class="slope"
				class:up={s.b > s.a}
			/>
		{/each}

		<!-- highlighted slopes and their dots -->
		{#each highlighted as s (s.country)}
			{@const c = classes(s)}
			<g class="hl" class:up={c.up} class:focus={c.focus} class:world={c.world}>
				<line x1={x(s.from)} y1={y(s.a)} x2={x(s.to)} y2={y(s.b)} class="slope-hl" />
				<circle cx={x(s.from)} cy={y(s.a)} r="4.5" class="dot" />
				<circle cx={x(s.to)} cy={y(s.b)} r="4.5" class="dot" />
			</g>
		{/each}

		<!-- their labels: value at the start, name + value at the end; a leader line when a
		     label had to move away from its dot -->
		{#each startLabels as l (l.s.country)}
			{@const c = classes(l.s)}
			<g class="hl" class:up={c.up} class:focus={c.focus} class:world={c.world}>
				{#if Math.abs(l.y - l.y0) > 2}
					<line x1={l.dotX - 5} y1={l.y0} x2={l.x + 3} y2={l.y} class="leader" />
				{/if}
				<text x={l.x} y={l.y} dy="0.32em" text-anchor="end" class="val">{fmt(l.s.a)}</text>
			</g>
		{/each}
		{#each endLabels as l (l.s.country)}
			{@const c = classes(l.s)}
			<g class="hl" class:up={c.up} class:focus={c.focus} class:world={c.world}>
				{#if Math.abs(l.y - l.y0) > 2}
					<line x1={l.dotX + 5} y1={l.y0} x2={l.x - 3} y2={l.y} class="leader" />
				{/if}
				<text x={l.x} y={l.y} dy="0.32em" class="end"
					><tspan class="name">{l.s.country}</tspan><tspan dx={NAME_GAP} class="val"
						>{fmt(l.s.b)}</tspan
					></text
				>
			</g>
		{/each}

		<!-- hit areas: wide invisible strokes along each slope -->
		{#each all as s (s.country)}
			<line
				x1={x(s.from)}
				y1={y(s.a)}
				x2={x(s.to)}
				y2={y(s.b)}
				class="hit"
				role="presentation"
				onpointermove={(e) => over(e, s)}
				onpointerdown={(e) => over(e, s)}
				onpointerleave={() => {
					hover = null;
					pointerOnSlope = false;
				}}
			/>
		{/each}
	</svg>

	{#if hovered && tip && pointerOnSlope}
		<div
			class="tooltip"
			style:left={`${tip.left}px`}
			style:top={`${tip.top}px`}
			bind:offsetWidth={tipW}
			bind:offsetHeight={tipH}
		>
			<p class="font-bold">{hovered.country}</p>
			<p class="num">{hovered.from}: {fmt(hovered.a)}</p>
			<p class="num">{hovered.to}: {fmt(hovered.b)}</p>
			<p class="sub">
				{hovered.b < hovered.a ? '▼' : '▲'}
				{Math.abs(hovered.b - hovered.a).toFixed(1)} points in {hovered.to - hovered.from} years
			</p>
		</div>
	{/if}
</div>

<style>
	.ytitle {
		font-size: 13px;
		fill: var(--ink-soft);
	}
	.tick {
		font-family: var(--font-secondary);
		font-size: 12px;
		fill: var(--ink-soft);
	}
	.grid {
		stroke: var(--ink);
		stroke-opacity: 0.08;
	}
	.base {
		stroke: var(--ink);
		stroke-opacity: 0.4;
	}
	.year-axis {
		stroke: var(--ink);
		stroke-opacity: 0.14;
	}
	.year-rule {
		stroke: var(--ink);
		stroke-opacity: 0.55;
		stroke-dasharray: 3 3;
	}
	.year-tag {
		font-family: var(--font-secondary);
		font-size: 12px;
		font-weight: 700;
		fill: var(--ink);
	}
	/* direction: pistachio going down (good news), grapefruit going up */
	.slope {
		stroke: var(--color-pistachio);
		stroke-opacity: 0.4;
		stroke-width: 1.5;
		stroke-linecap: round;
	}
	.slope.up {
		stroke: var(--color-grapefruit);
	}
	/* a hovered slope keeps its direction colour, at full strength */
	.hl {
		--c: var(--color-pistachio);
	}
	.hl.up {
		--c: var(--color-grapefruit);
	}
	.hl.world {
		--c: var(--ink);
	}
	/* the countries with new data: pistachio, thicker */
	.hl.focus {
		--c: var(--color-pistachio);
	}
	.hl.focus .slope-hl {
		stroke-width: 4;
	}
	.leader {
		stroke: var(--c);
		stroke-width: 1;
		stroke-opacity: 0.7;
	}
	.end,
	.val {
		paint-order: stroke;
		stroke: var(--gap);
		stroke-width: 3px;
		stroke-linejoin: round;
	}
	.hl.world .slope-hl {
		stroke-dasharray: 7 5;
		stroke-linecap: butt;
	}
	.slope-hl {
		stroke: var(--c);
		stroke-width: 3;
		stroke-linecap: round;
	}
	.dot {
		fill: var(--c);
		stroke: var(--gap);
		stroke-width: 2;
	}
	.val {
		font-family: var(--font-secondary);
		font-size: 12px;
		fill: var(--c);
	}
	.name {
		font-size: 13px;
		font-weight: 700;
		fill: var(--c);
		paint-order: stroke;
		stroke: var(--gap);
		stroke-width: 4px;
		stroke-linejoin: round;
	}
	.hit {
		stroke: transparent;
		stroke-width: 12;
		stroke-linecap: round;
		cursor: pointer;
	}
	.tooltip {
		position: absolute;
		pointer-events: none;
		padding: 0.5rem 0.75rem;
		border: 1px solid rgb(243 239 230 / 0.15);
		border-radius: 6px;
		background: var(--panel);
		backdrop-filter: blur(4px);
		box-shadow: 0 4px 16px rgb(0 0 0 / 0.3);
		font-size: 13px;
		line-height: 1.6;
		color: var(--ink);
		white-space: nowrap;
	}
	.tooltip p {
		margin: 0;
	}
	.tooltip .num {
		font-family: var(--font-secondary);
	}
	.tooltip .sub {
		color: var(--ink-soft);
	}
</style>
