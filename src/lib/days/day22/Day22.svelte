<script>
	// Dec 22 · A record year for battery storage. First, one bar per year for the capacity the
	// world added, split by region. Then one small chart per region, on the same scale, each bar
	// split into utility-scale storage (solid) and behind-the-meter, at homes and businesses
	// (hatched). Each region keeps its colour, and is named wherever it appears.
	import { onMount } from 'svelte';
	import { asset } from '$app/paths';
	import { scaleLinear } from 'd3-scale';
	import { FILE, REGIONS, parse, fmt, gw, pct } from './data.js';

	/** @typedef {import('./data.js').Row} Row */

	/** @type {Row[]} */
	let rows = $state.raw([]);
	let failed = $state(false);
	onMount(async () => {
		try {
			const res = await fetch(asset(encodeURI(FILE)));
			if (!res.ok) throw new Error(res.statusText);
			rows = parse(await res.text());
		} catch (e) {
			console.error(e);
			failed = true;
		}
	});

	const years = $derived([...new Set(rows.map((r) => r.year))].sort((a, b) => a - b));
	const at = (/** @type {string} */ region, /** @type {number} */ year) =>
		rows.find((r) => r.region === region && r.year === year);
	/** the world's additions each year, and the regions in order */
	const totals = $derived(
		years.map((year) => {
			const parts = REGIONS.map((g) => ({ ...g, row: get(g.key, year) })).filter(
				(p) => p.row.total > 0
			);
			const total = parts.reduce((s, p) => s + (p.row?.total ?? 0), 0);
			const btm = parts.reduce((s, p) => s + (p.row?.btm ?? 0), 0);
			return { year, parts, total, btm };
		})
	);
	const last = $derived(totals.at(-1));
	const prev = $derived(totals.at(-2));
	const first = $derived(totals[0]);
	const lastYear = $derived(last?.year ?? 2025);
	const get = (/** @type {string} */ k, /** @type {number} */ y) =>
		/** @type {Row} */ (
			at(k, y) ?? { region: k, year: y, utility: 0, btm: 0, total: 0, change: null }
		);

	// the regions in the latest year, for the text
	const china = $derived(get('China', lastYear));
	const us = $derived(get('United States', lastYear));
	const eu = $derived(get('Europe', lastYear));
	const euBefore = $derived(get('Europe', lastYear - 1));
	const rest = $derived(get('Rest of world', lastYear));
	const restBefore = $derived(get('Rest of world', lastYear - 1));

	/** a region's chart, in words */
	const describe = (/** @type {string} */ k) =>
		`${k}, battery storage added: ` +
		years
			.map((y) => {
				const r = get(k, y);
				return `${y}: ${gw(r.total)} GW (${gw(r.utility)} utility-scale, ${gw(r.btm)} behind-the-meter)`;
			})
			.join(', ') +
		'.';

	// ---- layout ----
	let pageW = $state(0);
	const width = $derived(pageW);
	const wide = $derived(width >= 720);

	// the yearly bars
	const ROW = 36;
	const ROW_GAP = 14;
	const T = $derived({ top: 4, right: wide ? 150 : 136, left: 44 });
	const topH = $derived(T.top + years.length * (ROW + ROW_GAP));
	const xT = $derived(
		scaleLinear()
			.domain([0, Math.max(1, ...totals.map((t) => t.total))])
			.range([T.left, Math.max(T.left + 10, width - T.right)])
	);
	/** each region's segment, with a label if it fits */
	const segs = (/** @type {(typeof totals)[number]} */ t) => {
		let s = 0;
		return t.parts.map((p) => {
			const v = p.row?.total ?? 0;
			const x0 = xT(s);
			s += v;
			const w = xT(s) - x0;
			const long = `${p.short} ${gw(v)}`;
			const label =
				w > long.length * 7.4 + 12 ? long : w > p.short.length * 7.4 + 12 ? p.short : '';
			return { ...p, v, x0, w, label };
		});
	};

	// the small multiples
	const cols = $derived(wide ? 4 : 2);
	const GAP = 16;
	const panelW = $derived(Math.max(0, (width - GAP * (cols - 1)) / cols));
	const PH = $derived(wide ? 220 : 190);
	const P = { top: 24, bottom: 26, side: 6 };
	const most = $derived(Math.max(1, ...rows.map((r) => r.total)));
	const yP = $derived(
		scaleLinear()
			.domain([0, most])
			.range([PH - P.bottom, P.top])
	);
	const slot = $derived((panelW - 2 * P.side) / Math.max(1, years.length));
	const barW = $derived(Math.min(48, slot * 0.62));
	const barX = (/** @type {number} */ j) => P.side + slot * j + (slot - barW) / 2;
	/** the gap between a bar's two parts */
	const SEAM = 2;

	// ---- tooltip: kept on screen ----
	/** @type {HTMLDivElement | undefined} */
	let root = $state();
	/** @type {{title: string, big: string, lines: {k: string, v: string, hatch?: boolean, color?: string}[]} | null} */
	let tip = $state(null);
	let cx = $state(0);
	let cy = $state(0);
	let bx = $state(0);
	let by = $state(0);
	let tipW = $state(0);
	let tipH = $state(0);
	const move = (/** @type {PointerEvent} */ e) => {
		if (!root) return;
		const r = root.getBoundingClientRect();
		cx = e.clientX;
		cy = e.clientY;
		bx = r.left;
		by = r.top;
	};
	const tipAt = $derived.by(() => {
		const M = 8;
		const O = 14;
		const vw = typeof document === 'undefined' ? 1e4 : document.documentElement.clientWidth;
		const vh = typeof window === 'undefined' ? 1e4 : window.innerHeight;
		let x = cx + O;
		if (x + tipW > vw - M) x = cx - O - tipW;
		x = Math.max(M, Math.min(x, vw - M - tipW));
		let y = cy + O;
		if (y + tipH > vh - M) y = cy - O - tipH;
		y = Math.max(M, Math.min(y, vh - M - tipH));
		return { x: x - bx, y: y - by };
	});
	/** @type {string | null} which bar is hovered: "region|year" */
	let hot = $state(null);
	const show = (/** @type {PointerEvent} */ e, /** @type {Row} */ r) => {
		move(e);
		hot = `${r.region}|${r.year}`;
		const t = totals.find((d) => d.year === r.year);
		tip = {
			title: `${r.region}, ${r.year}`,
			big: gw(r.total),
			lines: [
				{ k: 'Utility-scale', v: `${gw(r.utility)} GW` },
				{ k: 'Behind-the-meter', v: `${gw(r.btm)} GW`, hatch: true },
				...(t ? [{ k: 'Share of the world', v: `${fmt((100 * r.total) / t.total)}%` }] : []),
				...(r.change === null ? [] : [{ k: `vs ${r.year - 1}`, v: pct(r.change) }])
			]
		};
	};
	const hide = () => {
		tip = null;
		hot = null;
	};
