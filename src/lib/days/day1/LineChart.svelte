<script>
	// Share of world electricity by source, 2000–2025.
	// Hover: crosshair + tooltip, and it sets the shared `year`.
	import { scaleLinear } from 'd3-scale';
	import { line, curveMonotoneX } from 'd3-shape';
	import { SERIES, COLORS, LABEL_COLORS, MARGIN, LABEL_OFFSET, fmt, crossing } from './series.js';

	/** @type {{ rows: Record<string, number>[], year: number, width: number, height: number, yMax: number }} */
	// right: room for the end labels (measured by the parent), so the svg ends where they do
	let { rows, year = $bindable(), width, height, yMax, right = MARGIN.right } = $props();

	const M = $derived({ ...MARGIN, right });

	const years = $derived(rows.map((r) => r.year));
	const x = $derived(
		scaleLinear()
			.domain([years[0], years.at(-1)])
			.range([M.left, width - M.right])
	);
	const y = $derived(
		scaleLinear()
			.domain([0, yMax])
			.range([height - M.bottom, M.top])
	);
	const yTicks = $derived(y.ticks(Math.min(6, Math.floor(height / 80))));
	// every 5 years, or every 10 when the plot is too narrow for the labels
	const xStep = $derived((width - M.left - M.right) / (years.length / 5) < 48 ? 10 : 5);
	const xTicks = $derived(
		years.filter(
			(yr) => yr === years.at(-1) || (yr % xStep === 0 && x(years.at(-1)) - x(yr) >= 44) // keep clear of the last year
		)
	);

	const paths = $derived(
		SERIES.map((key) => ({
			key,
			d: line()
				.x((r) => x(r.year))
				.y((r) => y(r[key]))
				.curve(curveMonotoneX)(rows)
		}))
	);

	// Direct labels at the line ends, nudged apart so they don't overlap
	const ends = $derived.by(() => {
		const last = rows.at(-1);
		const items = SERIES.map((key) => ({ key, v: last[key], y: y(last[key]) })).sort(
			(a, b) => a.y - b.y
		);
		const GAP = 40; // min px between label tops (name + value is ~30px)
		// Labels that would overlap form a group, spread GAP apart and centred on their
		// lines' ends (so a pair moves apart evenly); groups that then touch are merged.
		const groups = [];
		for (const it of items) {
			groups.push({ items: [it], target: it.y });
			while (groups.length > 1) {
				const b = groups.at(-1);
				const a = groups.at(-2);
				const top = (g) => g.target - ((g.items.length - 1) * GAP) / 2;
				if (top(b) >= top(a) + a.items.length * GAP) break;
				const all = [...a.items, ...b.items];
				groups.splice(-2, 2, { items: all, target: all.reduce((t, i) => t + i.y, 0) / all.length });
			}
		}
		return groups.flatMap((g) =>
			g.items.map((it, i) => ({ ...it, y: g.target + (i - (g.items.length - 1) / 2) * GAP }))
		);
	});

	const cross = $derived(crossing(rows));

	// ---- hover ----
	let hovering = $state(false);
	/** @type {{x: number, y: number}} */
	let pointer = $state({ x: 0, y: 0 });
	const row = $derived(rows.find((r) => r.year === year));

	function move(e) {
		// the hit area starts at the plot's top-left corner, not the svg's
		const rect = e.currentTarget.getBoundingClientRect();
		const px = e.clientX - rect.left + M.left;
		pointer = { x: px, y: e.clientY - rect.top + M.top };
		const yr = Math.round(x.invert(px));
		year = Math.max(years[0], Math.min(years.at(-1), yr));
		hovering = true;
	}

	const tooltipRows = $derived(
		row ? SERIES.map((key) => ({ key, v: row[key] })).sort((a, b) => b.v - a.v) : []
	);
	const flip = $derived(row ? x(row.year) > width * 0.6 : false);
</script>

