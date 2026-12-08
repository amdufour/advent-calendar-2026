<script>
	// Dec 10 · Same-sex marriage around the world. Above: one pie per World Bank income group,
	// the share of its economies where same-sex marriage is legal (in the flag's colours), for
	// one year: 2025 by default, or the year under the cursor on the chart below. Each year uses
	// the groups as the World Bank drew them that year. Below: a step chart of the number of
	// countries where it's legal, the area under the step filled with the pride flag (its
	// stripes span 0 to today's 39, so the flag is complete only in 2025).
	import { onMount } from 'svelte';
	import { asset } from '$app/paths';
	import { Tween } from 'svelte/motion';
	import { cubicOut } from 'svelte/easing';
	import { scaleLinear } from 'd3-scale';
	import { area, line, arc, curveStepAfter } from 'd3-shape';
	import {
		COUNTRIES_FILE,
		GROUPS_FILE,
		FIRST,
		LAST,
		GROUPS,
		FLAG,
		FLAG_OPACITY,
		parseCountries,
		parseGroups,
		continents,
		byContinent,
		list
	} from './data.js';

	/** @type {ReturnType<typeof parseCountries>} */
	let years = $state.raw([]);
	/** @type {ReturnType<typeof parseGroups> | null} */
	let groups = $state.raw(null);
	/** @type {Map<string, string>} */
	let continentOf = $state.raw(new Map());
	let failed = $state(false);
	onMount(async () => {
		try {
			const [a, b] = await Promise.all(
				[COUNTRIES_FILE, GROUPS_FILE].map(async (f) => {
					const res = await fetch(asset(f));
					if (!res.ok) throw new Error(`${f}: ${res.statusText}`);
					return res.text();
				})
			);
			years = parseCountries(a);
			continentOf = continents(a);
			groups = parseGroups(b);
		} catch (e) {
			console.error(e);
			failed = true;
		}
	});

	// the year shown in the pies: the one under the cursor (or last tapped), else the latest
	let active = $state(/** @type {number | null} */ (null));
	const year = $derived(active ?? LAST);
	const row = $derived(groups?.get(year) ?? []);
	const total = $derived(years.at(-1)?.total ?? 0);

	// ---- pies ----
	let reduced = $state(false);
	let fine = $state(true); // a mouse or trackpad: "hover"; touch: "tap"
	onMount(() => {
		reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
		fine = matchMedia('(pointer: fine)').matches;
	});
	// each pie's legal share, eased between years
	const shares = GROUPS.map(() => new Tween(0, { duration: 350, easing: cubicOut }));
	$effect(() => {
		GROUPS.forEach((g, i) => {
			const d = row.find((r) => r.key === g.key);
			shares[i].set(d && d.economies ? d.legal / d.economies : 0, {
				duration: reduced ? 0 : 350
			});
		});
	});
	let width = $state(0);
	const wide = $derived(width >= 700);
	const R = $derived(wide ? 62 : 52);
	const pieArc = $derived(arc().innerRadius(0).outerRadius(R));
	/** the pie's legal slice, from 12 o'clock, clockwise */
	const slice = (/** @type {number} */ t) =>
		pieArc({ innerRadius: 0, outerRadius: R, startAngle: 0, endAngle: t * 2 * Math.PI }) ?? '';
	const pct = (/** @type {number} */ v) =>
		v === 0 ? '0%' : v < 0.01 ? '<1%' : `${Math.round(v * 100)}%`;
	/** @type {number | null} */
	let pieHover = $state(null);

	// ---- step chart ----
	let innerHeight = $state(800);
	const height = $derived(wide ? Math.max(320, Math.min(440, innerHeight * 0.45)) : 300);
	const M = $derived({ top: 28, right: wide ? 24 : 12, bottom: 30, left: 34 });
	const x = $derived(
		scaleLinear()
			.domain([FIRST, LAST + 1])
			.range([M.left, width - M.right])
	);
	const yMax = $derived(Math.ceil((total * 1.2) / 10) * 10 || 50);
	const y = $derived(
		scaleLinear()
			.domain([0, yMax])
			.range([height - M.bottom, M.top])
	);
	const yTicks = $derived(y.ticks(5));
	const xTicks = $derived(wide ? [2000, 2005, 2010, 2015, 2020, 2025] : [2000, 2010, 2020, 2025]);
	// the line runs on to the end of the last year
	const points = $derived(
		years.length ? [...years, { ...years[years.length - 1], year: LAST + 1 }] : []
	);
	const linePath = $derived(
		line()
			.x((d) => x(d.year))
			.y((d) => y(d.total))
			.curve(curveStepAfter)(/** @type {any} */ (points)) ?? ''
	);
	const areaPath = $derived(
		area()
			.x((d) => x(d.year))
			.y0(y(0))
			.y1((d) => y(d.total))
			.curve(curveStepAfter)(/** @type {any} */ (points)) ?? ''
	);
	// the flag's stripes, each a sixth of 0 to today's total
	const stripes = $derived(
		FLAG.map((color, i) => {
			const top = y(total * (1 - i / FLAG.length));
			const bottom = y(total * (1 - (i + 1) / FLAG.length));
			return { color, y: top, h: bottom - top };
		})
	);
	const first = $derived(years.find((d) => d.total > 0));
	// Nepal: counted from 2024, when registrations began; the Supreme Court directive of June
	// 2026 (the headline) comes after the data
	const nepal = $derived(years.find((d) => d.added.includes('Nepal')));
	const hovered = $derived(active === null ? null : years.find((d) => d.year === active));

	let pointerY = $state(0);
	function move(/** @type {PointerEvent} */ e) {
		const rect = /** @type {Element} */ (e.currentTarget).getBoundingClientRect();
		const yr = Math.floor(x.invert(e.clientX - rect.left + M.left));
		active = Math.max(FIRST, Math.min(LAST, yr));
		pointerY = e.clientY - rect.top + M.top;
	}
	function leave(/** @type {PointerEvent} */ e) {
		if (e.pointerType !== 'touch') active = null;
	}
	function outside(/** @type {PointerEvent} */ e) {
		if (active !== null && !(e.target instanceof Element && e.target.closest('[data-chart]')))
			active = null;
	}
	const flip = $derived(hovered ? x(hovered.year) > width * 0.6 : false);
