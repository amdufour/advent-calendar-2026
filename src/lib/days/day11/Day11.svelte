<script>
	// Dec 11 · Neglected tropical diseases eliminated, 1997 to June 2026, and WHO's goal of 100
	// countries by 2030. Behind: a stacked area of the eliminations so far, by disease (a
	// country can eliminate several, so it runs above the bars: 90 eliminations in 63
	// countries). In front: one outlined bar a year, the countries that have eliminated at
	// least one NTD (the goal's measure), and a dashed bar at 2030 for the goal, with the pace
	// it takes to get there. Hover a year for its eliminations.
	// Wide screens: years across, counts up. Phones: turned a quarter, years down the page
	// (1997 at the top), counts across; the same marks through two helpers, `pos` and `rect`.
	import { onMount } from 'svelte';
	import { asset } from '$app/paths';
	import { scaleLinear } from 'd3-scale';
	import { area, curveStepAfter, curveStepBefore } from 'd3-shape';
	import { FILE, FIRST, LAST, GOAL, GROUPS, parse, list } from './data.js';

	/** @typedef {import('./data.js').Year} Year */

	/** @type {Year[]} */
	let years = $state.raw([]);
	/** @type {string[]} */
	let others = $state.raw([]);
	let failed = $state(false);
	onMount(async () => {
		try {
			const res = await fetch(asset(encodeURI(FILE)));
			if (!res.ok) throw new Error(res.statusText);
			({ years, others } = parse(await res.text()));
		} catch (e) {
			console.error(e);
			failed = true;
		}
	});

	let width = $state(0);
	let innerHeight = $state(800);
	const wide = $derived(width >= 700);
	const ROW = 15; // phones: each year's row
	const SPAN = GOAL.year + 1 - FIRST;
	const height = $derived(
		wide ? Math.max(380, Math.min(520, innerHeight * 0.58)) : SPAN * ROW + 40
	);
	const M = $derived(
		wide
			? { top: 40, right: 16, bottom: 30, left: 34 }
			: { top: 28, right: 12, bottom: 12, left: 40 }
	);

	const last = $derived(years.at(-1));
	// time: each year a column (or, on phones, a row) [year, year + 1), on to the goal's year
	const t = $derived(
		scaleLinear()
			.domain([FIRST, GOAL.year + 1])
			.range(wide ? [M.left, width - M.right] : [M.top, height - M.bottom])
	);
	// the counts
	const v = $derived(
		scaleLinear()
			.domain([0, 110])
			.range(wide ? [height - M.bottom, M.top] : [M.left, width - M.right])
	);
	const col = $derived(t(FIRST + 1) - t(FIRST));
	const barW = $derived(Math.max(3, col * (wide ? 0.56 : 0.62)));
	/** where a bar's band starts along the time axis */
	const bt = (/** @type {number} */ yr) => t(yr) + (col - barW) / 2;
	/** a point: a time position and a count, in screen x, y */
	const pos = (/** @type {number} */ tp, /** @type {number} */ val) =>
		wide ? { x: tp, y: v(val) } : { x: v(val), y: tp };
	/** a bar from 0 to a count, in a year's band (or a band at a time position) */
	const rect = (/** @type {number} */ yr, /** @type {number} */ val) =>
		wide
			? { x: bt(yr), y: v(val), width: barW, height: v(0) - v(val) }
			: { x: v(0), y: bt(yr), width: v(val) - v(0), height: barW };
	const vTicks = [0, 25, 50, 75, 100];
	const tTicks = $derived(
		wide ? [2000, 2005, 2010, 2015, 2020, 2025, 2030] : [2000, 2005, 2010, 2015, 2020, 2025, 2030]
	);

	// the stacked area: each disease group on top of the ones before it, to the end of 2026
	const stacks = $derived.by(() => {
		if (!years.length) return [];
		const pts = [...years, { ...years[years.length - 1], year: LAST + 1 }];
		return GROUPS.map((g, i) => {
			const below = (/** @type {Year} */ d) =>
				GROUPS.slice(0, i).reduce((s, h) => s + d.byGroup[h.key], 0);
			const lo = (/** @type {any} */ d) => v(below(d));
			const hi = (/** @type {any} */ d) => v(below(d) + d.byGroup[g.key]);
			const at = (/** @type {any} */ d) => t(d.year);
			// a step that holds each year's count to the next year: "after" along x, "before"
			// when time runs down y (the curve steps in x first)
			const path = wide
				? area().x(at).y0(lo).y1(hi).curve(curveStepAfter)(/** @type {any} */ (pts))
				: area().y(at).x0(lo).x1(hi).curve(curveStepBefore)(/** @type {any} */ (pts));
			return { ...g, path: path ?? '' };
		});
	});

	// the dotted line from today's count to the goal, centre of bar to centre of bar
	// the diseases' names at the end of the stack, between it and the goal, each centred on its
	// band (two words on two lines). Only when every name fits, both in the gap and in its
	// band's height; otherwise the legend above names the colours
	const LABEL_PX = 13; // the labels' size
	const CHAR_W = LABEL_PX * 0.56; // a generous average letter width
	const endLabels = $derived.by(() => {
		if (!wide || !last) return null;
		const x0 = t(LAST + 1) + 6;
		const room = bt(GOAL.year) - 8 - x0;
		let base = 0;
		const out = [];
		for (const g of GROUPS) {
			const n = last.byGroup[g.key];
			const lo = v(base);
			const hi = v(base + n);
			base += n;
			const words = g.name.split(' ');
			const lines = words.length > 1 ? [words[0], words.slice(1).join(' ')] : words;
			const fitsW = Math.max(...lines.map((l) => l.length)) * CHAR_W <= room;
			const fitsH = lo - hi >= lines.length * LABEL_PX * 1.2 + 2;
			if (!fitsW || !fitsH) return null;
			out.push({ key: g.key, x: x0, y: (lo + hi) / 2, lines });
		}
		return out;
	});

	const paceLine = $derived(
		last
			? [pos(bt(LAST) + barW / 2, last.countries), pos(bt(GOAL.year) + barW / 2, GOAL.countries)]
			: null
	);

	// the pace: what's left to the goal, per year, against the last five full years
	const pace = $derived.by(() => {
		const end2020 = years.find((d) => d.year === 2020);
		const end2025 = years.find((d) => d.year === 2025);
		if (!last || !end2020 || !end2025) return null;
		const past = (end2025.countries - end2020.countries) / 5;
		const left = GOAL.countries - last.countries;
		const needed = left / (GOAL.year - LAST + 0.5); // from mid-2026 to the end of 2030
		return { past, left, needed };
	});

	// ---- hover ----
	let active = $state(/** @type {number | null} */ (null));
	let pointerY = $state(0);
	const hovered = $derived(years.find((d) => d.year === active));
	function move(/** @type {PointerEvent} */ e) {
		const rect = /** @type {Element} */ (e.currentTarget).getBoundingClientRect();
		const yr = Math.floor(
			wide ? t.invert(e.clientX - rect.left + M.left) : t.invert(e.clientY - rect.top + M.top)
		);
		active = yr >= FIRST && yr <= LAST ? yr : null;
		pointerY = e.clientY - rect.top + M.top;
	}
	function leave(/** @type {PointerEvent} */ e) {
		if (e.pointerType !== 'touch') active = null;
	}
	function outside(/** @type {PointerEvent} */ e) {
		if (active !== null && !(e.target instanceof Element && e.target.closest('[data-chart]')))
			active = null;
	}
	/** a year's eliminations by disease, as the stack reads from the top down (other NTDs in
	 * grey first, trachoma in teal last), then A to Z */
	const byDisease = (/** @type {Year['added']} */ added) =>
		[...added].sort(
			(a, b) =>
				GROUPS.findIndex((g) => g.key === b.group) - GROUPS.findIndex((g) => g.key === a.group) ||
				a.disease.localeCompare(b.disease) ||
				a.country.localeCompare(b.country)
		);
	/** sorted eliminations, one entry per disease with its countries (order kept) */
	const perDisease = (/** @type {Year['added']} */ rows) => {
		/** @type {{disease: string, color: string | undefined, countries: string[]}[]} */
		const out = [];
		for (const a of rows) {
			const last = out.at(-1);
			if (last?.disease === a.disease) last.countries.push(a.country);
			else
				out.push({
					disease: a.disease,
					color: GROUPS.find((g) => g.key === a.group)?.color,
					countries: [a.country]
				});
		}
		return out;
	};
	const flip = $derived(hovered ? wide && t(hovered.year) > width * 0.55 : false);
	// phones: the tooltip under the year's row, or above it in the lower half
	const below = $derived(hovered ? t(hovered.year) < height * 0.5 : true);
	const fmtPace = (/** @type {number} */ v) =>
		v >= 10 ? Math.round(v) : v.toFixed(1).replace(/\.0$/, '');
