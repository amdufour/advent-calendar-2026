<script>
	// Dec 17 · Terrorism deaths at their lowest since 2007. Two views, the same three kinds of
	// victims in both, in shades of grapefruit: deaths, injuries, hostages.
	// 1. People killed, injured or taken hostage each year, 2007 to 2025, as bars hanging down
	//    from the top (the fewer, the shorter). 2007–2010: deaths only, read off the report's
	//    chart, hatched.
	// 2. Small multiples: the six countries where deaths fell most since a peak before 2021, each
	//    a stacked area on its own scale. Hovering one shows that year in all.
	// No data table: IEP's licence doesn't allow passing the data on.
	import { onMount } from 'svelte';
	import { asset } from '$app/paths';
	import { scaleBand, scaleLinear } from 'd3-scale';
	import { area, curveCatmullRom } from 'd3-shape';
	import { FILE, KINDS, fmt, pct } from './data.js';

	/** @typedef {import('./data.js').Data} Data */
	/** @typedef {import('./data.js').Year} Year */
	/** @typedef {import('./data.js').Country} Country */

	/** @type {Data | null} */
	let data = $state.raw(null);
	let failed = $state(false);
	onMount(async () => {
		try {
			const res = await fetch(asset(FILE));
			if (!res.ok) throw new Error(res.statusText);
			data = await res.json();
		} catch (e) {
			console.error(e);
			failed = true;
		}
	});

	// desktop: the bars and the six countries side by side, so both fit one screen
	let pageW = $state(0);
	const side = $derived(pageW >= 1000);
	const GUTTER = 40;
	/** the bars' width: a little over half the page beside the countries, else all of it */
	const width = $derived(side ? Math.floor((pageW - GUTTER) * 0.56) : pageW);
	/** the countries' width */
	const multW = $derived(side ? pageW - GUTTER - width : pageW);
	const wide = $derived(width >= 600);
	const years = $derived(data?.years ?? []);
	const first = $derived(data?.first ?? 2011);
	const total = (/** @type {Year} */ d) => d.deaths + (d.injuries ?? 0) + (d.hostages ?? 0);
	const full = $derived(years.filter((d) => d.injuries !== null));
	const peak = $derived(full.length ? full.reduce((a, b) => (total(b) > total(a) ? b : a)) : null);
	const latest = $derived(years.at(-1) ?? null);
	const before = $derived(years.at(-2) ?? null);
	const deathPeak = $derived(
		years.length ? years.reduce((a, b) => (b.deaths > a.deaths ? b : a)) : null
	);

	// ---- 1. the bars, hanging from the top ----
	// wide: room on the right for the kinds' names and 2025's values, measured once drawn
	let labelW = $state(120);
	/** @type {SVGTextElement[]} */
	const labelEls = $state([]);
	$effect(() => {
		const w = Math.max(0, ...labelEls.filter(Boolean).map((el) => el.getBBox().width));
		if (w > 0 && Math.abs(w - labelW) > 1) labelW = Math.ceil(w);
	});
	const M = $derived(
		wide
			? { top: 46, right: labelW + 20, bottom: 12, left: 52 }
			: { top: 46, right: 8, bottom: 12, left: 44 }
	);
	const H = $derived(side ? 420 : wide ? 380 : 300);
	const x = $derived(
		scaleBand()
			.domain(years.map((d) => String(d.year)))
			.range([M.left, width - M.right])
			.padding(0.22)
	);
	const y = $derived(
		scaleLinear()
			.domain([0, 35000])
			.range([M.top, H - M.bottom])
	);
	const bx = (/** @type {number} */ yr) => x(String(yr)) ?? 0;
	/** each year's stack, from the baseline down (before 2011: deaths only) */
	const stacks = $derived(
		years.map((d) => {
			let below = 0;
			const parts = KINDS.filter((k) => d[/** @type {keyof Year} */ (k.key)] !== null).map((k) => {
				const v = /** @type {number} */ (d[/** @type {keyof Year} */ (k.key)]);
				const p = { ...k, v, a: below, b: below + v };
				below += v;
				return p;
			});
			return { d, parts, partial: d.injuries === null };
		})
	);
	const lastStack = $derived(stacks.at(-1));
	/**
	 * where a bar's label goes: centred under it; the latest's, on wide, below the kinds' names
	 * too (with a leader when that moves it down), and on phones right-aligned with its bar and
	 * below the bars its text spans
	 */
	/** 2023: the 7 October attack in Israel (5,900 of the year's 6,200 more victims) */
	const oct7 = $derived(years.find((d) => d.year === 2023) ?? null);
	const noteAt = (/** @type {Year} */ d) => {
		const centre = bx(d.year) + x.bandwidth() / 2;
		const own = y(total(d)) + 18;
		if (d !== years.at(-1)) return { x: centre, y: own, anchor: 'middle', leader: false, lx: 0 };
		// the latest, emphasised: right-aligned with its bar, in the clear space below the bars
		// it spans (and, wide, below the 7 October label), a leader down from its bar
		const right = bx(d.year) + x.bandwidth();
		const spans = years.slice(-Math.ceil((wide ? 190 : 130) / Math.max(1, x.step())));
		const clear = y(Math.max(...spans.map(total))) + 30;
		const below = wide && oct7 ? y(total(oct7)) + 86 : 0;
		const at = Math.max(own + 10, clear, below);
		return { x: right, y: at, anchor: 'end', leader: true, lx: centre };
	};
	const yearLabels = $derived(
		new Set(
			!wide
				? [2007, 2011, 2016, 2020, 2025]
				: x.step() < 36
					? [2007, 2010, 2013, 2016, 2019, 2022, 2025]
					: years.map((d) => d.year)
		)
	);

	// the kinds' names (wide), centred on 2025's bands, nudged apart when too close
	const endLabels = $derived.by(() => {
		if (!lastStack) return [];
		const out = lastStack.parts.map((p) => ({ ...p, at: y((p.a + p.b) / 2) }));
		const MIN = 36;
		for (let i = 1; i < out.length; i++) {
			if (out[i].at - out[i - 1].at < MIN) out[i].at = out[i - 1].at + MIN;
		}
		return out;
	});

	/** @type {Year | null} */
	let onBar = $state.raw(null);
	const pickBar = (/** @type {PointerEvent} */ e) => {
		const box = /** @type {Element} */ (e.currentTarget).getBoundingClientRect();
		const px = e.clientX - box.left;
		onBar =
			years.find((d) => Math.abs(bx(d.year) + x.bandwidth() / 2 - px) <= x.step() / 2) ?? null;
	};
	let tipW = $state(240);
	const tipLeft = (/** @type {number} */ px) =>
		Math.max(0, Math.min(width - tipW, px > width / 2 ? px - tipW - 14 : px + 14));

	// ---- 2. the six countries ----
	const cols = $derived(!side && multW >= 900 ? 3 : 2);
	const GAP = 24;
	const cellW = $derived((multW - GAP * (cols - 1)) / cols);
	// hanging down from the top, like the bars; the years under them
	const C = { top: 2, right: 4, bottom: 22, left: 4 };
	const cellH = $derived(side ? 96 : wide ? 130 : 110);
	const cx = $derived(
		scaleLinear()
			.domain([first, years.at(-1)?.year ?? 2025])
			.range([C.left, cellW - C.right])
	);
	/** a country's stacked areas, hanging down, deaths at the baseline, on its own scale */
	const shape = (/** @type {Country} */ c) => {
		const tops = c.deaths.map((_, i) => c.deaths[i] + c.injuries[i] + c.hostages[i]);
		const cy = scaleLinear()
			.domain([0, Math.max(...tops)])
			.range([C.top, cellH - C.bottom]);
		const below = c.deaths.map(() => 0);
		const layers = KINDS.map((k) => {
			const vals = c[/** @type {'deaths' | 'injuries' | 'hostages'} */ (k.key)];
			const pts = vals.map((v, i) => {
				const p = { yr: first + i, a: below[i], b: below[i] + v };
				below[i] += v;
				return p;
			});
			const path = area()
				.curve(curveCatmullRom.alpha(0.5))
				.x((p) => cx(/** @type {any} */ (p).yr))
				.y0((p) => cy(/** @type {any} */ (p).a))
				.y1((p) => cy(/** @type {any} */ (p).b))(/** @type {any} */ (pts));
			return { ...k, path };
		});
		return { cy, layers, tops };
	};
	/** @type {number | null} */
	let onYear = $state(null);
	const pickYear = (/** @type {PointerEvent} */ e) => {
		const box = /** @type {Element} */ (e.currentTarget).getBoundingClientRect();
		const yr = Math.round(cx.invert(e.clientX - box.left));
		onYear = Math.max(first, Math.min(years.at(-1)?.year ?? 2025, yr));
	};