</script>

<div bind:clientWidth={pageW} bind:this={root} class="relative flex w-full flex-col gap-6 pb-8">
	{#if failed}
		<p class="text-(--ink-soft)">The data couldn’t be loaded. Try refreshing the page.</p>
	{:else if rows.length && last && prev && first && width}
		<!-- the hatch for behind-the-meter, one per region colour -->
		<svg width="0" height="0" class="absolute" aria-hidden="true">
			<defs>
				{#each REGIONS as g, i (g.key)}
					<pattern
						id="d22-hatch-{i}"
						width="5"
						height="5"
						patternUnits="userSpaceOnUse"
						patternTransform="rotate(45)"
					>
						<rect width="5" height="5" fill="var(--gap)" />
						<rect width="2.2" height="5" style:fill={g.color} />
					</pattern>
				{/each}
			</defs>
		</svg>

		<!-- 1. the world's additions each year, by region -->
		<section class="flex flex-col gap-3">
			<h3 class="chart-title">Battery storage added worldwide each year, by region (GW)</h3>
			<svg
				{width}
				height={topH}
				class="block overflow-visible"
				role="img"
				aria-labelledby="d22-top-desc"
			>
				<desc id="d22-top-desc">
					Battery storage capacity added worldwide, in gigawatts:
					{#each totals as t (t.year)}{t.year}: {gw(t.total)} GW, of which
						{#each t.parts as p, k (p.key)}{p.key}
							{gw(p.row?.total ?? 0)}{k < t.parts.length - 1 ? ', ' : '. '}{/each}{/each}
				</desc>
				{#each totals as t, j (t.year)}
					{@const yy = T.top + j * (ROW + ROW_GAP)}
					{@const isLast = t === last}
					<text x="0" y={yy + ROW / 2} dy="0.32em" class="year" class:now={isLast}>{t.year}</text>
					{#each segs(t) as s (s.key)}
						{@const r = s.row}
						<rect
							x={s.x0}
							y={yy}
							width={Math.max(0, s.w)}
							height={ROW}
							style:fill={s.color}
							class="seg"
							class:dim={hot !== null && hot !== `${r.region}|${r.year}`}
							role="presentation"
							onpointerenter={(e) => show(e, r)}
							onpointermove={move}
							onpointerleave={hide}
						/>
						{#if s.label}
							<text x={s.x0 + 8} y={yy + ROW / 2} dy="0.32em" class="in">{s.label}</text>
						{/if}
					{/each}
					<text
						x={xT(t.total) + 10}
						y={yy + ROW / 2}
						dy="0.32em"
						class="tot"
						class:big={isLast && wide}
						class:mid={isLast && !wide}
					>
						{gw(t.total)} GW
						{#if j > 0}
							<tspan class="chg" dx="0.4em"
								>{pct((100 * (t.total - totals[j - 1].total)) / totals[j - 1].total)}</tspan
							>
						{/if}
					</text>
				{/each}
			</svg>
		</section>

		<!-- 2. one chart per region, same scale -->
		<section class="flex flex-col gap-3">
			<h3 class="chart-title">By region: on the grid or at homes and businesses (GW)</h3>
			<div class="legend">
				<span class="key"><span class="sw solid"></span>Utility-scale, on the grid</span>
				<span class="key"
					><span class="sw hatch"></span>Behind-the-meter, at homes and businesses</span
				>
			</div>
			<div
				class="grid"
				style:grid-template-columns="repeat({cols}, minmax(0, 1fr))"
				style:gap="{GAP}px"
			>
				{#each REGIONS as g, i (g.key)}
					{@const now = get(g.key, lastYear)}
					<div class="panel">
						<div class="flex flex-wrap items-baseline justify-between gap-x-2">
							<span class="name"><span class="dot" style:background={g.color}></span>{g.key}</span>
							{#if now.change !== null}
								<span class="chg-pill" class:down={now.change < 0}
									>{pct(now.change)} in {lastYear}</span
								>
							{/if}
						</div>
						<svg
							width={panelW}
							height={PH}
							class="block overflow-visible"
							role="img"
							aria-label={describe(g.key)}
						>
							{#each yP.ticks(3) as t (t)}
								<line x1="0" x2={panelW} y1={yP(t)} y2={yP(t)} class={t ? 'grid-line' : 'base'} />
								{#if t && i % cols === 0}
									<text x="0" y={yP(t) - 4} class="tick">{t}</text>
								{/if}
							{/each}
							{#each years as y, j (y)}
								{@const r = get(g.key, y)}
								{@const x0 = barX(j)}
								{@const uTop = yP(r.utility)}
								{@const bTop = yP(r.total)}
								{@const on = hot === `${r.region}|${r.year}`}
								<g
									class="bar"
									class:dim={hot !== null && !on}
									role="presentation"
									onpointerenter={(e) => show(e, r)}
									onpointermove={move}
									onpointerleave={hide}
								>
									<!-- a hit area taller than the bar -->
									<rect
										x={x0 - 4}
										y={P.top}
										width={barW + 8}
										height={PH - P.top - P.bottom}
										fill="transparent"
									/>
									<rect
										x={x0}
										y={uTop}
										width={barW}
										height={Math.max(0, yP(0) - uTop)}
										style:fill={g.color}
									/>
									{#if r.btm > 0}
										<rect
											x={x0}
											y={bTop}
											width={barW}
											height={Math.max(0, uTop - bTop - SEAM)}
											fill="url(#d22-hatch-{i})"
											style:stroke={g.color}
											class="btm"
										/>
									{/if}
									<text
										x={x0 + barW / 2}
										y={bTop - 7}
										text-anchor="middle"
										class="val"
										class:now={y === lastYear}>{gw(r.total)}</text
									>
								</g>
								<text
									x={x0 + barW / 2}
									y={PH - P.bottom + 17}
									text-anchor="middle"
									class="year"
									class:now={y === lastYear}>{y}</text
								>
							{/each}
						</svg>
					</div>
				{/each}
			</div>
		</section>

		{#if tip}
			<div
				class="tooltip"
				bind:offsetWidth={tipW}
				bind:offsetHeight={tipH}
				style:left="{tipAt.x}px"
				style:top="{tipAt.y}px"
			>
				<div class="tip-year">{tip.title}</div>
				<div class="tip-stats">
					<span class="big">{tip.big}</span><span class="unit">GW added</span>
				</div>
				<div class="tip-grid">
					{#each tip.lines as l (l.k)}
						<span>{l.k}</span><span class="text-right">{l.v}</span>
					{/each}
				</div>
			</div>
		{/if}

		<p class="m-0 max-w-[70ch] text-md text-(--ink-soft)">
			In {lastYear}, the world added
			<span class="text-(--ink)">{gw(last.total)} GW of battery storage</span>, {fmt(
				(100 * (last.total - prev.total)) / prev.total
			)}% more than in {prev.year} and {fmt(last.total / first.total, 1)} times as much as in
			{first.year}. China installed {gw(china.total)} GW, about {fmt(
				(100 * china.total) / last.total
			)}% of it. The United States added {pct(us.change ?? 0).replace('+', '')} more than the year before,
			and the rest of the world {fmt(rest.total / restBefore.total, 1)} times as much. Europe was the
			only region to add less ({pct(eu.change ?? 0)}): fewer homes and businesses put in batteries,
			while storage on the grid grew by {fmt(
				(100 * (eu.utility - euBefore.utility)) / euBefore.utility
			)}%.
		</p>

		<div class="max-w-[70ch] font-secondary text-xs text-(--ink-soft)">
			<p class="m-0">
				Notes. Figures from the IEA’s Global Energy Review 2026, which uses Benchmark data for
				{lastYear}. The regions add up to {gw(last.total)} GW; the IEA rounds the total to 108 GW. Utility-scale
				storage is connected to the grid; behind-the-meter storage sits with homes and businesses. Backup
				batteries in data centres (about 45 GW in {lastYear}) are not counted. Other sources give
				different totals: BNEF reports 112 GW.
			</p>
		</div>

		<details class="text-md">
			<summary class="cursor-pointer">Show the data as a table</summary>
			<div class="mt-3 overflow-x-auto">
				<table class="w-full font-secondary text-sm">
					<caption class="mb-2 text-left font-body text-(--ink-soft)">
						Battery storage capacity added, GW (IEA, Global Energy Review 2026)
					</caption>
					<thead>
						<tr>
							<th class="text-left">Region</th>
							<th class="pl-2 text-right">Year</th>
							<th class="pl-2 text-right">Utility-scale</th>
							<th class="pl-2 text-right">Behind-the-meter</th>
							<th class="pl-2 text-right">Total</th>
							<th class="pl-2 text-right">vs year before</th>
						</tr>
					</thead>
					<tbody>
						{#each rows as r (r.region + r.year)}
							<tr class="border-t border-current/10">
								<td class="text-left font-body">{r.region}</td>
								<td class="pl-2 text-right">{r.year}</td>
								<td class="pl-2 text-right">{gw(r.utility)}</td>
								<td class="pl-2 text-right">{gw(r.btm)}</td>
								<td class="pl-2 text-right">{gw(r.total)}</td>
								<td class="pl-2 text-right">{r.change === null ? '' : pct(r.change)}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</details>
	{/if}
</div>

<style>
	.chart-title {
		margin: 0;
		font-size: 15px;
		font-weight: 600;
		color: var(--ink);
	}
	.year,
	.tick {
		fill: var(--ink-soft);
		font-family: var(--font-secondary);
		font-size: 12px;
	}
	.year.now {
		fill: var(--ink);
		font-weight: 600;
	}
	.seg {
		stroke: var(--gap);
		stroke-width: 2px;
		transition: opacity 0.15s;
	}
	.seg.dim,
	.bar.dim {
		opacity: 0.45;
	}
	.bar {
		transition: opacity 0.15s;
	}
	.in {
		fill: var(--color-base);
		font-family: var(--font-secondary);
		font-size: 12px;
		font-weight: 600;
		pointer-events: none;
	}
	.tot {
		fill: var(--ink);
		font-family: var(--font-secondary);
		font-size: 13px;
		font-weight: 600;
	}
	.tot.big {
		font-size: 17px;
		font-weight: 700;
	}
	.tot.mid {
		font-size: 15px;
		font-weight: 700;
	}
	.tot .chg {
		fill: var(--ink-soft);
		font-size: 12px;
		font-weight: 400;
	}
	.btm {
		stroke-width: 1px;
	}
	.val {
		fill: var(--ink-soft);
		font-family: var(--font-secondary);
		font-size: 12px;
		pointer-events: none;
	}
	.val.now {
		fill: var(--ink);
		font-weight: 600;
	}
	.grid-line {
		stroke: rgb(243 239 230 / 0.1);
	}
	.base {
		stroke: rgb(243 239 230 / 0.4);
	}
	.panel {
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding: 12px 14px 8px;
		border: 1px solid rgb(243 239 230 / 0.1);
		border-radius: 10px;
		background: rgb(243 239 230 / 0.04);
		min-width: 0;
	}
	.panel svg {
		margin-inline: -14px;
		width: calc(100% + 28px);
	}
	.name {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		font-weight: 600;
		color: var(--ink);
	}
	.dot {
		width: 10px;
		height: 10px;
		border-radius: 50%;
	}
	.chg-pill {
		font-family: var(--font-secondary);
		font-size: 12px;
		color: var(--ink);
	}
	.chg-pill.down {
		color: var(--ink-soft);
	}
	.legend {
		display: flex;
		flex-wrap: wrap;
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
		border: 1px solid var(--ink-soft);
	}
	.sw.solid {
		background: var(--ink-soft);
	}
	.sw.hatch {
		background: repeating-linear-gradient(45deg, var(--ink-soft) 0 2px, transparent 2px 4.5px);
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
	.tip-stats .unit {
		font-size: 12px;
		color: var(--ink-soft);
	}
	.tip-grid {
		display: grid;
		grid-template-columns: auto auto;
		gap: 0 14px;
		font-size: 12px;
		color: var(--ink-soft);
	}
	.tip-grid .text-right {
		font-family: var(--font-secondary);
		color: var(--ink);
	}
</style>