</script>

<svelte:window bind:innerHeight onpointerdown={outside} />

<div bind:clientWidth={width} class="flex w-full flex-col gap-5 pb-8">
	{#if failed}
		<p class="text-(--ink-soft)">The data couldn’t be loaded. Try refreshing the page.</p>
	{:else if years.length && last && width}
		<!-- legend -->
		<div class="legend">
			<div class="flex items-center gap-2">
				<!-- the bar as drawn: standing up, or lying down on phones -->
				<svg width={wide ? 16 : 20} height={wide ? 18 : 12} aria-hidden="true">
					{#if wide}
						<rect x="2" y="1" width="12" height="16" rx="2" class="bar" />
					{:else}
						<rect x="1" y="1" width="18" height="10" rx="2" class="bar" />
					{/if}
				</svg>
				<span class="text-(--ink)">Countries that have eliminated at least one NTD</span>
			</div>
			<!-- the diseases' colours: here only when they don't fit as labels at the end of the
			     stack -->
			<div class="flex flex-wrap items-center gap-x-4 gap-y-1" class:hidden={endLabels}>
				<span class="caption">Eliminations by disease</span>
				{#each GROUPS as g (g.key)}
					<span class="flex items-center gap-1.5">
						<span class="swatch" style:background={g.color}></span>
						{g.name}
					</span>
				{/each}
			</div>
			<p class="m-0 w-full font-secondary text-xs text-(--ink-soft)">
				Other NTDs: {list(others.map((d) => d.toLowerCase()))}. A country can eliminate several
				diseases, so the eliminations ({last.eliminations}) run above the countries ({last.countries}).
			</p>
		</div>

		<div class="relative" data-chart style:height="{height}px">
			<svg {width} {height} class="block overflow-visible" role="img" aria-labelledby="d11-desc">
				<desc id="d11-desc">
					Countries that have eliminated at least one neglected tropical disease, {FIRST} to June
					{LAST}: {last.countries} countries and {last.eliminations} eliminations, against WHO’s goal
					of {GOAL.countries} countries by {GOAL.year}.
				</desc>

				<g class="axis">
					{#each vTicks as k (k)}
						{@const a = pos(wide ? M.left : M.top, k)}
						{@const b = pos(wide ? width - M.right : height - M.bottom, k)}
						<line x1={a.x} x2={b.x} y1={a.y} y2={b.y} class={k === 0 ? 'base' : 'grid'} />
						{#if wide}
							<text x={M.left - 8} y={v(k)} dy="0.32em" text-anchor="end">{k}</text>
						{:else}
							<text x={v(k)} y={M.top - 10} text-anchor="middle">{k}</text>
						{/if}
					{/each}
					{#each tTicks as k (k)}
						{@const mid = t(k) + col / 2}
						{#if wide}
							<line x1={mid} x2={mid} y1={v(0)} y2={v(0) + 4} class="base" />
							<text x={mid} y={height - M.bottom + 20} text-anchor="middle">{k}</text>
						{:else}
							<line x1={v(0) - 4} x2={v(0)} y1={mid} y2={mid} class="base" />
							<text x={v(0) - 8} y={mid} dy="0.32em" text-anchor="end">{k}</text>
						{/if}
					{/each}
				</g>

				<!-- eliminations by disease, behind -->
				{#each stacks as st (st.key)}
					<path d={st.path} fill={st.color} class="stack" />
				{/each}

				{#if hovered}
					{@const a = pos(t(hovered.year), 110)}
					<rect
						x={wide ? a.x : v(0)}
						y={wide ? M.top : a.y}
						width={wide ? col : v(110) - v(0)}
						height={wide ? v(0) - M.top : col}
						class="band"
					/>
				{/if}

				<!-- countries, in front -->
				{#each years as d (d.year)}
					{#if d.countries > 0}
						<rect
							{...rect(d.year, d.countries)}
							rx={Math.min(2, barW / 3)}
							class="bar"
							class:on={hovered === d}
						/>
					{/if}
				{/each}

				<!-- the goal: a dashed bar at 2030, and the pace from today's count to it -->
				<rect {...rect(GOAL.year, GOAL.countries)} rx={Math.min(2, barW / 3)} class="goal" />
				{#if paceLine}
					<line
						x1={paceLine[0].x}
						y1={paceLine[0].y}
						x2={paceLine[1].x}
						y2={paceLine[1].y}
						class="pace"
					/>
				{/if}
				{#if wide}
					<text x={bt(GOAL.year) + barW} y={v(GOAL.countries) - 26} text-anchor="end" class="note">
						<tspan x={bt(GOAL.year) + barW} font-weight="700"
							>Goal: {GOAL.countries} countries</tspan
						>
						<tspan x={bt(GOAL.year) + barW} dy="1.3em">by {GOAL.year}</tspan>
					</text>
					<!-- the diseases, named at the end of the stack, each beside its band -->
					{#if endLabels}
						{#each endLabels as lb (lb.key)}
							<text x={lb.x} y={lb.y} class="end-label">
								{#each lb.lines as line, k (k)}
									<tspan x={lb.x} dy={k === 0 ? `${0.32 - (lb.lines.length - 1) * 0.6}em` : '1.2em'}
										>{line}</tspan
									>
								{/each}
							</text>
						{/each}
					{/if}
					<!-- today: above the 2026 column -->
					<text x={bt(LAST) - 6} y={v(last.eliminations) - 34} text-anchor="end" class="note">
						<tspan x={bt(LAST) - 6} class="big">{last.countries}</tspan>
						<tspan x={bt(LAST) - 6} dy="1.3em">countries, June {LAST}</tspan>
					</text>
				{:else}
					<!-- phones: in the empty rows between today and the goal, left of the pace line -->
					<text
						x={v(last.countries) - 6}
						y={t(LAST + 1) + col * 0.75}
						text-anchor="end"
						class="note"
					>
						<tspan font-weight="700">{last.countries}</tspan> countries, June {LAST}
					</text>
					<text x={v(0) + 4} y={t(GOAL.year) - col * 0.4} class="note">
						<tspan font-weight="700">Goal: {GOAL.countries}</tspan> by {GOAL.year}
					</text>
				{/if}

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
					onpointerleave={leave}
				/>
			</svg>

			{#if hovered}
				<div
					class="tooltip"
					style:left="{wide ? (flip ? t(hovered.year) - 10 : t(hovered.year + 1) + 10) : M.left}px"
					style:top="{wide
						? Math.max(0, Math.min(pointerY - 60, height - 200))
						: below
							? t(hovered.year + 1) + 6
							: t(hovered.year) - 6}px"
					style:transform={wide
						? flip
							? 'translateX(-100%)'
							: 'none'
						: below
							? 'none'
							: 'translateY(-100%)'}
				>
					<!-- the year, then its two totals (countries, the goal's measure, first and large),
					     then that year's eliminations: first NTDs (they add to the countries), then
					     the rest -->
					<div class="tip-year">{hovered.year === LAST ? `June ${LAST}` : hovered.year}</div>
					<div class="tip-stats">
						<div>
							<span class="big">{hovered.countries}</span>
							<span class="unit">countries</span>
							{#if hovered.newCountries.length}<span class="plus"
									>+{hovered.newCountries.length}</span
								>{/if}
						</div>
						<div>
							<span class="mid">{hovered.eliminations}</span>
							<span class="unit">eliminations</span>
							{#if hovered.added.length}<span class="plus">+{hovered.added.length}</span>{/if}
						</div>
					</div>
					{#if hovered.added.length}
						{@const sorted = byDisease(hovered.added)}
						{@const first = sorted.filter((a) => hovered.newCountries.includes(a.country))}
						{@const more = sorted.filter((a) => !hovered.newCountries.includes(a.country))}
						{#each [{ label: 'First NTD eliminated', rows: first }, { label: 'Another NTD eliminated', rows: more }] as sec (sec.label)}
							{#if sec.rows.length}
								<div class="tip-sec">
									<div class="tip-cap">{sec.label} · {sec.rows.length}</div>
									<!-- one line per disease: its swatch and name, then its countries -->
									<ul>
										{#each perDisease(sec.rows) as dz (dz.disease)}
											<li>
												<span class="swatch small" style:background={dz.color}></span>
												<span>
													<span class="text-ink-soft">{dz.disease}:</span>
													{list(dz.countries)}
												</span>
											</li>
										{/each}
									</ul>
								</div>
							{/if}
						{/each}
					{:else}
						<div class="tip-sec text-ink-soft">No elimination this year</div>
					{/if}
				</div>
			{/if}
		</div>

		{#if pace}
			<p class="m-0 max-w-[70ch] text-md text-(--ink-soft)">
				<span class="text-(--ink)">{pace.left} more countries</span> are needed by {GOAL.year}:
				about <span class="text-(--ink)">{fmtPace(pace.needed)} a year</span>. From 2021 to 2025,
				{fmtPace(pace.past)} countries a year eliminated their first NTD.
			</p>
		{/if}

		<details class="text-md">
			<summary class="cursor-pointer">Show the data as a table</summary>
			<div class="mt-3 overflow-x-auto">
				<table class="w-full font-secondary text-sm">
					<thead>
						<tr>
							<th class="text-left">Year</th>
							<th class="px-2 text-left">Eliminations</th>
							<th class="text-right">Countries</th>
						</tr>
					</thead>
					<tbody>
						{#each years.filter((d) => d.added.length) as d (d.year)}
							<tr class="border-t border-current/10">
								<td class="text-left align-top">{d.year}</td>
								<td class="px-2 text-left font-body"
									>{d.added.map((a) => `${a.country} (${a.disease})`).join(', ')}</td
								>
								<td class="text-right align-top">{d.countries}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</details>
	{/if}
</div>

<style>
	.legend {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px 28px;
		font-size: 14px;
		color: var(--ink-soft);
	}
	.caption {
		font-size: 10px;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}
	.swatch {
		display: inline-block;
		width: 12px;
		height: 12px;
		border-radius: 2px;
		opacity: 0.85;
	}
	.swatch.small {
		width: 10px;
		height: 10px;
		flex-shrink: 0;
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
	.stack {
		opacity: 0.85;
	}
	/* the countries: an outline in the ink over the eliminations, a dark fill so they read
	   where they overlap */
	.bar {
		fill: rgb(15 31 56 / 0.3);
		stroke: var(--ink);
		stroke-width: 1.4;
	}
	.bar.on {
		fill: rgb(15 31 56 / 0.55);
		stroke-width: 2;
	}
	.goal {
		fill: none;
		stroke: var(--ink);
		stroke-width: 1.4;
		stroke-dasharray: 4 3;
	}
	.pace {
		stroke: var(--ink-soft);
		stroke-width: 1.2;
		stroke-dasharray: 2 3;
	}
	.band {
		fill: rgb(243 239 230 / 0.12);
		pointer-events: none;
	}
	.note {
		fill: var(--ink);
		font-size: 13px;
	}
	/* the diseases' names at the end of the stack: a halo of night sky so the pace line can
	   pass behind them */
	.end-label {
		fill: var(--ink);
		font-size: 13px;
		line-height: 1.2;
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
		gap: 16px;
		margin-top: 2px;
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
	/* what the year added */
	.tip-stats .plus {
		margin-left: 2px;
		font-family: var(--font-secondary);
		font-size: 12px;
		color: var(--ink);
	}
	.tip-sec {
		margin-top: 8px;
		padding-top: 8px;
		border-top: 1px solid rgb(243 239 230 / 0.14);
	}
	/* a section's title: small capitals, tracked */
	.tip-cap {
		margin-bottom: 3px;
		font-size: 10px;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--ink-soft);
	}
	/* the swatch beside the first line of a disease's countries, which may wrap */
	.tooltip li {
		display: flex;
		align-items: baseline;
		gap: 6px;
	}
	.tooltip li + li {
		margin-top: 2px;
	}
</style>