</script>

<!-- the years read off the report's chart: a hatch -->
<svg width="0" height="0" class="absolute" aria-hidden="true">
	<defs>
		<pattern
			id="day17-hatch"
			width="5"
			height="5"
			patternUnits="userSpaceOnUse"
			patternTransform="rotate(45)"
		>
			<rect width="5" height="5" fill="rgb(248 117 117 / 0.12)" />
			<line x1="0" y1="0" x2="0" y2="5" stroke="rgb(248 117 117 / 0.8)" stroke-width="1.4" />
		</pattern>
	</defs>
</svg>

{#snippet key(/** @type {boolean} */ hatch)}
	<div class="key">
		{#each KINDS as k (k.key)}
			<span class="flex items-center gap-1.5"
				><span class="swatch" style:background={k.color}></span>{k.name}</span
			>
		{/each}
		{#if hatch}
			<span class="flex items-center gap-1.5"
				><span class="swatch hatch"></span>Deaths only, from the report’s chart</span
			>
		{/if}
	</div>
{/snippet}

<div bind:clientWidth={pageW} class="flex w-full flex-col gap-6 pb-8">
	{#if failed}
		<p class="text-(--ink-soft)">The data couldn’t be loaded. Try refreshing the page.</p>
	{:else if data && peak && latest && before && deathPeak && lastStack && width}
		<div class="pair" class:side style:--gutter="{GUTTER}px">
			<div class="col">
				<!-- 1. victims a year -->
				<section class="flex flex-col gap-3">
					<h3 class="chart-title">People killed, injured or taken hostage in terrorist attacks</h3>
					{@render key(true)}
					<div class="relative" style:height="{H}px">
						<svg
							{width}
							height={H}
							class="block overflow-visible"
							role="img"
							aria-labelledby="d17-bars"
							onpointermove={pickBar}
							onpointerleave={() => (onBar = null)}
						>
							<desc id="d17-bars">
								People killed, injured or taken hostage in terrorist attacks each year: {fmt(
									total(peak)
								)}
								at the peak in {peak.year}, {fmt(total(latest))} in {latest.year}. Deaths: {fmt(
									deathPeak.deaths
								)} at their peak in {deathPeak.year}, {fmt(latest.deaths)} in {latest.year}, the
								fewest since
								{years[0].year}.
							</desc>

							<g class="axis">
								{#each [10000, 20000, 30000] as k (k)}
									<line x1={M.left} x2={width - M.right} y1={y(k)} y2={y(k)} class="grid" />
									<text x={M.left - 8} y={y(k)} dy="0.32em" text-anchor="end">{fmt(k)}</text>
								{/each}
								<text x="0" y="12">People a year</text>
							</g>

							{#each stacks as s (s.d.year)}
								<g class:dim={onBar && onBar !== s.d}>
									{#each s.parts as p (p.key)}
										<rect
											x={bx(s.d.year)}
											y={y(p.a)}
											width={x.bandwidth()}
											height={Math.max(0, y(p.b) - y(p.a) - (p === s.parts.at(-1) ? 0 : 1))}
											fill={s.partial ? 'url(#day17-hatch)' : p.color}
										/>
									{/each}
								</g>
								{#if yearLabels.has(s.d.year)}
									<text
										x={bx(s.d.year) + x.bandwidth() / 2}
										y={M.top - 8}
										text-anchor="middle"
										class="year"
										class:strong={s.d === latest || s.d === peak}>{s.d.year}</text
									>
								{/if}
							{/each}
							<line x1={M.left} x2={width - M.right} y1={y(0)} y2={y(0)} class="base" />

							<!-- 2023: the 7 October attack in Israel, most of that year's rise (wide: under the
     bar; phones: beside it, left, at its end) -->
							{#if oct7}
								{#if wide}
									<text
										x={bx(oct7.year) + x.bandwidth() / 2}
										y={y(total(oct7)) + 18}
										text-anchor="middle"
										class="note"
									>
										<tspan class="strong">7 October</tspan>
										<tspan x={bx(oct7.year) + x.bandwidth() / 2} dy="1.3em">attack in Israel</tspan>
									</text>
								{:else}
									<text
										x={bx(oct7.year) - 4}
										y={y(total(oct7))}
										dy="-0.2em"
										text-anchor="end"
										class="note strong">7 Oct</text
									>
								{/if}
							{/if}
							<!-- the peak and the latest, under their bars (wide: centred; phones: the latest
					     right-aligned with its bar, the chart's edge) -->
							{#each [peak, latest] as d (d.year)}
								{@const l = noteAt(d)}
								{#if l.leader}
									<line x1={l.lx} x2={l.lx} y1={y(total(d)) + 3} y2={l.y - 22} class="leader" />
								{/if}
								<text x={l.x} y={l.y} text-anchor={l.anchor} class="note">
									<tspan class="strong" class:big={d === latest}>{fmt(total(d))}</tspan
									>{#if d === latest && wide}<tspan dx="0.35em">people</tspan>{/if}
									<tspan x={l.x} dy="1.3em"
										>{d === latest
											? wide
												? `the fewest since ${first}`
												: 'people, the fewest'
											: 'the peak'}</tspan
									>
								</text>
							{/each}

							{#if wide}
								{#each endLabels as p, i (p.key)}
									<line
										x1={bx(latest.year) + x.bandwidth() + 4}
										x2={bx(latest.year) + x.bandwidth() + 12}
										y1={y((p.a + p.b) / 2)}
										y2={p.at}
										class="leader"
									/>
									<text
										bind:this={labelEls[i]}
										x={bx(latest.year) + x.bandwidth() + 16}
										y={p.at}
										class="end-label"
									>
										<tspan dy="-0.2em">{p.name}</tspan>
										<tspan x={bx(latest.year) + x.bandwidth() + 16} dy="1.2em" class="val"
											>{fmt(p.v)}</tspan
										>
									</text>
								{/each}
							{/if}
						</svg>

						{#if onBar}
							{@const s = stacks.find((t) => t.d === onBar)}
							<div
								class="tooltip"
								bind:offsetWidth={tipW}
								style:left="{tipLeft(bx(onBar.year) + x.bandwidth())}px"
								style:top="{M.top + 10}px"
							>
								<div class="tip-year">{onBar.year}</div>
								{#if s && !s.partial}
									<div class="tip-stats">
										<span class="big">{fmt(total(onBar))}</span><span class="unit">people</span>
									</div>
									<div class="tip-grid mt-1">
										{#each s.parts as p (p.key)}
											<span class="flex items-center gap-1.5"
												><span class="swatch small" style:background={p.color}></span>{p.verb}</span
											>
											<span class="num">{fmt(p.v)}</span>
										{/each}
									</div>
								{:else}
									<div class="tip-stats">
										<span class="big">{fmt(onBar.deaths)}</span><span class="unit">killed</span>
									</div>
									<div class="tip-note">
										Read off the report’s chart (±100); no injuries or hostages before {first}.
									</div>
								{/if}
								{#if onBar.countries}
									<div class="tip-sec tip-note">
										{onBar.countries} countries had at least one death.
									</div>
								{/if}
							</div>
						{/if}
					</div>
				</section>
			</div>
			<div class="col">
				<!-- 2. where deaths fell most -->
				<section class="flex flex-col gap-3">
					<h3 class="chart-title">Where deaths fell most</h3>
					<p class="m-0 font-secondary text-xs text-(--ink-soft)">
						People a year, {first}–{latest.year}, each country on its own scale. Hover to compare a
						year.
					</p>
					{#if !side}{@render key(false)}{/if}
					<div
						class="grid"
						style:grid-template-columns="repeat({cols}, minmax(0, 1fr))"
						style:gap="20px {GAP}px"
					>
						{#each data.countries as c (c.iso)}
							{@const sh = shape(c)}
							{@const i = onYear === null ? null : onYear - first}
							<div class="cell">
								<div class="cell-head">
									<span class="cell-name">{c.name}</span>
									<span class="cell-change">{pct(c.peak, c.last)}</span>
								</div>
								<div class="cell-sub">
									{#if i === null}
										Deaths: {fmt(c.peak)} in {c.peakYear}, {fmt(c.last)} in {latest.year}
									{:else}
										<span class="text-(--ink)">{onYear}</span>
										{#each KINDS as k (k.key)}
											<span class="inline-flex items-center gap-1 pl-2"
												><span class="swatch tiny" style:background={k.color}></span>{fmt(
													c[/** @type {'deaths' | 'injuries' | 'hostages'} */ (k.key)][i]
												)}</span
											>
										{/each}
									{/if}
								</div>
								<svg
									width={cellW}
									height={cellH}
									class="block overflow-visible"
									role="img"
									aria-label="{c.name}: {fmt(
										c.peak
									)} people killed at the peak in {c.peakYear}, {fmt(c.last)} in {latest.year}"
									onpointermove={pickYear}
									onpointerleave={() => (onYear = null)}
								>
									<!-- the curve can overshoot a zero: kept below the baseline -->
									<clipPath id="d17-clip-{c.iso}">
										<rect x="0" y={C.top} width={cellW} height={cellH - C.top} />
									</clipPath>
									<g clip-path="url(#d17-clip-{c.iso})">
										{#each sh.layers as l (l.key)}
											<path d={l.path} fill={l.color} class="c-area" />
										{/each}
									</g>
									<line x1={C.left} x2={cellW - C.right} y1={C.top} y2={C.top} class="base" />
									{#if onYear !== null}
										<line
											x1={cx(onYear)}
											x2={cx(onYear)}
											y1={C.top}
											y2={cellH - C.bottom}
											class="cross"
										/>
									{/if}
									<text x={cx(first)} y={cellH - 2} class="c-year">{first}</text>
									<text x={cx(latest.year)} y={cellH - 2} text-anchor="end" class="c-year"
										>{latest.year}</text
									>
								</svg>
							</div>
						{/each}
					</div>
				</section>
			</div>
		</div>

		<div class="max-w-[70ch] font-secondary text-xs text-(--ink-soft)">
			<p class="m-0">
				Notes. Victims of terrorism as the Institute for Economics &amp; Peace counts them, from
				Dragonfly’s TerrorismTracker; incidents (attacks, not people) are left out. Deaths for
				2007–2010 are read off the report’s chart, to within about 100; the data file, and the
				injuries and hostages, start in {first}. The six countries are those where deaths fell most
				since a peak before 2021, and by 80% or more; Israel’s fall since the 7 October 2023 attacks
				is left out, a single year not yet a trend. Deaths in the West rose in {latest.year}, to 57.
				IEP’s licence doesn’t allow sharing its data, so there is no table here.
			</p>
		</div>
	{/if}
</div>

<style>
	.pair,
	.col {
		display: flex;
		flex-direction: column;
		gap: 24px;
	}
	.pair.side {
		display: grid;
		grid-template-columns: 56fr 44fr;
		column-gap: var(--gutter);
		align-items: start;
	}
	.chart-title {
		margin: 1rem 0 0;
		font-size: 15px;
		font-weight: 600;
		color: var(--ink);
	}
	.key {
		display: flex;
		flex-wrap: wrap;
		gap: 6px 14px;
		font-size: 13px;
		color: var(--ink-soft);
	}
	.swatch {
		display: inline-block;
		width: 12px;
		height: 12px;
		border-radius: 2px;
		flex-shrink: 0;
	}
	.swatch.small {
		width: 10px;
		height: 10px;
	}
	.swatch.tiny {
		width: 8px;
		height: 8px;
	}
	.swatch.hatch {
		background: repeating-linear-gradient(
			45deg,
			rgb(248 117 117 / 0.8) 0 1.4px,
			rgb(248 117 117 / 0.12) 1.4px 4px
		);
	}
	.axis text,
	.year,
	.c-year {
		fill: var(--ink-soft);
		font-family: var(--font-secondary);
		font-size: 12px;
	}
	.year.strong {
		fill: var(--ink);
		font-weight: 700;
	}
	.grid {
		stroke: rgb(243 239 230 / 0.1);
	}
	.base {
		stroke: rgb(243 239 230 / 0.45);
	}
	g rect {
		transition: opacity 0.15s;
	}
	.dim rect {
		opacity: 0.45;
	}
	.note {
		fill: var(--ink);
		font-size: 13px;
		paint-order: stroke;
		stroke: var(--gap);
		stroke-width: 4px;
		stroke-linejoin: round;
	}
	.strong {
		font-weight: 700;
	}
	.note .big {
		font-family: var(--font-secondary);
		font-size: 24px;
	}
	.leader {
		stroke: var(--ink-soft);
	}
	.end-label {
		fill: var(--ink);
		font-size: 13px;
	}
	.end-label .val {
		fill: var(--ink-soft);
		font-family: var(--font-secondary);
		font-size: 12px;
	}
	.cell-head {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: 8px;
	}
	.cell-name {
		font-size: 14px;
		font-weight: 600;
		color: var(--ink);
	}
	.cell-change {
		font-family: var(--font-secondary);
		font-size: 12px;
		color: var(--ink-soft);
	}
	.cell-sub {
		min-height: 1.5em;
		margin-bottom: 4px;
		font-family: var(--font-secondary);
		font-size: 12px;
		color: var(--ink-soft);
	}
	.c-area {
		stroke: var(--gap);
		stroke-width: 0.6;
	}
	.cross {
		stroke: rgb(243 239 230 / 0.6);
	}
	.tooltip {
		position: absolute;
		z-index: 20;
		width: max-content;
		max-width: 280px;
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
	.tip-grid {
		display: grid;
		grid-template-columns: auto auto;
		column-gap: 14px;
		align-items: baseline;
	}
	.tip-grid .num {
		text-align: right;
		font-family: var(--font-secondary);
		font-variant-numeric: tabular-nums;
	}
	.tip-sec {
		margin-top: 8px;
		padding-top: 8px;
		border-top: 1px solid rgb(243 239 230 / 0.14);
	}
</style>
