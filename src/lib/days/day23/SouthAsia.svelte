<script>
	// Undernourished people in Southern Asia, 2019–2025: a line coloured by whether it rose
	// (grapefruit) or fell (teal). Beside it, every subregion's change from 2021 to 2025, as bars
	// either side of zero, with the world's change below for scale. On desktop the two charts sit
	// side by side at the height they're given, so both fit on screen.
	import { scaleLinear } from 'd3-scale';
	import Tip from './Tip.svelte';
	import { FALL, RISE, SUBREGIONS, fmt, signed, hbar, pointer } from './data.js';

	/** @typedef {import('./data.js').Region} Region */
	/** @typedef {import('./Tip.svelte').TipData} TipData */

	/**
	 * @type {{hungry: Map<string, Region>, share: Map<string, Region>, width: number,
	 *   height?: number}}
	 */
	let { hungry, share, width: full, height = 0 } = $props();

	const FROM = 2021;
	const TO = 2025;
	const YEARS = [2019, 2020, 2021, 2022, 2023, 2024, 2025];
	const val = (
		/** @type {Map<string, Region>} */ m,
		/** @type {string} */ k,
		/** @type {number} */ y
	) => m.get(k)?.values.get(y) ?? 0;

	// side by side from 900px; each chart then gets half the width
	const GAP = 40;
	const side = $derived(full >= 900);
	const width = $derived(side ? (full - GAP) / 2 : full);
	const fit = $derived(side && height > 0);
	const wide = $derived(width >= 480);

	// ---- the line ----
	const pts = $derived(
		YEARS.map((year) => ({
			year,
			v: val(hungry, 'Southern Asia', year),
			p: val(share, 'Southern Asia', year)
		}))
	);
	const peak = $derived(pts.reduce((a, b) => (b.v > a.v ? b : a), pts[0]));
	const end = $derived(pts[pts.length - 1]);
	const H = $derived(fit ? height : wide ? 300 : 250);
	const M = $derived({ top: 44, right: wide ? 150 : 132, bottom: 30, left: 34 });
	const x = $derived(
		scaleLinear()
			.domain([YEARS[0], YEARS[YEARS.length - 1]])
			.range([M.left + 8, Math.max(M.left + 20, width - M.right)])
	);
	const y = $derived(
		scaleLinear()
			.domain([0, 300])
			.range([H - M.bottom, M.top])
	);
	const area = $derived(
		`M${x(pts[0].year)},${y(0)}` +
			pts.map((d) => `L${x(d.year)},${y(d.v)}`).join('') +
			`L${x(end.year)},${y(0)}Z`
	);
	// the drop, as a bracket to the right of the line
	const bx = $derived(x(TO) + 22);

	// ---- the subregions ----
	const bars = $derived(
		SUBREGIONS.map((s) => {
			const a = val(hungry, s.key, FROM);
			const b = val(hungry, s.key, TO);
			return { ...s, a, b, d: b - a };
		}).sort((p, q) => p.d - q.d)
	);
	const world = $derived.by(() => {
		const a = val(hungry, 'WORLD', FROM);
		const b = val(hungry, 'WORLD', TO);
		return { key: 'WORLD', name: 'World', a, b, d: b - a };
	});
	const B = { top: 26, pad: 52 };
	const SEP = 14;
	// rows share the height when fitting the screen
	const step = $derived(fit ? (height - B.top - SEP - 18) / (SUBREGIONS.length + 1) : 31);
	const ROW = $derived(Math.min(28, Math.round(step * 0.7)));
	const ROW_GAP = $derived(step - ROW);
	const NAME = $derived(wide ? 170 : 124);
	const barsH = $derived(fit ? height : B.top + (bars.length + 1) * step + SEP + 18);
	const xb = $derived(
		scaleLinear()
			.domain([
				Math.min(-10, ...bars.map((b) => b.d), world.d),
				Math.max(10, ...bars.map((b) => b.d))
			])
			.range([NAME + B.pad, Math.max(NAME + B.pad + 20, width - B.pad)])
	);
	const rowY = (/** @type {number} */ i) =>
		B.top + i * (ROW + ROW_GAP) + (i >= bars.length ? SEP : 0);

	// ---- hover ----
	/** @type {HTMLDivElement | undefined} */
	let root = $state();
	/** @type {TipData | null} */
	let tip = $state(null);
	/** @type {number | null} */
	let hotYear = $state(null);
	/** @type {string | null} */
	let hotRow = $state(null);

	const onLine = (/** @type {PointerEvent} */ e) => {
		if (!root) return;
		const svg = /** @type {SVGSVGElement} */ (e.currentTarget);
		const mx = e.clientX - svg.getBoundingClientRect().left;
		const yr = Math.round(Math.max(YEARS[0], Math.min(TO, x.invert(mx))));
		const i = YEARS.indexOf(yr);
		const d = pts[i];
		const prev = pts[i - 1];
		hotYear = yr;
		tip = {
			...pointer(e, root),
			title: `Southern Asia, ${yr}${yr === TO ? ' (nowcast)' : ''}`,
			big: `${fmt(d.v, 1)} million`,
			unit: 'undernourished',
			lines: [
				{ k: 'Share of the population', v: `${fmt(d.p, 1)}%` },
				...(prev ? [{ k: `vs ${prev.year}`, v: `${signed(d.v - prev.v)} million` }] : [])
			]
		};
	};
	const onBar = (/** @type {PointerEvent} */ e, /** @type {(typeof bars)[number]} */ b) => {
		if (!root) return;
		hotRow = b.key;
		tip = {
			...pointer(e, root),
			title: b.name,
			big: `${signed(b.d)} million`,
			unit: `${FROM}–${TO}`,
			lines: [
				{ k: `${FROM}`, v: `${fmt(b.a, 1)} million` },
				{ k: `${TO}`, v: `${fmt(b.b, 1)} million` },
				{ k: 'Change', v: `${signed((100 * b.d) / b.a, 0)}%` }
			]
		};
	};
	const hide = () => {
		tip = null;
		hotYear = null;
		hotRow = null;
	};
