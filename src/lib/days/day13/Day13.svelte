<script>
	// Dec 13 · Lebanon abolishes the death penalty. One timeline, two charts sharing its years:
	// above, the countries that have abolished the death penalty for all crimes, a step that rises
	// from Venezuela in 1863 to Lebanon, the 114th, in 2026, stacked by Amnesty's region (Lebanon is
	// the first in the Middle East and North Africa); over it, a dashed line for the countries
	// abolitionist in law or practice (no execution for 10 years or more). Below, pointing down from
	// the same axis, the countries that carried out at least one execution each year since 1980:
	// fewer and fewer. The executions themselves (minimums; China's thousands not counted) are in
	// the tooltip and the text, not drawn.
	// The years before 1960 are squeezed into a separate piece on the left, cut off by a gap.
	// Phones: the keys above and under the chart.
	import { onMount } from 'svelte';
	import { asset } from '$app/paths';
	import { scaleLinear } from 'd3-scale';
	import { area, line, curveStepAfter } from 'd3-shape';
	import {
		FILES,
		FIRST,
		LAST,
		SPLIT,
		EX_FIRST,
		WITH_CHINA,
		REGIONS,
		parse,
		list,
		fmt
	} from './data.js';

	/** @typedef {import('./data.js').Year} Year */

	/** @type {Year[]} */
	let years = $state.raw([]);
	let failed = $state(false);
	onMount(async () => {
		try {
			const texts = await Promise.all(
				Object.values(FILES).map(async (f) => {
					const res = await fetch(asset(encodeURI(f)));
					if (!res.ok) throw new Error(res.statusText);
					return res.text();
				})
			);
			const [abolition, yrs, executions, early, practice, regions] = texts;
			years = parse({ abolition, years: yrs, executions, early, practice, regions });
		} catch (e) {
			console.error(e);
			failed = true;
		}
	});

	let width = $state(0);
	let innerHeight = $state(800);
	const wide = $derived(width >= 700);
	const start = FIRST;
	const shown = $derived(years);

	// the two panels, one above the other, the years between them
	// wide: room on the right for the regions' names
	// (measured once drawn: the longest name, plus the gap before it and a hair after)
	let labelW = $state(180);
	const M = $derived(wide ? { left: 46, right: labelW + 12 } : { left: 38, right: 10 });
	/** @type {SVGTextElement[]} */
	const labelEls = $state([]);
	$effect(() => {
		const w = Math.max(0, ...labelEls.filter(Boolean).map((el) => el.getComputedTextLength()));
		if (w > 0 && Math.abs(w - labelW) > 1) labelW = Math.ceil(w);
	});
	const H1 = $derived(wide ? Math.round(Math.max(220, Math.min(320, innerHeight * 0.36))) : 220);
	const H2 = $derived(Math.round(H1 * 0.55));
	const T0 = $derived(wide ? 30 : 76); // top of the abolitions' panel (phones: room for Lebanon's label under the title)
	const T1 = $derived(T0 + H1); // its baseline
	const GAP = 30; // the years, between the two
	const B0 = $derived(T1 + GAP); // the executions' baseline
	const B1 = $derived(B0 + H2);
	const height = $derived(B1 + 8);

	const MAX_A = 160;
	const MAX_E = 50; // countries carrying out executions
	// time, in two pieces cut apart by a gap: 1863 to 1959 squeezed on the left (nine countries in
	// a century), the years since at full width, so the executions' bars have room
	const BREAK = 1960;
	const CUT = $derived(wide ? 36 : 20); // the gap between the two pieces
	/** the two pieces' x ranges: [start, end] */
	const pieces = $derived.by(() => {
		const x0 = M.left;
		const x1 = width - M.right;
		const xa = x0 + (x1 - x0 - CUT) * (wide ? 0.15 : 0.12);
		return [
			[x0, xa],
			[xa + CUT, x1]
		];
	});
	const early = $derived(
		scaleLinear()
			.domain([start, BREAK])
			.range(/** @type {[number, number]} */ (pieces[0]))
	);
	const late = $derived(
		scaleLinear()
			.domain([BREAK, LAST + 1])
			.range(/** @type {[number, number]} */ (pieces[1]))
	);
	/** a year's left edge */
	const t = (/** @type {number} */ yr) => (yr < BREAK ? early(yr) : late(yr));
	/** the year under an x, or NaN in the gap */
	const yearAt = (/** @type {number} */ x) =>
		x <= pieces[0][1] ? early.invert(x) : x >= pieces[1][0] ? late.invert(x) : NaN;
	const yA = $derived(scaleLinear().domain([0, MAX_A]).range([T1, T0]));
	const yE = $derived(scaleLinear().domain([0, MAX_E]).range([B0, B1]));
	/** a year's column width (narrower before the break) */
	const colOf = (/** @type {number} */ yr) => {
		const sc = yr < BREAK ? early : late;
		return sc(yr + 1) - sc(yr);
	};
	const col = $derived(colOf(LAST));
	const barW = $derived(Math.max(2.5, col * 0.72));
	const bt = (/** @type {number} */ yr) => t(yr) + (colOf(yr) - barW) / 2;
	const mid = (/** @type {number} */ yr) => t(yr) + colOf(yr) / 2;

	const aTicks = [50, 100, 150];
	const eTicks = [20, 40];
	const yearTicks = $derived(
		wide ? [1863, 1900, 1960, 1980, 2000, 2020] : [1863, 1960, 1990, 2020]
	);

	// the abolitions: a step, each year's count held to the next, in each piece (the early one
	// closed at the cut, at 1959's count), stacked by region, with the total's edge on top
	const stepParts = $derived.by(() => {
		if (!shown.length) return [];
		const before = shown.filter((d) => d.year < BREAK);
		const after = shown.filter((d) => d.year >= BREAK);
		const parts = [
			{ sc: early, pts: [...before, { ...before[before.length - 1], year: BREAK }] },
			{ sc: late, pts: [...after, { ...after[after.length - 1], year: LAST + 1 }] }
		];
		return parts.map(({ sc, pts }, i) => {
			const x = (/** @type {any} */ d) => sc(d.year);
			const bands = REGIONS.map((g, k) => {
				const below = (/** @type {Year} */ d) =>
					REGIONS.slice(0, k).reduce((sum, h) => sum + d.byRegion[h.key], 0);
				const path =
					area()
						.x(x)
						.y0((/** @type {any} */ d) => yA(below(d)))
						.y1((/** @type {any} */ d) => yA(below(d) + d.byRegion[g.key]))
						.curve(curveStepAfter)(/** @type {any} */ (pts)) ?? '';
				return { key: g.key, color: g.color, path };
			});
			return {
				i,
				bands,
				line:
					line()
						.x(x)
						.y((/** @type {any} */ d) => yA(d.countries))
						.curve(curveStepAfter)(/** @type {any} */ (pts)) ?? ''
			};
		});
	});
	// in law or practice: a grey band from the abolitions for all crimes up to Amnesty's count of
	// abolitionist countries in law or practice, from 1981; a gap where a year is missing (2007)
	const practiceArea = $derived.by(() => {
		const pts = shown.filter((d) => d.year >= 1981);
		if (!pts.length) return '';
		const all = [...pts, { ...pts[pts.length - 1], year: LAST + 1 }];
		return (
			area()
				.defined((/** @type {any} */ d) => d.practice !== null)
				.x((/** @type {any} */ d) => late(d.year))
				.y0((/** @type {any} */ d) => yA(d.countries))
				.y1((/** @type {any} */ d) => yA(d.practice))
				.curve(curveStepAfter)(/** @type {any} */ (all)) ?? ''
		);
	});
	const last = $derived(years.find((d) => d.year === LAST));
	const latest = $derived(years.findLast((d) => d.executions !== null));

	const executingYears = $derived(shown.filter((d) => d.executing !== null));
	const peak = $derived(
		executingYears.reduce(
			(a, d) => ((d.executing ?? 0) > (a?.executing ?? 0) ? d : a),
			/** @type {Year | undefined} */ (undefined)
		)
	);
	// wide: each region named at the right end of the stack, centred on its band (and the grey
	// band of the countries abolitionist in law or practice), pushed apart where they'd touch
	const endLabels = $derived.by(() => {
		if (!wide || !last) return [];
		let base = 0;
		const out = REGIONS.map((g) => {
			const n = last.byRegion[g.key];
			const lb = { key: g.key, name: g.name, color: g.color, y: yA(base + n / 2) };
			base += n;
			return lb;
		});
		if (last.practice !== null)
			out.push({
				key: 'practice',
				name: 'Abolished in law or practice',
				color: 'var(--color-grey-darker)',
				y: yA((last.countries + last.practice) / 2)
			});
		const GAP_Y = 17;
		// from the bottom up, each at least a line above the one below
		for (let k = 1; k < out.length; k++) out[k].y = Math.min(out[k].y, out[k - 1].y - GAP_Y);
		return out;
	});
	const firstYear = $derived(years.find((d) => d.countries > 0));
	const y1977 = $derived(years.find((d) => d.year === 1977));
	const regionOf = (/** @type {string} */ k) => REGIONS.find((g) => g.key === k);

	// ---- hover ----
	let active = $state(/** @type {number | null} */ (null));
	let pointerY = $state(0);
	let clientY = $state(0); // the pointer in the window, to keep the tooltip on screen
	let tipH = $state(0);
	const hovered = $derived(years.find((d) => d.year === active));
	function move(/** @type {PointerEvent} */ e) {
		const r = /** @type {Element} */ (e.currentTarget).getBoundingClientRect();
		const yr = Math.floor(yearAt(e.clientX - r.left + M.left));
		active = yr >= start && yr <= LAST ? yr : null;
		pointerY = e.clientY - r.top + T0;
		clientY = e.clientY;
	}
	function leave(/** @type {PointerEvent} */ e) {
		if (e.pointerType !== 'touch') active = null;
	}
	function outside(/** @type {PointerEvent} */ e) {
		if (active !== null && !(e.target instanceof Element && e.target.closest('[data-chart]')))
			active = null;
	}
	const flip = $derived(hovered ? t(hovered.year) > width * 0.55 : false);
	const TIP_W = 260;
	// the tooltip's top: by the pointer, but inside the window (8px clear) and, when it can, inside
	// the chart
	const tipTop = $derived.by(() => {
		const winTop = pointerY - clientY + 8;
		const winBottom = pointerY + (innerHeight - clientY) - 8 - tipH;
		const top = Math.min(pointerY - 40, height - tipH, winBottom);
		return Math.max(top, winTop, 0);
	});

	// the summary under the chart
	const share = $derived.by(() => {
		if (!latest?.groups || !latest.executions) return null;
		const iran = latest.groups.Iran;
		return { iran, iranPct: Math.round((iran / latest.executions) * 100) };
	});
	const ordinal = (/** @type {number} */ n) =>
		`${n}${n % 100 >= 11 && n % 100 <= 13 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th')}`;