</script>

<svelte:window bind:innerHeight onpointerdown={outside} />

<div bind:clientWidth={width} class="flex w-full flex-col gap-6 pb-8">
	{#if failed}
		<p class="text-(--ink-soft)">The data couldn’t be loaded. Try refreshing the page.</p>
	{:else if years.length && groups && width}
		<!-- the pies -->
		<section aria-labelledby="d10-pies">
			<h2 id="d10-pies" class="m-0 text-md font-normal text-(--ink-soft)">
				Share of each income group’s economies where same-sex marriage is legal, in
				<span class="year">{year}</span>
				{#if active === null}<span class="text-xs"
						>({fine ? 'hover' : 'tap'} the chart below to change the year)</span
					>{/if}
			</h2>
			<!-- the flag's stripes for the pies' slices, top to bottom across each pie -->
			<svg width="0" height="0" class="absolute" aria-hidden="true">
				<defs>
					<linearGradient id="d10-flag" x1="0" y1={-R} x2="0" y2={R} gradientUnits="userSpaceOnUse">
						{#each FLAG as c, i (c)}
							<stop offset={i / FLAG.length} stop-color={c} />
							<stop offset={(i + 1) / FLAG.length} stop-color={c} />
						{/each}
					</linearGradient>
				</defs>
			</svg>
			<div class="pies">
				{#each GROUPS as g, i (g.key)}
					{@const d = row.find((r) => r.key === g.key)}
					<div
						class="pie"
						role="presentation"
						onpointerenter={() => (pieHover = i)}
						onpointerleave={() => (pieHover = null)}
					>
						<div class="name">{g.name}</div>
						<svg width={R * 2 + 4} height={R * 2 + 4} aria-hidden="true" class="overflow-visible">
							<g transform="translate({R + 2},{R + 2})">
								<circle r={R} class="rest" />
								{#if shares[i].current > 0}
									<path
										d={slice(shares[i].current)}
										fill="url(#d10-flag)"
										fill-opacity={FLAG_OPACITY}
										class="legal"
									/>
								{/if}
							</g>
						</svg>
						<div class="big">{pct(d && d.economies ? d.legal / d.economies : 0)}</div>
						<div class="sub">
							{d?.legal ?? 0} of {d?.economies ?? 0} economies
						</div>
						{#if pieHover === i && d}
							<div class="tip">
								{#if d.countries.length}
									<!-- by continent, then A to Z -->
									{#each byContinent(d.countries, continentOf) as c (c.continent)}
										<div class="tip-group">
											<div class="tip-cont">{c.continent}</div>
											{c.countries.join(', ')}
										</div>
									{/each}
								{:else}
									None yet
								{/if}
							</div>
						{/if}
					</div>
				{/each}
			</div>
		</section>

		<!-- the step chart -->
		<div class="relative" data-chart style:height="{height}px">
			<svg {width} {height} class="block overflow-visible" role="img" aria-labelledby="d10-desc">
				<desc id="d10-desc">
					Step chart of the number of countries where same-sex marriage is legal, {FIRST} to {LAST}:
					from the Netherlands in 2001 to {total} countries in {LAST}. The area under the line is a
					pride flag.
				</desc>
				<defs>
					<clipPath id="d10-area"><path d={areaPath} /></clipPath>
				</defs>

				<g class="axis">
					<text x="0" y={M.top - 14} class="ytitle">Countries where same-sex marriage is legal</text
					>
					{#each yTicks as t (t)}
						<line
							x1={M.left}
							x2={width - M.right}
							y1={y(t)}
							y2={y(t)}
							class={t === 0 ? 'base' : 'grid'}
						/>
						<text x={M.left - 8} y={y(t)} dy="0.32em" text-anchor="end">{t}</text>
					{/each}
					{#each xTicks as t (t)}
						<line x1={x(t)} x2={x(t)} y1={y(0)} y2={y(0) + 4} class="base" />
						<text x={x(t)} y={height - M.bottom + 20} text-anchor="middle">{t}</text>
					{/each}
				</g>

				<!-- the flag, clipped to the area under the step -->
				<g clip-path="url(#d10-area)" opacity={FLAG_OPACITY}>
					{#each stripes as s (s.color)}
						<rect x={M.left} width={width - M.left - M.right} y={s.y} height={s.h} fill={s.color} />
					{/each}
				</g>

				{#if hovered}
					<rect
						x={x(hovered.year)}
						width={x(hovered.year + 1) - x(hovered.year)}
						y={M.top}
						height={y(0) - M.top}
						class="band"
					/>
				{/if}

				<path d={linePath} class="line" />

				<!-- notes -->
				{#if first}
					{@const px = x(first.year)}
					{@const py = y(first.total)}
					<circle cx={px} cy={py} r="4" class="dot" />
					<line x1={px} y1={py - 30} x2={px} y2={py - 7} class="leader" />
					<text x={px - 4} y={py - 52} class="note">
						<tspan x={px - 4} font-weight="700">The Netherlands, {first.year}</tspan>
						<tspan x={px - 4} dy="1.3em">the first country</tspan>
					</text>
				{/if}
				{#if nepal}
					<!-- the dot on the 2024 step, the note up and to the left, clear of the 2025 total -->
					{@const px = x(nepal.year) + (x(nepal.year + 1) - x(nepal.year)) / 2}
					{@const py = y(nepal.total)}
					{@const tx = wide ? x(nepal.year) - 44 : x(nepal.year - 6)}
					{@const ty = wide ? y(nepal.total) - 58 : y(Math.min(yMax - 3, nepal.total + 9))}
					<circle cx={px} cy={py} r="4" class="dot" />
					<line x1={tx + 4} y1={ty + 22} x2={px - 3} y2={py - 5} class="leader" />
					<text x={tx} y={ty} text-anchor="end" class="note">
						<tspan x={tx} font-weight="700">Nepal, {nepal.year}</tspan>
						<tspan x={tx} dy="1.3em"
							>{wide ? 'registrations begin, court directive' : 'court directive'}</tspan
						>
						<tspan x={tx} dy="1.3em">{wide ? 'follows in June 2026' : 'in June 2026'}</tspan>
					</text>
				{/if}
				{#if total}
					{@const ex = x(LAST + 1)}
					{@const ey = y(total)}
					<circle cx={ex} cy={ey} r="4" class="dot" />
					<text x={ex} y={ey - 34} text-anchor="end" class="note">
						<tspan x={ex} class="big">{total}</tspan>
						<tspan x={ex} dy="1.3em">{wide ? 'countries in' : 'in'} {LAST}</tspan>
					</text>
				{/if}

				<!-- hit area -->
				<rect
					x={M.left}
					y={M.top}
					width={Math.max(0, width - M.left - M.right)}
					height={Math.max(0, y(0) - M.top)}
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
					style:left="{flip ? x(hovered.year) - 10 : x(hovered.year + 1) + 10}px"
					style:top="{Math.max(M.top, Math.min(pointerY - 40, height - 150))}px"
					style:transform={flip ? 'translateX(-100%)' : 'none'}
				>
					<p class="font-semibold text-(--ink)">{hovered.year}</p>
					{#if hovered.added.length}
						<p>
							<span class="text-(--ink-soft)">Legalized:</span>
							{list(hovered.added)}
						</p>
					{:else}
						<p class="text-(--ink-soft)">No new country</p>
					{/if}
					<p class="mt-1">
						<span class="font-semibold text-(--ink)">{hovered.total}</span>
						<span class="text-(--ink-soft)"
							>{hovered.total === 1 ? 'country' : 'countries'} in all</span
						>
					</p>
				</div>
			{/if}
		</div>

		<details class="text-md">
			<summary class="cursor-pointer">Show the data as a table</summary>
			<div class="mt-3 overflow-x-auto">
				<table class="w-full font-secondary text-sm">
					<thead>
						<tr>
							<th class="text-left">Year</th>
							<th class="px-2 text-left">Countries that legalized it</th>
							<th class="text-right">Total</th>
						</tr>
					</thead>
					<tbody>
						{#each years.filter((d) => d.added.length) as d (d.year)}
							<tr class="border-t border-current/10">
								<td class="text-left align-top">{d.year}</td>
								<td class="px-2 text-left font-body">{d.added.join(', ')}</td>
								<td class="text-right align-top">{d.total}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</details>
	{/if}
</div>

<style>
	.year {
		font-weight: 600;
		color: var(--ink);
	}
	.pies {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 20px 12px;
		margin-top: 16px;
	}
	.pie {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 6px;
		text-align: center;
	}
	.pie .name {
		font-size: 14px;
		color: var(--ink);
	}
	.pie .big {
		font-family: var(--font-secondary);
		font-size: 20px;
		font-weight: 600;
		line-height: 1.1;
		color: var(--ink);
	}
	.pie .sub {
		font-size: 12px;
		color: var(--ink-soft);
	}
	.rest {
		fill: rgb(243 239 230 / 0.12);
	}
	/* the legal slice, with the night sky's line where it meets the rest */
	.legal {
		stroke: var(--gap);
		stroke-width: 1.5;
		stroke-linejoin: round;
	}
	.tip-group + .tip-group {
		margin-top: 6px;
	}
	/* the continent: small capitals, tracked */
	.tip-cont {
		font-size: 10px;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--ink-soft);
	}
	.tip {
		position: absolute;
		top: 100%;
		left: 50%;
		z-index: 20;
		width: max-content;
		max-width: 240px;
		margin-top: 6px;
		padding: 8px 12px;
		border-radius: 8px;
		font-size: 13px;
		line-height: 1.45;
		text-align: left;
		color: var(--ink);
		transform: translateX(-50%);
		pointer-events: none;
		background: var(--panel);
		backdrop-filter: blur(6px);
		box-shadow: 0 4px 18px rgb(0 0 0 / 0.35);
	}
	.axis text {
		fill: var(--ink-soft);
		font-family: var(--font-secondary);
		font-size: 12px;
	}
	.axis .ytitle {
		font-family: var(--font-body);
	}
	.axis .grid {
		stroke: rgb(243 239 230 / 0.1);
	}
	.axis .base {
		stroke: rgb(243 239 230 / 0.4);
	}
	.line {
		fill: none;
		stroke: var(--ink);
		stroke-width: 2;
		stroke-linejoin: round;
	}
	.band {
		fill: rgb(243 239 230 / 0.16);
		pointer-events: none;
	}
	.dot {
		fill: var(--ink);
		stroke: var(--gap);
		stroke-width: 2;
	}
	.leader {
		stroke: var(--ink-soft);
	}
	.note {
		fill: var(--ink);
		font-size: 13px;
	}
	.note .big {
		font-family: var(--font-secondary);
		font-size: 22px;
		font-weight: 600;
	}
	.tooltip {
		position: absolute;
		z-index: 20;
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
	.tooltip p {
		margin: 0;
	}
	@media (max-width: 699px) {
		.pies {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
</style>
