<script>
	// Dec 8 · Women in parliaments: one dumbbell per country, from its first year in the data
	// (a ring, 2021 for most) to its latest (a dot, 2026 for most: green when closer to parity, purple when further), on the ratio of women's
	// share of seats to their share of the adult population. Six bands run down the chart,
	// from "Very underrepresented" to "Overrepresented"; the world sits at the top, then the
	// continents. Search, filters and sorting as on Dec 5; hover or tap a row for its numbers.
	import { onMount, untrack } from 'svelte';
	import { asset } from '$app/paths';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { scaleLinear } from 'd3-scale';
	import Dropdown from '#lib/components/Dropdown.svelte';
	import { FILE, BANDS, bandOf, parse, CONTINENTS, ratio, signed } from './data.js';

	/** @typedef {import('./data.js').Row} Row */

	/** @type {ReturnType<typeof parse> | null} */
	let data = $state.raw(null);
	let failed = $state(false);

	onMount(async () => {
		try {
			const res = await fetch(asset(FILE));
			if (!res.ok) throw new Error(res.statusText);
			data = parse(await res.text());
		} catch (e) {
			console.error(e);
			failed = true;
		}
	});

	// search, filters and order. The default (every country, by continent) keeps the
	// continents; anything else lists the countries in one list
	let query = $state('');
	let continent = $state('all');
	let band = $state('all'); // the band in the latest year
	let sort = $state('continent');
	const SORTS = [
		{ value: 'continent', label: 'By continent' },
		{ value: 'high', label: 'Highest first' },
		{ value: 'low', label: 'Lowest first' },
		{ value: 'up', label: 'Biggest rise first' },
		{ value: 'down', label: 'Biggest fall first' },
		{ value: 'az', label: 'A to Z' }
	];
	const BAND_KEYS = BANDS.map((_, i) => String(i));
	let more = $state(false); // phones: the dropdowns unfolded
	const moreSet = $derived(
		(continent !== 'all' ? 1 : 0) + (band !== 'all' ? 1 : 0) + (sort !== 'continent' ? 1 : 0)
	);
	const filtered = $derived(query.trim() !== '' || continent !== 'all' || band !== 'all');
	const grouped = $derived(!filtered && sort === 'continent');
	function reset() {
		query = '';
		continent = 'all';
		band = 'all';
	}

	// the view lives in the link (?q=…&continent=Europe&band=4&sort=up), as on Dec 5
	const params = page.url.searchParams;
	const pick = (
		/** @type {string} */ key,
		/** @type {string[]} */ allowed,
		/** @type {string} */ fallback
	) =>
		allowed.includes(params.get(key) ?? '') ? /** @type {string} */ (params.get(key)) : fallback;
	query = params.get('q') ?? '';
	continent = pick('continent', CONTINENTS, 'all');
	band = pick('band', BAND_KEYS, 'all');
	sort = pick(
		'sort',
		SORTS.map((o) => o.value),
		'continent'
	);
	let ready = $state(false);
	onMount(() => (ready = true));
	$effect(() => {
		if (!ready) return;
		const url = new URL(location.href);
		const set = (/** @type {string} */ key, /** @type {string | null} */ value) =>
			value ? url.searchParams.set(key, value) : url.searchParams.delete(key);
		set('q', query.trim() || null);
		set('continent', continent === 'all' ? null : continent);
		set('band', band === 'all' ? null : band);
		set('sort', sort === 'continent' ? null : sort);
		if (url.search === location.search) return;
		const state = untrack(() => page.state);
		// eslint-disable-next-line svelte/no-navigation-without-resolve
		goto(url, { state, shallow: true, replace: true });
	});

	const byLatest = (/** @type {Row} */ a, /** @type {Row} */ b) =>
		b.last.value - a.last.value || a.name.localeCompare(b.name);
	/** by continent: each continent's countries, highest first */
	const groups = $derived(
		data
			? CONTINENTS.map((name) => ({
					name,
					rows: data.rows.filter((r) => r.continent === name).sort(byLatest)
				})).filter((g) => g.rows.length)
			: []
	);
	/** the countries shown when not grouped: filtered, then sorted */
	const list = $derived.by(() => {
		if (!data) return [];
		const q = query.trim().toLowerCase();
		const rows = data.rows.filter(
			(r) =>
				(!q || r.name.toLowerCase().includes(q) || r.key.toLowerCase().includes(q)) &&
				(continent === 'all' || r.continent === continent) &&
				(band === 'all' || bandOf(r.last.value) === +band)
		);
		if (sort === 'high') return rows.sort(byLatest);
		if (sort === 'low') return rows.sort((a, b) => -byLatest(a, b));
		if (sort === 'up') return rows.sort((a, b) => b.change - a.change || byLatest(a, b));
		if (sort === 'down') return rows.sort((a, b) => a.change - b.change || byLatest(a, b));
		if (sort === 'az') return rows.sort((a, b) => a.name.localeCompare(b.name));
		return rows.sort(
			(a, b) => CONTINENTS.indexOf(a.continent) - CONTINENTS.indexOf(b.continent) || byLatest(a, b)
		);
	});

	// columns: names, the chart, the latest value
	let width = $state(0);
	const narrow = $derived(width < 640);
	const LABEL = $derived(narrow ? 104 : 168);
	const LATEST = $derived(narrow ? 36 : 52);
	const SPARK = $derived(narrow ? 0 : 64); // phones: no sparklines, the chart keeps the room
	const plotW = $derived(Math.max(0, width - LABEL - LATEST - SPARK));
	const cellH = $derived(narrow ? 16 : 18);
	const PAD = 6; // room for the dots at either end
	// 0 to 1 takes four fifths of the width, 1 to 2 the last fifth: nearly every country is
	// under 1, and only one goes past 1.3
	const x = $derived(
		scaleLinear()
			.domain([0, 1, 2])
			.range([PAD, PAD + (plotW - 2 * PAD) * 0.8, plotW - PAD])
	);
	const TICKS = [0, 0.2, 0.4, 0.6, 0.8, 1, 1.5, 2];
	// the bands' names go in the header only when the narrowest band has room for them on two
	// lines ("Somewhat under-" / "represented"); otherwise (phones, tablets) they're listed
	// above the chart
	const namesInHead = $derived(x(0.2) - x(0) >= 112);
	/** a header name, allowed to break inside "underrepresented" */
	const headName = (/** @type {string} */ n) =>
		n.replace('underrepresented', 'under\u00ADrepresented');

	// a row's sparkline, every year from the first to the last in the file: each row on its own
	// scale, but never less than 0.1 tall, so a change of 0.01 stays a nearly flat line; a gap
	// where a year is missing
	const MIN_SPAN = 0.1;
	function spark(/** @type {Row} */ row) {
		if (!data) return { line: '', end: null };
		const { firstYear, lastYear } = data;
		const vs = row.values.map((d) => d.value);
		const mid = (Math.min(...vs) + Math.max(...vs)) / 2;
		const span = Math.max(MIN_SPAN, Math.max(...vs) - Math.min(...vs));
		const lo = mid - span / 2;
		const pad = 2;
		const sx = (/** @type {number} */ yr) =>
			pad + ((yr - firstYear) / (lastYear - firstYear)) * (SPARK - 8 - 2 * pad);
		const sy = (/** @type {number} */ v) => cellH - 2 - ((v - lo) / span) * (cellH - 4);
		let line = '';
		let prev = -Infinity;
		for (const d of row.values) {
			line += `${d.year === prev + 1 ? 'L' : 'M'}${sx(d.year).toFixed(1)},${sy(d.value).toFixed(1)}`;
			prev = d.year;
		}
		return { line, end: { x: sx(row.last.year), y: sy(row.last.value) } };
	}

	// hover (mouse) or tap (touch): the row, and where its tooltip goes
	/** @type {{row: Row, x: number, top: number, bottom: number} | null} */
	let hover = $state.raw(null);
	/** @type {HTMLElement | undefined} */
	let box = $state();
	function over(/** @type {PointerEvent} */ e, /** @type {Row} */ row) {
		if (!box) return;
		const b = box.getBoundingClientRect();
		const c = /** @type {Element} */ (e.currentTarget).getBoundingClientRect();
		hover = {
			row,
			x: c.left - b.left + LABEL + x(row.last.value),
			top: c.top - b.top,
			bottom: c.bottom - b.top
		};
	}
	function leave(/** @type {PointerEvent} */ e) {
		if (e.pointerType !== 'touch') hover = null;
	}
	function outside(/** @type {PointerEvent} */ e) {
		if (hover && !(e.target instanceof Element && e.target.closest('[data-row]'))) hover = null;
	}
	let tipW = $state(0);
	let tipH = $state(0);
	const tip = $derived.by(() => {
		if (!hover) return null;
		const tx = Math.max(0, Math.min(width - tipW, hover.x - tipW / 2));
		const above = hover.top - tipH - 8;
		return { x: tx, y: above > 60 ? above : hover.bottom + 8 };
	});
	/** 0.54 → "54 for every 100 at parity" */
	const per100 = (/** @type {number} */ v) => Math.round(v * 100);
	/** the latest dot's colour: closer to parity than in the first year (green), further from
	 * it (purple), or no change (or a single year: grey). Closer, not higher: Rwanda going
	 * from 1.16 to 1.21 moves away from parity */
	const trend = (/** @type {Row} */ r) => {
		const d = Math.abs(r.last.value - 1) - Math.abs(r.first.value - 1);
		return r.values.length < 2 || Math.abs(d) < 0.005 ? 'same' : d < 0 ? 'better' : 'worse';
	};
	const TREND_LABEL = {
		better: 'Closer to parity',
		worse: 'Further from parity',
		same: 'No change'
	};