</script>

<svelte:window bind:innerHeight onpointerdown={outside} />

{#snippet regionKey()}
	<div class="key">
		{#each REGIONS as g (g.key)}
			<span class="flex items-center gap-1.5">
				<span class="swatch" style:background={g.color}></span>{g.name}
			</span>
		{/each}
		<span class="flex items-center gap-1.5">
			<svg width="12" height="12" aria-hidden="true"
				><rect width="12" height="12" rx="2" class="practice" /></svg
			>Abolished in law or practice
		</span>
	</div>
{/snippet}

<div bind:clientWidth={width} class="flex w-full flex-col gap-5 pb-8">
	{#if failed}
		<p class="text-(--ink-soft)">The data couldn’t be loaded. Try refreshing the page.</p>
	{:else if years.length && last && latest && width}
		{#if !wide}
			{@render regionKey()}
		{/if}
		<div class="relative" data-chart style:height="{height}px">
			<svg {width} {height} class="block overflow-visible" role="img" aria-labelledby="d13-desc">
				<desc id="d13-desc">
					Countries that have abolished the death penalty for all crimes, by region, from 1 in {FIRST}
					to {last.countries} in {LAST} with Lebanon; {last.practice} have abolished it in law or practice.
					Below, the countries that carried out executions each year since {EX_FIRST}: {peak?.executing}
					in {peak?.year}, {latest.executing} in {latest.year}.
				</desc>

				<!-- the panels' titles -->
				<text x={M.left} y={wide ? T0 - 16 : 14} class="title">
					{wide
						? 'Countries that have abolished the death penalty for all crimes'
						: 'Countries that abolished it'}
				</text>

				<g class="axis">
					{#each aTicks as k (k)}
						{#each pieces as [a, b] (a)}
							<line x1={a} x2={b} y1={yA(k)} y2={yA(k)} class="grid" />
						{/each}
						<text x={M.left - 8} y={yA(k)} dy="0.32em" text-anchor="end">{k}</text>
					{/each}
					{#each eTicks as k (k)}
						{#each pieces as [a, b] (a)}
							<line x1={a} x2={b} y1={yE(k)} y2={yE(k)} class="grid" />
						{/each}
						<text x={M.left - 8} y={yE(k)} dy="0.32em" text-anchor="end">{k}</text>
					{/each}
					{#each pieces as [a, b] (a)}
						<line x1={a} x2={b} y1={T1} y2={T1} class="base" />
						<line x1={a} x2={b} y1={B0} y2={B0} class="base" />
					{/each}
					{#each yearTicks as k (k)}
						<line x1={mid(k)} x2={mid(k)} y1={T1} y2={T1 + 4} class="base" />
						<line x1={mid(k)} x2={mid(k)} y1={B0 - 4} y2={B0} class="base" />
						<text
							x={k === start ? t(k) : mid(k)}
							y={T1 + GAP / 2}
							dy="0.34em"
							text-anchor={k === start ? 'start' : 'middle'}>{k}</text
						>
					{/each}
				</g>

				{#if hovered}
					<rect
						x={t(hovered.year)}
						y={T0}
						width={Math.max(2, colOf(hovered.year))}
						height={B1 - T0}
						class="band"
					/>
				{/if}

				<!-- abolitions -->
				<path d={practiceArea} class="practice" />
				{#each stepParts as part (part.i)}
					{#each part.bands as b (b.key)}
						<path d={b.path} fill={b.color} class="area" />
					{/each}
					<path d={part.line} class="step" />
				{/each}

				<!-- the first: Venezuela, 1863 -->
				{#if firstYear}
					{@const x = t(firstYear.year) + 1.5}
					{@const y = yA(firstYear.countries)}
					<line x1={x} x2={x} y1={y - 3} y2={y - (wide ? 24 : 34)} class="leader" />
					<circle cx={x} cy={y} r="3" class="mark" />
					<!-- wide: three short lines, to fit the narrow early piece -->
					<text y={y - (wide ? 80 : 56)} class="note">
						<tspan x={x - 2} font-weight="700">{firstYear.year}</tspan>
						{#if wide}
							<tspan x={x - 2} dy="1.3em">{firstYear.added[0]?.country} was the first</tspan>
							<tspan x={x - 2} dy="1.3em">country to abolish</tspan>
							<tspan x={x - 2} dy="1.3em">death penalty</tspan>
						{:else}
							<tspan x={x - 2} dy="1.3em">{firstYear.added[0]?.country}</tspan>
						{/if}
					</text>
				{/if}

				<!-- 1977: Amnesty's Stockholm conference, where its campaign for abolition began (phones:
				     left of it, above Venezuela's label) -->
				{#if y1977}
					{@const x = mid(1977)}
					{@const y = yA(y1977.countries)}
					{@const lx = x - 6}
					{@const top = wide ? 66 : 100}
					<line x1={x} x2={x} y1={y - 3} y2={y - top + 22} class="leader" />
					<circle cx={x} cy={y} r="3" class="mark" />
					<text y={y - top} text-anchor="end" class="note">
						{#if wide}
							<tspan x={lx} font-weight="700">1977</tspan>
							<tspan x={lx} dy="1.3em">Amnesty’s Stockholm conference</tspan>
							<tspan x={lx} dy="1.3em">calls for worldwide abolition</tspan>
						{:else}
							<tspan x={lx}><tspan font-weight="700">1977:</tspan> Amnesty’s</tspan>
							<tspan x={lx} dy="1.3em">Stockholm conference</tspan>
						{/if}
					</text>
				{/if}

				<!-- Lebanon, the 114th -->
				<circle cx={mid(LAST)} cy={yA(last.countries)} r="5" class="lebanon" />
				<text x={mid(LAST) - 10} y={yA(last.countries) - 10} text-anchor="end" class="note">
					<tspan x={mid(LAST) - 10} dy="-1.3em" class="big">{last.countries}</tspan>
					<tspan x={mid(LAST) - 10} dy="1.3em"
						><tspan font-weight="700">Lebanon</tspan>, {ordinal(last.countries)}, 2026</tspan
					>
				</text>

				<!-- countries carrying out executions, pointing down -->
				{#each executingYears as d (d.year)}
					<rect
						x={bt(d.year)}
						y={B0}
						width={barW}
						height={yE(d.executing ?? 0) - B0}
						rx={Math.min(2, barW / 3)}
						class="ex"
						class:on={hovered === d}
					/>
				{/each}
				{#if peak}
					<text
						x={mid(peak.year)}
						y={yE(peak.executing ?? 0) + 16}
						text-anchor="middle"
						class="note">{peak.executing} in {peak.year}</text
					>
				{/if}
				<text
					x={bt(latest.year) + barW}
					y={yE(latest.executing ?? 0) + 16}
					text-anchor="end"
					class="note">{latest.executing} in {latest.year}</text
				>

				<!-- the regions' names, right of the stack -->
				{#each endLabels as lb, k (lb.key)}
					<text bind:this={labelEls[k]} x={width - M.right + 8} y={lb.y} dy="0.34em" class="note"
						>{lb.name}</text
					>
				{/each}

				<!-- hit area -->
				<rect
					x={M.left}
					y={T0}
					width={Math.max(0, width - M.left - M.right)}
					height={B1 - T0}
					fill="transparent"
					role="presentation"
					onpointermove={move}
					onpointerdown={move}
					onpointerleave={leave}
				/>
			</svg>

			{#if wide}
				<!-- the bars' title, in the empty years before 1980 -->
				<div
					class="key-box"
					style:left="{M.left + 8}px"
					style:top="{B0 + 10}px"
					style:max-width="{Math.min(460, t(EX_FIRST - 1) - M.left - 24)}px"
				>
					<div class="key-title">Countries that carried out executions</div>
					<p class="m-0 font-secondary text-xs text-(--ink-soft)">
						At least one execution recorded by Amnesty that year. Hover a year for the executions.
					</p>
				</div>
			{/if}

			{#if hovered}
				<div
					class="tooltip"
					style:max-width="{TIP_W}px"
					style:left="{flip ? t(hovered.year) - 10 : t(hovered.year + 1) + 10}px"
					bind:offsetHeight={tipH}
					style:top="{tipTop}px"
					style:transform={flip ? 'translateX(-100%)' : 'none'}
				>
					<div class="tip-year">{hovered.year}</div>
					<div class="tip-stats">
						<span class="big">{hovered.countries}</span>
						<span class="unit">abolished for all crimes</span>
						{#if hovered.added.length}<span class="plus">+{hovered.added.length}</span>{/if}
					</div>
					{#if hovered.added.length}
						<ul class="mt-1">
							{#each hovered.added as a (a.country)}
								<li class="flex items-baseline gap-1.5">
									<span class="swatch small" style:background={regionOf(a.region)?.color}></span>
									<span
										>{a.country}{#if a.note}<span class="tip-note"> · {a.note}</span>{/if}</span
									>
								</li>
							{/each}
						</ul>
					{/if}
					{#if hovered.then !== null && hovered.then !== hovered.countries}
						<div class="tip-note mt-1">
							Amnesty counted {hovered.then} at the time; this chart counts today’s countries by abolition
							year.
						</div>
					{/if}
					{#if hovered.note && !hovered.note.startsWith('Amnesty total')}
						<div class="tip-note mt-1">{hovered.note}</div>
					{/if}
					{#if hovered.practice !== null}
						<div class="mt-1">
							<span class="font-secondary font-semibold">{hovered.practice}</span>
							<span class="tip-note">abolished in law or practice</span>
						</div>
					{:else if hovered.year === 2007}
						<div class="tip-note mt-1">In law or practice: not collected for 2007.</div>
					{/if}
					{#if hovered.executing !== null}
						<div class="tip-sec">
							<div class="tip-stats">
								<span class="mid">{hovered.executing}</span>
								<span class="unit">countries carried out executions</span>
							</div>
							{#if hovered.executions !== null}
								<div class="tip-note mt-1">
									At least {fmt(hovered.executions)} executions recorded{hovered.year <= WITH_CHINA
										? ', including Amnesty’s minimum for China'
										: ', not counting China’s thousands'}.
								</div>
							{/if}
							{#if hovered.byCountry}
								{@const known = hovered.byCountry.filter((e) => e.printed !== '+')}
								{@const unknown = hovered.byCountry.filter((e) => e.printed === '+')}
								<ul class="mt-1">
									{#each known.slice(0, 3) as e (e.country)}
										<li class="flex justify-between gap-4">
											<span>{e.country}</span><span class="font-secondary">{e.printed}</span>
										</li>
									{/each}
								</ul>
								{#if unknown.length}
									<div class="tip-note mt-1">
										No figure for {list(unknown.map((e) => e.country))}.
									</div>
								{/if}
							{:else if hovered.over100}
								<div class="tip-note mt-1">
									{hovered.share100} of them in {hovered.over100 === 1
										? 'one country'
										: `${hovered.over100} countries`}.
								</div>
							{:else if hovered.year > WITH_CHINA && hovered.year < SPLIT}
								<div class="tip-note mt-1">No country breakdown before {SPLIT}.</div>
							{/if}
						</div>
					{/if}
				</div>
			{/if}
		</div>

		{#if !wide}
			<div class="key-title">Countries that carried out executions, pointing down</div>
		{/if}

		<p class="m-0 max-w-[70ch] text-md text-(--ink-soft)">
			{#if peak}
				Fewer countries carry out executions:
				<span class="text-(--ink)"
					>{peak.executing} in {peak.year}, {latest.executing} in {latest.year}</span
				>.
			{/if}
			{#if share}
				Those still execute more though: of the at least {fmt(latest.executions ?? 0)} executions Amnesty
				recorded in {latest.year}, without China’s thousands, Iran carried out {fmt(share.iran)}
				({share.iranPct}%).
			{/if}
			Lebanon is the first country in the Middle East and North Africa to abolish it for all crimes.
		</p>

		<div class="max-w-[70ch] font-secondary text-xs text-(--ink-soft)">
			<p class="m-0">
				Notes. Abolition years are Amnesty’s, for today’s countries: Germany is dated 1987, East
				Germany’s abolition (West Germany abolished it in 1949). Zambia is dated 2022, when Amnesty
				first listed it for ordinary crimes only, so this chart counts {years.find(
					(d) => d.year === 2022
				)?.countries} that year where Amnesty counted 112. Lebanon’s law is dated by the vote in August
				2026. Amnesty’s own counts at the time differ by one or two in some years (hover a year). Regions
				are Amnesty’s. “In law or practice” adds the countries that keep the death penalty for exceptional
				crimes only, or haven’t executed anyone in ten years or more: Amnesty’s year-end counts (1981–2006
				from its 2007 report, 2008–2025 from its annual reports; 2007 not collected; 2026 adds Lebanon).
				Execution figures are minimums: a country with no published figure counts as 2. Up to 2008 they
				include Amnesty’s minimum for China.
			</p>
		</div>

		<details class="text-md">
			<summary class="cursor-pointer">Show the data as a table</summary>
			<div class="mt-3 overflow-x-auto">
				<table class="w-full font-secondary text-sm">
					<thead>
						<tr>
							<th class="text-left">Year</th>
							<th class="px-2 text-left">Abolished for all crimes</th>
							<th class="text-right">Countries</th>
							<th class="pl-2 text-right">In law or practice</th>
							<th class="pl-2 text-right">Executing countries</th>
							<th class="pl-2 text-right">Executions (min.)</th>
						</tr>
					</thead>
					<tbody>
						{#each years.filter((d) => d.added.length || d.executing !== null || d.practice !== null) as d (d.year)}
							<tr class="border-t border-current/10">
								<td class="text-left align-top">{d.year}</td>
								<td class="px-2 text-left font-body">{list(d.added.map((a) => a.country))}</td>
								<td class="text-right align-top">{d.countries}</td>
								<td class="pl-2 text-right align-top">{d.practice ?? ''}</td>
								<td class="pl-2 text-right align-top">{d.executing ?? ''}</td>
								<td class="pl-2 text-right align-top"
									>{d.executions !== null
										? `${fmt(d.executions)}${d.year <= WITH_CHINA ? '*' : ''}`
										: ''}</td
								>
							</tr>
						{/each}
					</tbody>
				</table>
				<p class="mt-2 font-secondary text-xs text-(--ink-soft)">
					* Includes Amnesty’s minimum figure for China.
				</p>
			</div>
		</details>
	{/if}
</div>

<style>
	.key {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px 18px;
		font-size: 13px;
		color: var(--ink-soft);
	}
	.key-box {
		position: absolute;
		pointer-events: none;
	}
	.swatch {
		display: inline-block;
		width: 12px;
		height: 12px;
		border-radius: 2px;
	}
	.key-title {
		margin-bottom: 6px;
		font-size: 14px;
		font-weight: 600;
		color: var(--ink);
	}
	.title {
		fill: var(--ink);
		font-size: 14px;
		font-weight: 600;
	}
	.axis text {
		fill: var(--ink-soft);
		font-family: var(--font-secondary);
		font-size: 12px;
	}
	.axis .grid {
		stroke: rgb(243 239 230 / 0.1);
	}
	.axis .base {
		stroke: rgb(243 239 230 / 0.4);
	}
	.area {
		opacity: 0.9;
		stroke: var(--gap);
		stroke-width: 0.6;
	}
	.practice {
		fill: var(--color-grey-darker);
		opacity: 0.55;
	}
	.ex {
		fill: var(--color-grey);
		opacity: 0.75;
	}
	.ex.on {
		opacity: 1;
	}
	.swatch.small {
		width: 10px;
		height: 10px;
		flex-shrink: 0;
	}
	.step {
		fill: none;
		stroke: var(--ink);
		stroke-width: 1.4;
	}
	.mark {
		fill: var(--ink);
		stroke: var(--gap);
		stroke-width: 1.5;
	}
	.leader {
		stroke: var(--ink-soft);
		stroke-width: 1;
	}
	.lebanon {
		fill: var(--color-grapefruit);
		stroke: var(--gap);
		stroke-width: 2;
	}
	.band {
		fill: rgb(243 239 230 / 0.12);
		pointer-events: none;
	}
	.note {
		fill: var(--ink);
		font-size: 13px;
		paint-order: stroke;
		stroke: var(--gap);
		stroke-width: 4px;
		stroke-linejoin: round;
	}
	.note .big {
		font-family: var(--font-secondary);
		font-size: 22px;
		font-weight: 600;
	}
	.tooltip {
		position: absolute;
		z-index: 20;
		width: max-content;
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
	.tooltip ul {
		margin: 0;
		padding: 0;
		list-style: none;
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
	.tip-stats .mid {
		font-family: var(--font-secondary);
		font-size: 16px;
		font-weight: 600;
	}
	.tip-stats .unit {
		font-size: 12px;
		color: var(--ink-soft);
	}
	.tip-stats .plus {
		font-family: var(--font-secondary);
		font-size: 12px;
	}
	.tip-note {
		font-size: 12px;
		color: var(--ink-soft);
	}
	.tip-sec {
		margin-top: 8px;
		padding-top: 8px;
		border-top: 1px solid rgb(243 239 230 / 0.14);
	}
</style>