</script>

<div
	bind:this={root}
	class="relative grid gap-y-8"
	style:grid-template-columns={side ? `repeat(2, ${width}px)` : '1fr'}
	style:column-gap="{GAP}px"
>
	<div class="legend" style:grid-column="1 / -1" style:margin-bottom="-16px">
		<span class="key"><span class="sw" style:background={FALL}></span>Fewer hungry people</span>
		<span class="key"><span class="sw" style:background={RISE}></span>More</span>
	</div>
	<figure class="m-0 flex flex-col gap-2">
		<figcaption class="chart-title">Undernourished people in Southern Asia (millions)</figcaption>
		<svg
			{width}
			height={H}
			class="block overflow-visible"
			role="img"
			aria-label="Undernourished people in Southern Asia, in millions: {pts
				.map((d) => `${d.year}: ${fmt(d.v, 1)} (${fmt(d.p, 1)}%)`)
				.join(', ')}."
			onpointermove={onLine}
			onpointerleave={hide}
		>
			{#each y.ticks(3) as t (t)}
				<line
					x1={M.left}
					x2={width - M.right + 40}
					y1={y(t)}
					y2={y(t)}
					class={t ? 'gridline' : 'base'}
				/>
				<text x={M.left - 6} y={y(t)} dy="0.32em" text-anchor="end" class="tick">{t}</text>
			{/each}
			{#each YEARS as yr (yr)}
				<text
					x={x(yr)}
					y={H - M.bottom + 18}
					text-anchor="middle"
					class="tick"
					class:now={yr === TO}>{wide || yr % 2 === 1 || yr === TO ? yr : ''}</text
				>
			{/each}
			<path d={area} class="area" />
			{#each pts.slice(1) as d, i (d.year)}
				{@const a = pts[i]}
				<line
					x1={x(a.year)}
					y1={y(a.v)}
					x2={x(d.year)}
					y2={y(d.v)}
					style:stroke={d.v < a.v ? FALL : RISE}
					class="line"
					class:thick={a.year >= FROM}
				/>
			{/each}
			{#each pts as d (d.year)}
				<circle
					cx={x(d.year)}
					cy={y(d.v)}
					r={hotYear === d.year ? 6 : 4}
					class="pt"
					class:nowcast={d.year === TO}
				/>
			{/each}

			<!-- labels: before COVID, the peak, the latest -->
			<text x={x(pts[0].year)} y={y(pts[0].v) + 24} text-anchor="start" class="lab">
				<tspan class="v">{fmt(pts[0].v)} million</tspan>
				<tspan x={x(pts[0].year)} dy="1.25em" class="s">{fmt(pts[0].p, 1)}% before COVID</tspan>
			</text>
			<text x={x(peak.year)} y={y(peak.v) - 30} text-anchor="middle" class="lab">
				<tspan class="v">{fmt(peak.v)} million</tspan>
				<tspan x={x(peak.year)} dy="1.25em" class="s">{fmt(peak.p, 1)}% in {peak.year}</tspan>
			</text>
			<text x={x(end.year) - 10} y={y(end.v) + (wide ? 24 : 52)} text-anchor="end" class="lab">
				<tspan class="v">{fmt(end.v)} million</tspan>
				<tspan x={x(end.year) - 10} dy="1.25em" class="s">{fmt(end.p, 1)}% in {end.year}</tspan>
			</text>

			<!-- the drop since the peak -->
			<line x1={x(peak.year)} x2={bx} y1={y(peak.v)} y2={y(peak.v)} class="guide" />
			<path
				d="M{bx - 5},{y(peak.v)}H{bx}V{y(end.v)}H{bx - 5}"
				class="bracket"
				style:stroke={FALL}
			/>
			<text x={bx + 8} y={(y(peak.v) + y(end.v)) / 2 - 8} class="drop" class:small={!wide}>
				<tspan class="v">{fmt(end.v - peak.v)} million</tspan>
				<tspan x={bx + 8} dy="1.3em" class="s"
					>{fmt((100 * (end.v - peak.v)) / peak.v)}%{wide
						? ` in ${TO - peak.year} years`
						: ''}</tspan
				>
			</text>

			{#if hotYear !== null}
				<line x1={x(hotYear)} x2={x(hotYear)} y1={M.top - 6} y2={y(0)} class="cross" />
			{/if}
		</svg>
	</figure>

	<figure class="m-0 flex flex-col gap-2">
		<figcaption class="chart-title">
			Change from {FROM} to {TO}, by subregion (millions)
		</figcaption>
		<svg
			{width}
			height={barsH}
			class="block overflow-visible"
			role="img"
			aria-label="Change in undernourished people from {FROM} to {TO}, in millions: {[
				...bars,
				world
			]
				.map((b) => `${b.name} ${signed(b.d)}`)
				.join(', ')}."
		>
			<line x1={xb(0)} x2={xb(0)} y1={B.top - 8} y2={barsH - 10} class="base" />
			<text x={xb(0)} y={B.top - 14} text-anchor="middle" class="tick">0</text>
			{#each [...bars, world] as b, i (b.key)}
				{@const yy = rowY(i)}
				{@const isWorld = b.key === 'WORLD'}
				<g
					class="row"
					class:dim={hotRow !== null && hotRow !== b.key}
					role="presentation"
					onpointerenter={(e) => onBar(e, b)}
					onpointermove={(e) => onBar(e, b)}
					onpointerleave={hide}
				>
					<rect x="0" y={yy - ROW_GAP / 2} {width} height={ROW + ROW_GAP} fill="transparent" />
					<text
						x="0"
						y={yy + ROW / 2}
						dy="0.32em"
						class="name"
						class:strong={isWorld || b.key === 'Southern Asia'}>{b.name}</text
					>
					<path d={hbar(yy, ROW, xb(0), xb(b.d))} style:fill={b.d < 0 ? FALL : RISE} />
					<text
						x={xb(b.d) + (b.d < 0 ? -6 : 6)}
						y={yy + ROW / 2}
						dy="0.32em"
						text-anchor={b.d < 0 ? 'end' : 'start'}
						class="val"
						class:strong={isWorld || b.key === 'Southern Asia'}>{signed(b.d)}</text
					>
				</g>
				{#if isWorld}
					<line x1="0" x2={width} y1={yy - ROW_GAP / 2 - 7} y2={yy - ROW_GAP / 2 - 7} class="sep" />
				{/if}
			{/each}
		</svg>
	</figure>

	<Tip {tip} />
</div>

<style>
	.chart-title {
		margin: 0;
		font-size: 15px;
		font-weight: 600;
		color: var(--ink);
	}
	.tick {
		fill: var(--ink-soft);
		font-family: var(--font-secondary);
		font-size: 12px;
	}
	.tick.now {
		fill: var(--ink);
		font-weight: 600;
	}
	.gridline {
		stroke: rgb(243 239 230 / 0.1);
	}
	.base {
		stroke: rgb(243 239 230 / 0.4);
	}
	.area {
		fill: rgb(243 239 230 / 0.06);
	}
	.line {
		stroke-width: 2px;
		stroke-linecap: round;
	}
	.line.thick {
		stroke-width: 3px;
	}
	.pt {
		fill: var(--ink);
		stroke: var(--gap);
		stroke-width: 2px;
	}
	.pt.nowcast {
		fill: var(--gap);
		stroke: var(--ink);
	}
	.lab,
	.drop {
		font-family: var(--font-secondary);
		pointer-events: none;
	}
	.lab .v,
	.drop .v {
		fill: var(--ink);
		font-size: 14px;
		font-weight: 600;
	}
	.drop .v {
		font-size: 16px;
		font-weight: 700;
	}
	.drop.small .v {
		font-size: 14px;
	}
	.lab .s,
	.drop .s {
		fill: var(--ink-soft);
		font-size: 12px;
	}
	.guide {
		stroke: rgb(243 239 230 / 0.35);
		stroke-dasharray: 2 3;
	}
	.bracket {
		fill: none;
		stroke-width: 2px;
	}
	.cross {
		stroke: rgb(243 239 230 / 0.35);
		pointer-events: none;
	}
	.row {
		transition: opacity 0.15s;
	}
	.row.dim {
		opacity: 0.45;
	}
	.name {
		fill: var(--ink-soft);
		font-size: 13px;
	}
	.val {
		fill: var(--ink-soft);
		font-family: var(--font-secondary);
		font-size: 12px;
	}
	.name.strong,
	.val.strong {
		fill: var(--ink);
		font-weight: 600;
	}
	.sep {
		stroke: rgb(243 239 230 / 0.15);
	}
	.legend {
		display: flex;
		gap: 6px 18px;
		font-size: 13px;
		color: var(--ink-soft);
	}
	.key {
		display: inline-flex;
		align-items: center;
		gap: 6px;
	}
	.sw {
		width: 14px;
		height: 14px;
		border-radius: 2px;
	}
</style>