</script>

<svelte:window onpointerdown={outside} />

<!-- Bootstrap Icons "filter", for the order dropdown -->
{#snippet sortIcon()}
	<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
		<path
			d="M6 10.5a.5.5 0 0 1 .5-.5h3a.5.5 0 0 1 0 1h-3a.5.5 0 0 1-.5-.5m-2-3a.5.5 0 0 1 .5-.5h7a.5.5 0 0 1 0 1h-7a.5.5 0 0 1-.5-.5m-2-3a.5.5 0 0 1 .5-.5h11a.5.5 0 0 1 0 1h-11a.5.5 0 0 1-.5-.5"
		/>
	</svg>
{/snippet}

{#snippet bell(/** @type {Row} */ row)}
	{@const a = x(row.first.value)}
	{@const b = x(row.last.value)}
	{@const cy = cellH / 2}
	<svg width={plotW} height={cellH} class="bell block overflow-visible">
		{#if row.values.length > 1}
			<line x1={a} x2={b} y1={cy} y2={cy} class="link" />
			<circle cx={a} {cy} r={narrow ? 3 : 3.5} class="first" />
		{/if}
		<circle cx={b} {cy} r={narrow ? 3.6 : 4.4} class="last {trend(row)}" />
	</svg>
{/snippet}

{#snippet sparkOf(/** @type {Row} */ row)}
	{@const sp = spark(row)}
	<svg width={SPARK} height={cellH} class="spark block overflow-visible">
		<path d={sp.line} />
		{#if sp.end}<circle cx={sp.end.x} cy={sp.end.y} r="1.9" class={trend(row)} />{/if}
	</svg>
{/snippet}

{#snippet rowOf(/** @type {Row} */ row, /** @type {string} */ cls = '')}
	<div
		data-row
		role="presentation"
		class="row {cls}"
		class:on={hover?.row === row}
		onpointerenter={(e) => over(e, row)}
		onpointerdown={(e) => over(e, row)}
		onpointerleave={leave}
	>
		<div class="name">{row.name}</div>
		{@render bell(row)}
		<div class="latest">{ratio(row.last.value)}</div>
		{#if !narrow}{@render sparkOf(row)}{/if}
	</div>
{/snippet}

<div bind:clientWidth={width} class="flex w-full flex-col gap-5 pb-8">
	{#if failed}
		<p class="text-(--ink-soft)">The data couldn’t be loaded. Try refreshing the page.</p>
	{:else if data && width}
		<!-- search, filters and order (styles shared with Dec 4 and 5, in app.css) -->
		<form
			class="filters flex flex-wrap items-end gap-x-4 gap-y-4 text-sm lg:gap-y-2"
			onsubmit={(e) => e.preventDefault()}
			aria-label="Filter and sort the countries"
		>
			<label class="flex w-full items-center gap-2 sm:w-auto sm:max-w-72 sm:min-w-48 sm:flex-1">
				<span class="sr-only">Search a country</span>
				<input
					type="search"
					bind:value={query}
					placeholder="Search a country"
					class="field w-full"
					autocomplete="off"
				/>
			</label>
			<button
				type="button"
				class="more-toggle"
				aria-expanded={more}
				aria-controls="day8-more"
				onclick={() => (more = !more)}
			>
				Continent, band & order
				{#if moreSet}<span class="badge">{moreSet}</span>{/if}
				<span class="flex-1"></span>
				<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" class="chevron">
					<path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.5" />
				</svg>
			</button>
			<div id="day8-more" class="more" class:open={more}>
				<Dropdown
					label="Continent"
					bind:value={continent}
					options={[
						{ value: 'all', label: 'All continents' },
						...CONTINENTS.map((name) => ({ value: name, label: name }))
					]}
				/>
				<Dropdown
					label="Band in {data.lastYear}"
					bind:value={band}
					options={[
						{ value: 'all', label: 'All bands' },
						...BANDS.map((b, i) => ({ value: String(i), label: b.name }))
					]}
				/>
				<Dropdown label="Order" bind:value={sort} options={SORTS} icon={sortIcon} />
			</div>
			<p class="m-0 w-full text-xs text-(--ink-soft)" aria-live="polite">
				{#if filtered}
					Showing {list.length} of {data.rows.length} ·
					<button type="button" class="underline" onclick={reset}>Clear filters</button>
				{:else}
					{data.rows.length} countries{grouped ? ', by continent' : ''}
				{/if}
			</p>
		</form>

		<!-- legend -->
		<div class="flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-(--ink-soft)">
			<div class="flex items-center gap-2">
				<svg width="56" height="14" aria-hidden="true" class="bell overflow-visible">
					<line x1="6" x2="48" y1="7" y2="7" class="link" />
					<circle cx="6" cy="7" r="3.5" class="first" />
					<circle cx="48" cy="7" r="4.4" class="last same" />
				</svg>
				<span>
					{data.firstYear} <span aria-hidden="true">→</span>
					{data.lastYear}
					<span class="font-secondary text-xs">(first and latest year for most countries)</span>
				</span>
			</div>
			{#each ['better', 'worse', 'same'] as t (t)}
				<div class="flex items-center gap-2">
					<svg width="10" height="10" aria-hidden="true" class="overflow-visible"
						><circle cx="5" cy="5" r="4.4" class="last {t}" /></svg
					>
					{TREND_LABEL[t]}
				</div>
			{/each}
			<div class="flex items-center gap-2">
				<svg width="10" height="16" aria-hidden="true"
					><line x1="5" x2="5" y1="0" y2="16" class="parity" /></svg
				>
				Parity (1)
			</div>
			{#if !narrow}
				<div class="flex items-center gap-2">
					<svg width="34" height="14" class="spark" aria-hidden="true">
						<path d="M2,10L8,9L14,5L20,6L26,3L30,3" />
					</svg>
					{data.firstYear}–{data.lastYear}, each row on its own scale
				</div>
			{/if}
			<div class="flex items-center gap-2">
				<svg width="10" height="16" aria-hidden="true"
					><line x1="5" x2="5" y1="0" y2="16" class="world-line" /></svg
				>
				World, {data.lastYear}
			</div>
		</div>

		<!-- phones: the bands' names, too long for the chart's header -->
		{#if !namesInHead}
			<ol class="bands-key">
				{#each BANDS as b, i (b.name)}
					<li>
						<span class="range">{i === 0 ? '< 0.2' : i === 5 ? '> 1' : `${b.from}–${b.to}`}</span>
						{b.name}
					</li>
				{/each}
			</ol>
		{/if}

		<!-- the chart: drawn for the eye; the same numbers are in the table below for screen
		     readers -->
		<div
			bind:this={box}
			class="relative"
			aria-hidden="true"
			style:--cols="{LABEL}px {plotW}px {LATEST}px{narrow ? '' : ` ${SPARK}px`}"
			style:--cell-h="{cellH}px"
		>
			<!-- the bands, behind every row; parity and the world's latest value across them -->
			<svg
				class="bands"
				style:left="{LABEL}px"
				width={plotW}
				height="100%"
				preserveAspectRatio="none"
			>
				{#each BANDS as b, i (b.name)}
					<rect
						x={x(b.from)}
						width={x(b.to) - x(b.from)}
						y="0"
						height="100%"
						class="band b{i}"
						class:lit={hover && bandOf(hover.row.last.value) === i}
					/>
				{/each}
				<line x1={x(1)} x2={x(1)} y1="0" y2="100%" class="parity" />
				<line
					x1={x(data.world.last.value)}
					x2={x(data.world.last.value)}
					y1="0"
					y2="100%"
					class="world-line"
				/>
			</svg>

			<div class="head">
				<div class="row">
					<div></div>
					<div class="relative" style:height={namesInHead ? '30px' : '0px'}>
						{#if namesInHead}
							{#each BANDS as b, i (b.name)}
								<div
									class="band-name"
									class:lit={hover && bandOf(hover.row.last.value) === i}
									style:left="{x(b.from)}px"
									style:width="{x(b.to) - x(b.from)}px"
								>
									{headName(b.name)}
								</div>
							{/each}
						{/if}
					</div>
					<div></div>
					{#if !narrow}<div></div>{/if}
				</div>
				<div class="row ticks">
					<div></div>
					<div class="relative h-3.5">
						{#each narrow ? [0, 0.5, 1, 2] : TICKS as t (t)}
							<span
								class="tick"
								class:end={t === 0}
								class:start={t === 2}
								class:parity-tick={t === 1}
								style:left="{x(t)}px">{t}</span
							>
						{/each}
					</div>
					<div class="latest">{data.lastYear}</div>
					{#if !narrow}<div class="latest spark-head">Trend</div>{/if}
				</div>
			</div>

			{@render rowOf(data.world, 'world')}

			{#if grouped}
				{#each groups as g (g.name)}
					<div class="continent">{g.name}</div>
					{#each g.rows as row (row.key)}{@render rowOf(row)}{/each}
				{/each}
			{:else}
				<div class="mt-3"></div>
				{#each list as row (row.key)}
					{@render rowOf(row)}
				{:else}
					<p class="relative my-6 text-sm text-(--ink-soft)">No country matches.</p>
				{/each}
			{/if}

			{#if hover && tip}
				{@const r = hover.row}
				<div
					class="tooltip"
					bind:clientWidth={tipW}
					bind:clientHeight={tipH}
					style:transform="translate({tip.x}px, {tip.y}px)"
				>
					<!-- who, then the latest value large with its band, then what it means, then
					     the change since the first year -->
					<div class="tip-head">
						<span class="my-2 text-lg font-semibold text-(--ink)">{r.key}</span>
						{#if r !== data.world}<span class="tip-meta">{r.continent}</span>{/if}
					</div>
					<div class="tip-value">
						<span class="big pill {trend(r)}">{ratio(r.last.value)}</span>
						<span class="tip-meta">in {r.last.year}</span>
					</div>
					<div class="tip-band">{BANDS[bandOf(r.last.value)].name}</div>
					<div class="tip-soft">
						Women hold {per100(r.last.value)} seats for every 100 they’d hold at parity.
					</div>
					{#if r.values.length > 1}
						<div class="tip-change">
							<div class="flex items-baseline justify-between gap-3">
								<span class="tip-meta">Since {r.first.year}</span>
								<span class="font-secondary text-xs text-(--ink)">
									{ratio(r.first.value)} → {ratio(r.last.value)}
									<span class="text-(--ink-soft)">({signed(r.change)})</span>
								</span>
							</div>
							<div class="mt-1 flex items-center gap-1.5 text-(--ink)">
								<svg width="10" height="10" aria-hidden="true" class="overflow-visible"
									><circle cx="5" cy="5" r="4" class="last {trend(r)}" /></svg
								>
								{TREND_LABEL[trend(r)]}
							</div>
						</div>
					{/if}
				</div>
			{/if}
		</div>

		<table class="sr-only">
			<caption>
				Representation of women in the lower chamber of parliament: women’s share of seats divided
				by their share of the adult population, first and latest year (Our World in Data)
			</caption>
			<thead>
				<tr>
					<th scope="col">Country</th>
					<th scope="col">Continent</th>
					<th scope="col">First year</th>
					<th scope="col">Ratio</th>
					<th scope="col">Latest year</th>
					<th scope="col">Ratio</th>
					<th scope="col">Band</th>
				</tr>
			</thead>
			<tbody>
				{#each [data.world, ...groups.flatMap((g) => g.rows)] as r (r.key)}
					<tr>
						<th scope="row">{r.key}</th>
						<td>{r.continent || '–'}</td>
						<td>{r.first.year}</td>
						<td>{ratio(r.first.value)}</td>
						<td>{r.last.year}</td>
						<td>{ratio(r.last.value)}</td>
						<td>{BANDS[bandOf(r.last.value)].name}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	{/if}
</div>

<style>
	.row {
		position: relative;
		display: grid;
		grid-template-columns: var(--cols);
		align-items: center;
		margin-bottom: 2px;
		border-radius: 3px;
	}
	.row.on {
		background: rgb(243 239 230 / 0.08);
	}
	/* the bands' names and the ticks stay in view while the chart scrolls */
	.head {
		position: sticky;
		top: 0;
		z-index: 5;
		margin-bottom: 4px;
		padding: 6px 0 4px;
		border-radius: 4px;
		background: rgb(36 46 64 / 0.72);
		backdrop-filter: blur(6px);
	}
	.head .row {
		margin: 0;
	}
	.band-name {
		position: absolute;
		bottom: 2px;
		padding: 0 4px;
		font-size: 12px;
		line-height: 1.15;
		text-align: center;
		color: var(--ink-soft);
	}
	.band-name.lit {
		color: var(--ink);
	}
	.tick {
		position: absolute;
		top: 0;
		transform: translateX(-50%);
		font-family: var(--font-secondary);
		font-size: 12px;
		line-height: 14px;
		color: var(--ink-soft);
	}
	.tick.end {
		transform: translateX(-6px);
	}
	.tick.start {
		transform: translateX(calc(-100% + 6px));
	}
	.tick.parity-tick {
		color: var(--ink);
		font-weight: 600;
	}
	.bands {
		position: absolute;
		top: 0;
		pointer-events: none;
	}
	/* faint stripes, one shade every other band; parity's band and the one past it in pink */
	.band {
		fill: rgb(243 239 230 / 0.025);
	}
	.band.b1,
	.band.b3 {
		fill: rgb(243 239 230 / 0.06);
	}
	.band.b4 {
		fill: rgb(255 183 195 / 0.07);
	}
	.band.b5 {
		fill: rgb(255 183 195 / 0.12);
	}
	.band.lit {
		fill: rgb(243 239 230 / 0.12);
	}
	.parity {
		stroke: var(--ink);
		stroke-opacity: 0.6;
		stroke-width: 1.2;
		stroke-dasharray: 3 3;
	}
	.world-line {
		stroke: var(--ink);
		stroke-opacity: 0.3;
		stroke-width: 1;
	}
	.name {
		padding-right: 10px;
		font-size: 13px;
		line-height: 1;
		text-align: right;
		color: var(--ink-soft);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.row.on .name {
		color: var(--ink);
		font-weight: 600;
	}
	.bell {
		height: var(--cell-h);
	}
	.link {
		stroke: var(--ink);
		stroke-opacity: 0.45;
		stroke-width: 2;
		stroke-linecap: round;
	}
	.first {
		fill: var(--color-base);
		stroke: var(--ink);
		stroke-opacity: 0.75;
		stroke-width: 1.4;
	}
	/* the latest year, ringed in the night sky where it overlaps the first */
	.last {
		/* no change: a darker grey, so it isn't mistaken for the pale purple */
		fill: var(--color-grey-darker);
		stroke: var(--color-base);
		stroke-width: 1.5;
	}
	.last.better {
		fill: var(--color-pistachio);
	}
	.last.worse {
		fill: var(--color-lilac);
	}
	.latest {
		padding-left: 8px;
		font-family: var(--font-secondary);
		font-size: 12px;
		color: var(--ink);
		white-space: nowrap;
	}
	.head .latest {
		font-size: 12px;
		color: var(--ink-soft);
	}
	.spark {
		padding-left: 4px;
	}
	.spark-head {
		padding-left: 6px;
	}
	.spark path {
		fill: none;
		stroke: var(--ink);
		stroke-opacity: 0.7;
		stroke-width: 1.3;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.spark circle {
		fill: var(--color-grey-darker);
	}
	.spark circle.better {
		fill: var(--color-pistachio);
	}
	.spark circle.worse {
		fill: var(--color-lilac);
	}
	.world {
		margin-bottom: 4px;
	}
	.world .name {
		color: var(--ink);
		font-weight: 600;
	}
	.continent {
		position: relative;
		margin: 14px 0 6px;
		padding-left: 2px;
		font-size: 12px;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--ink-soft);
	}
	.bands-key {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 2px 10px;
		margin: 0;
		padding: 0;
		list-style: none;
		font-size: 12px;
		color: var(--ink-soft);
	}
	.bands-key li {
		display: contents;
	}
	.bands-key .range {
		font-family: var(--font-secondary);
		font-size: 12px;
		color: var(--ink);
	}
	.tooltip {
		position: absolute;
		top: 0;
		left: 0;
		z-index: 20;
		max-width: 260px;
		padding: 8px 12px;
		border-radius: 8px;
		font-size: 13px;
		line-height: 1.5;
		pointer-events: none;
		background: var(--panel);
		backdrop-filter: blur(6px);
		box-shadow: 0 4px 18px rgb(0 0 0 / 0.35);
	}
	.tip-head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 12px;
	}
	.tip-meta {
		font-size: 12px;
		letter-spacing: 0.04em;
		color: var(--ink-soft);
	}
	.tip-value {
		display: flex;
		align-items: center;
		gap: 6px;
		margin-bottom: 8px;
	}
	/* the latest value: a pill in the trend's colour (green, purple or grey), as on the dots */
	.tip-value .big {
		font-family: var(--font-secondary);
		font-size: 16px;
		font-weight: 600;
		line-height: 1.2;
	}
	.pill {
		display: inline-block;
		padding: 0 8px;
		border-radius: 999px;
		color: var(--color-base);
		background: var(--color-grey-darker);
	}
	.pill.better {
		background: var(--color-pistachio);
	}
	.pill.worse {
		background: var(--color-lilac);
	}
	.tip-band {
		font-weight: 600;
		color: var(--ink);
	}
	.tip-soft {
		margin-top: 2px;
		font-size: 12px;
		line-height: 1.4;
		color: var(--ink-soft);
	}
	.tip-change {
		margin: 8px 0;
		padding-top: 8px;
		border-top: 1px solid rgb(243 239 230 / 0.14);
		font-size: 12px;
	}
	@media (max-width: 639px) {
		.name {
			font-size: 12px;
			padding-right: 6px;
		}
		.latest {
			padding-left: 4px;
			font-size: 12px;
		}
	}
</style>