<div class="relative" style:height={`${height}px`}>
	<svg {width} {height} class="block overflow-visible" role="img" aria-labelledby="d1-chart-desc">
		<desc id="d1-chart-desc">
			Line chart of the share of world electricity by source from 2000 to 2025. Renewables rise from
			18.7% to 33.7% while coal falls from 38.1% to 33.1%; renewables pass coal in 2025.
		</desc>

		<!-- grid + axes -->
		<g class="axis">
			<!-- just above the highest tick label -->
			<text x="0" y={y(yTicks.at(-1)) - 24} class="ytitle"
				>Share of global electricity generation</text
			>
			{#each yTicks as t (t)}
				<line
					x1={M.left}
					x2={width - M.right}
					y1={y(t)}
					y2={y(t)}
					class={t === 0 ? 'base' : 'grid'}
				/>
				<text x={M.left - 8} y={y(t)} dy="0.32em" text-anchor="end">{t}%</text>
			{/each}
			{#each xTicks as t (t)}
				<text x={x(t)} y={height - M.bottom + 20} text-anchor="middle">{t}</text>
			{/each}
		</g>

		<!-- selected year -->
		{#if row}
			<line
				x1={x(row.year)}
				x2={x(row.year)}
				y1={M.top}
				y2={height - M.bottom}
				class="rule"
				class:active={hovering}
			/>
		{/if}

		<!-- lines: grey first so coal and renewables sit on top -->
		{#each [...paths].reverse() as p (p.key)}
			<path
				d={p.d}
				class="line"
				class:main={p.key === 'Renewables' || p.key === 'Coal'}
				stroke={COLORS[p.key]}
			/>
		{/each}

		<!-- where renewables meet coal -->
		{#if cross}
			{@const cx = x(cross.x)}
			{@const cy = y(cross.y)}
			<circle {cx} {cy} r="16" class="halo" />
			<circle {cx} {cy} r="8" class="ring" />
			{#if width >= 600}
				<!-- above the coal line, with a short leader down to the ring -->
				{@const ny = y(rows.at(-3).Coal) - 44}
				<line x1={cx - 6} y1={ny + 26} x2={cx - 4} y2={cy - 9} class="leader" />
				<text x={cx - 6} y={ny} text-anchor="end" class="note">
					<tspan x={cx - 6} font-weight="700">{cross.year}: renewables overtake coal</tspan>
					<tspan x={cx - 6} dy="1.3em">for the first time</tspan>
				</text>
			{/if}
		{/if}

		<!-- dots at the selected year: drawn last to first, so renewables sits on top of coal -->
		{#if row}
			{#each [...SERIES].reverse() as key (key)}
				<circle cx={x(row.year)} cy={y(row[key])} r="4.5" fill={COLORS[key]} class="dot" />
			{/each}
		{/if}

		<!-- direct labels -->
		{#each ends as e (e.key)}
			<text x={width - M.right + LABEL_OFFSET} y={e.y} class="end" style:fill={LABEL_COLORS[e.key]}>
				<tspan
					x={width - M.right + LABEL_OFFSET}
					dy="-0.1em"
					font-weight={e.key === 'Renewables' || e.key === 'Coal' ? 700 : 500}>{e.key}</tspan
				>
				<tspan x={width - M.right + LABEL_OFFSET} dy="1.2em" class="num">{fmt(e.v)}</tspan>
			</text>
		{/each}

		<!-- hit area -->
		<rect
			x={M.left}
			y={M.top}
			width={Math.max(0, width - M.left - M.right)}
			height={Math.max(0, height - M.top - M.bottom)}
			fill="transparent"
			role="presentation"
			onpointermove={move}
			onpointerdown={move}
			onpointerleave={() => (hovering = false)}
		/>
	</svg>

	{#if hovering && row}
		<div
			class="tooltip"
			style:left={`${x(row.year) + (flip ? -14 : 14)}px`}
			style:top={`${Math.max(M.top, Math.min(pointer.y - 60, height - 190))}px`}
			style:transform={flip ? 'translateX(-100%)' : 'none'}
		>
			<p class="mb-1 font-bold">{row.year}</p>
			{#each tooltipRows as t (t.key)}
				<p class="flex items-center gap-2">
					<span class="swatch" style:background={COLORS[t.key]}></span>
					<span class="grow">{t.key}</span>
					<span class="num">{fmt(t.v)}</span>
				</p>
			{/each}
		</div>
	{/if}
</div>

<style>
	.axis text {
		font-family: var(--font-secondary);
		font-size: 12px;
		fill: var(--ink-soft);
	}
	.axis .ytitle {
		font-family: var(--font-body);
		font-size: 13px;
		fill: var(--ink-soft);
	}
	.grid {
		stroke: var(--ink);
		stroke-opacity: 0.1;
	}
	.base {
		stroke: var(--ink);
		stroke-opacity: 0.4;
	}
	.rule {
		stroke: var(--ink);
		stroke-opacity: 0.3;
		stroke-dasharray: 3 3;
	}
	.rule.active {
		stroke-opacity: 0.6;
		stroke-dasharray: none;
	}
	.line {
		fill: none;
		stroke-width: 2;
		stroke-opacity: 0.5; /* the other energies recede; renewables and coal are .main */
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.line.main {
		stroke-opacity: 1;
		stroke-width: 3.5;
	}
	.dot {
		stroke: var(--gap);
		stroke-width: 2;
	}
	.halo {
		fill: var(--color-pistachio);
		fill-opacity: 0.35;
	}
	.ring {
		fill: none;
		stroke: var(--ink);
		stroke-width: 2;
	}
	.leader {
		stroke: var(--ink);
		stroke-width: 1;
	}
	.note {
		font-size: 14px;
		fill: var(--ink);
	}
	/* names and values take their line's colour (set inline) */
	.end {
		font-size: 13px;
	}
	.num {
		font-family: var(--font-secondary);
	}
	.end .num {
		font-size: 12px;
	}
	.tooltip {
		position: absolute;
		pointer-events: none;
		min-width: 12rem;
		padding: 0.5rem 0.75rem;
		border-radius: 6px;
		border: 1px solid rgb(243 239 230 / 0.15);
		background: var(--panel);
		backdrop-filter: blur(4px);
		box-shadow: 0 4px 16px rgb(0 0 0 / 0.3);
		font-size: 13px;
		line-height: 1.6;
		color: var(--ink);
	}
	.tooltip p {
		margin: 0;
	}
	.swatch {
		display: inline-block;
		width: 10px;
		height: 10px;
		border-radius: 50%;
	}
</style>
