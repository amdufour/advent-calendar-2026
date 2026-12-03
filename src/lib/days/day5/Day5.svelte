<script>
	// Dec 5 · Electric cars go mainstream: a matrix, countries down (the world first, then by
	// continent), years across, each cell from dark green to pistachio and cream.
	// Two measures, toggled: electric cars sold, and their share of new cars. Each row ends
	// with the latest value and a sparkline; a checkbox marks the year-on-year drops (a
	// grapefruit arrow in the cell, grapefruit stretches on the sparkline). Search, filters
	// and sorting list the countries without their continents. Hover or tap a cell for its
	// numbers.
	import { onMount, untrack } from 'svelte';
	import { asset } from '$app/paths';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import Dropdown from '#lib/components/Dropdown.svelte';
	import {
		YEARS,
		SALES_TICKS,
		SHARE_TICKS,
		parse,
		salesColor,
		shareColor,
		fell,
		short,
		percent,
		full,
		CONTINENTS
	} from './data.js';

	/** @typedef {import('./data.js').Row} Row */
	/** @typedef {import('./data.js').Metric} Metric */

	/** @type {ReturnType<typeof parse> | null} */
	let data = $state.raw(null);
	let failed = $state(false);

	onMount(async () => {
		try {
			const [sales, share] = await Promise.all(
				['data/5/ev-sales.csv', 'data/5/electric-car-sales-share.csv'].map(async (f) => {
					const res = await fetch(asset(f));
					if (!res.ok) throw new Error(`${f}: ${res.statusText}`);
					return res.text();
				})
			);
			data = parse(sales, share);
		} catch (e) {
			console.error(e);
			failed = true;
		}
	});

	// the measure, and whether drops are marked
	let metric = $state(/** @type {Metric} */ ('sales'));
	let yoy = $state(false);

	// search, filters and order. The default (every country, by continent) keeps the
	// continents; anything else lists the countries in one list
	let query = $state('');
	let continent = $state('all');
	let fellOnly = $state(false); // only countries whose measure fell in the last year
	let sort = $state('continent');
	const SORTS = [
		{ value: 'continent', label: 'By continent' },
		{ value: 'az', label: 'A to Z' },
		{ value: 'high', label: `Highest in ${YEARS.at(-1)} first` },
		{ value: 'low', label: `Lowest in ${YEARS.at(-1)} first` }
	];
	let more = $state(false); // phones: the dropdowns unfolded
	const moreSet = $derived((continent !== 'all' ? 1 : 0) + (sort !== 'continent' ? 1 : 0));
	const filtered = $derived(query.trim() !== '' || continent !== 'all' || fellOnly);
	const grouped = $derived(!filtered && sort === 'continent');
	function reset() {
		query = '';
		continent = 'all';
		fellOnly = false;
	}

	// the view lives in the link (?measure=share&drops=1&q=…&continent=Europe&fell=1&sort=high),
	// as on Dec 4, so it can be shared: read once on load, then kept up to date
	const params = page.url.searchParams;
	const pick = (
		/** @type {string} */ key,
		/** @type {string[]} */ allowed,
		/** @type {string} */ fallback
	) =>
		allowed.includes(params.get(key) ?? '') ? /** @type {string} */ (params.get(key)) : fallback;
	metric = /** @type {Metric} */ (pick('measure', ['share'], 'sales'));
	yoy = params.get('drops') === '1';
	query = params.get('q') ?? '';
	continent = pick('continent', CONTINENTS, 'all');
	fellOnly = params.get('fell') === '1';
	sort = pick(
		'sort',
		SORTS.map((o) => o.value),
		'continent'
	);
	let ready = $state(false);
	onMount(() => (ready = true)); // the router can't update the link before it's mounted
	$effect(() => {
		if (!ready) return;
		// from the address bar, not page.url: updating the link mustn't re-run this
		const url = new URL(location.href);
		const set = (/** @type {string} */ key, /** @type {string | null} */ value) =>
			value ? url.searchParams.set(key, value) : url.searchParams.delete(key);
		set('measure', metric === 'share' ? 'share' : null);
		set('drops', yoy ? '1' : null);
		set('q', query.trim() || null);
		set('continent', continent === 'all' ? null : continent);
		set('fell', fellOnly ? '1' : null);
		set('sort', sort === 'continent' ? null : sort);
		if (url.search === location.search) return;
		const state = untrack(() => page.state);
		// the same page, only its query changes (shallow: nothing reloads, scroll and focus
		// stay where they are); nothing for resolve() to do
		// eslint-disable-next-line svelte/no-navigation-without-resolve
		goto(url, { state, shallow: true, replace: true });
	});
	const allRows = $derived(data ? data.groups.flatMap((g) => g.rows) : []);
	const LAST = YEARS.length - 1;
	/** the countries shown when not grouped: filtered, then sorted (no data last) */
	const list = $derived.by(() => {
		const q = query.trim().toLowerCase();
		const rows = allRows.filter(
			(r) =>
				(!q || r.name.toLowerCase().includes(q) || r.key.toLowerCase().includes(q)) &&
				(continent === 'all' || r.continent === continent) &&
				(!fellOnly || fell(values(r), LAST))
		);
		const last = (/** @type {Row} */ r) => values(r)[LAST];
		if (sort === 'high' || sort === 'low') {
			const dir = sort === 'high' ? -1 : 1;
			return rows.sort((a, b) => {
				const va = last(a);
				const vb = last(b);
				if (va === null || vb === null) return va === null ? (vb === null ? 0 : 1) : -1;
				return dir * (va - vb) || a.name.localeCompare(b.name);
			});
		}
		if (sort === 'az') return rows.sort((a, b) => a.name.localeCompare(b.name));
		// by continent, filtered: continents in their usual order, A to Z within
		const order = data ? data.groups.map((g) => g.name) : [];
		return rows.sort(
			(a, b) =>
				order.indexOf(a.continent) - order.indexOf(b.continent) || a.name.localeCompare(b.name)
		);
	});
	const METRICS = [
		{ key: 'sales', label: 'Cars sold' },
		{ key: 'share', label: 'Share of new cars' }
	];

	const sColor = $derived(data ? salesColor(data.max) : null);
	/** the cell colour of a value in the current measure */
	const fill = (/** @type {number} */ v) =>
		metric === 'share' ? shareColor(v) : (sColor?.(Math.max(1, v)) ?? null);
	/** where a value sits on the ramp, 0 to 1: text on the darker half is drawn in the ink */
	const rampAt = (/** @type {number} */ v) =>
		metric === 'share' ? v / 100 : data ? Math.log10(Math.max(1, v)) / Math.log10(data.max) : 0;
	const fmt = (/** @type {number} */ v) => (metric === 'share' ? percent(v) : short(v));
	const values = (/** @type {Row} */ row) => (metric === 'share' ? row.share : row.sales);

	// columns: names, one per year, the latest year's value, the sparkline
	let width = $state(0);
	const narrow = $derived(width < 640);
	// the names column: as wide as the longest name (measured once the font is in), plus the
	// gap before the cells; never wider than 150px, or 96px on phones
	let nameW = $state(0);
	$effect(() => {
		if (!data) return;
		const names = [data.world, ...data.groups.flatMap((g) => g.rows)].map((r) => r.name);
		const measure = () => {
			const ctx = document.createElement('canvas').getContext('2d');
			if (!ctx) return;
			const family = getComputedStyle(document.documentElement).fontFamily;
			ctx.font = `600 13px ${family}`; // the widest case: World's bold
			nameW = Math.ceil(Math.max(...names.map((n) => ctx.measureText(n).width)));
		};
		measure();
		document.fonts?.ready.then(measure);
	});
	const LABEL = $derived(narrow ? 96 : nameW ? Math.min(150, nameW + 12) : 150);
	const LATEST = $derived(narrow ? 40 : 56);
	const SPARK = $derived(narrow ? 38 : 72);
	const colW = $derived((width - LABEL - LATEST - SPARK) / YEARS.length);
	const cellH = $derived(narrow ? 16 : 18);
	// every year when there's room, else every fifth (but not the last: the latest column's
	// header, just beside it, already says it)
	const showYear = (/** @type {number} */ y) => colW >= 36 || (y % 5 === 0 && y !== YEARS.at(-1));
	const yearLabel = (/** @type {number} */ y) => (colW >= 36 || !narrow ? `${y}` : `’${y % 100}`);

	// a row's sparkline, on its own scale (0 to the row's highest): one line per unbroken
	// stretch of data, and the drops drawn over it in grapefruit when they're marked
	function spark(/** @type {Row} */ row) {
		const v = values(row);
		const max = Math.max(...v.map((x) => x ?? 0)) || 1;
		const pad = 2;
		const x = (/** @type {number} */ i) => pad + (i / (YEARS.length - 1)) * (SPARK - 8 - 2 * pad);
		const y = (/** @type {number} */ val) => cellH - 2 - (val / max) * (cellH - 4);
		let line = '';
		const drops = [];
		for (let i = 0; i < v.length; i++) {
			const b = v[i];
			if (b === null) continue;
			const a = i > 0 ? v[i - 1] : null;
			line += `${a === null ? 'M' : 'L'}${x(i).toFixed(1)},${y(b).toFixed(1)}`;
			if (a !== null && fell(v, i)) drops.push({ i, d: `M${x(i - 1)},${y(a)}L${x(i)},${y(b)}` });
		}
		const last = v.findLastIndex((val) => val !== null);
		const end = last >= 0 ? { x: x(last), y: y(/** @type {number} */ (v[last])) } : null;
		return { line, drops, end };
	}

	// hover (mouse) or tap (touch): the cell, and where its tooltip goes
	/** @type {{row: Row, i: number, x: number, top: number, bottom: number} | null} */
	let hover = $state.raw(null);
	/** @type {HTMLElement | undefined} */
	let box = $state();
	function over(/** @type {PointerEvent} */ e, /** @type {Row} */ row, /** @type {number} */ i) {
		if (!box) return;
		const b = box.getBoundingClientRect();
		const c = /** @type {Element} */ (e.currentTarget).getBoundingClientRect();
		hover = {
			row,
			i,
			x: c.left + c.width / 2 - b.left,
			top: c.top - b.top,
			bottom: c.bottom - b.top
		};
	}
	function leave(/** @type {PointerEvent} */ e) {
		if (e.pointerType !== 'touch') hover = null;
	}
	function outside(/** @type {PointerEvent} */ e) {
		if (hover && !(e.target instanceof Element && e.target.closest('[data-cell]'))) hover = null;
	}

	// the tooltip's numbers: both measures, the change in the current one
	const info = $derived.by(() => {
		if (!hover || !data) return null;
		const { row, i } = hover;
		const v = values(row)[i];
		const prev = i > 0 ? values(row)[i - 1] : null;
		const world = data.world.sales[i];
		const sales = row.sales[i];
		let change = null;
		if (v !== null && prev !== null) {
			if (metric === 'share') {
				const d = v - prev;
				const pts = Math.abs(d) >= 1 ? Math.round(Math.abs(d)) : Math.abs(d).toFixed(1);
				change = `${d >= 0 ? '+' : '−'}${pts} ${pts === 1 ? 'point' : 'points'}`;
			} else if (prev > 0) {
				const d = (v - prev) / prev;
				change = `${d >= 0 ? '+' : '−'}${pctFmt(Math.abs(d))}`;
			}
		}
		return {
			v,
			change,
			down: fell(values(row), i),
			sales,
			share: row.share[i],
			ofWorld: sales !== null && world && row !== data.world ? sales / world : null
		};
	});
	const pctFmt = (/** @type {number} */ x) =>
		`${x >= 0.1 ? Math.round(x * 100) : (x * 100).toFixed(1)}%`;

	// the tooltip sits above the cell, or below it near the top of the matrix; it stays
	// inside the matrix's width
	let tipW = $state(0);
	let tipH = $state(0);
	const tip = $derived.by(() => {
		if (!hover) return null;
		const x = Math.max(0, Math.min(width - tipW, hover.x - tipW / 2));
		const above = hover.top - tipH - 8;
		return { x, y: above > 40 ? above : hover.bottom + 8 };
	});

	// the legend: the ramp, with a tick every power of ten (sales) or quarter (share)
	const LEG_W = $derived(Math.min(300, width - 24));
	const legend = $derived.by(() => {
		if (!data) return null;
		const max = data.max;
		if (metric === 'share') {
			return {
				title: 'Share of new cars that are electric',
				at: (/** @type {number} */ t) => fill(t * 100),
				x: (/** @type {number} */ v) => (v / 100) * LEG_W,
				ticks: SHARE_TICKS.map((t) => ({ v: t, label: `${t}%` })),
				note: 'Electric cars as a share of all new cars sold that year.'
			};
		}
		return {
			title: 'Electric cars sold in the year',
			at: (/** @type {number} */ t) => fill(Math.pow(max, t)),
			x: (/** @type {number} */ v) => (Math.log10(v) / Math.log10(max)) * LEG_W,
			ticks: SALES_TICKS.filter((t) => t <= max).map((t) => ({ v: t, label: short(t) })),
			note: 'Each step on the scale is 10 times more cars.'
		};
	});
	// the world's latest share, marked on the share legend
	const worldShare = $derived(data?.world.share.at(-1) ?? null);
</script>

<svelte:window onpointerdown={outside} />

{#snippet cells(/** @type {Row} */ row)}
	{@const v = values(row)}
	<div class="name" class:lit={hover?.row === row}>{row.name}</div>
	{#each v as x, i (i)}
		<div
			data-cell
			role="presentation"
			class="cell"
			class:empty={x === null}
			class:on={hover?.row === row && hover.i === i}
			style:background={x === null ? null : fill(x)}
			onpointerenter={(e) => over(e, row, i)}
			onpointerdown={(e) => over(e, row, i)}
			onpointerleave={leave}
		>
			{#if yoy && fell(v, i)}{@render dropArrow()}{/if}
		</div>
	{/each}
	<!-- the last year's value; a dash where there's none (Seychelles stops in 2023) -->
	<div class="latest" class:none={v.at(-1) === null}>
		{v.at(-1) === null ? '–' : fmt(/** @type {number} */ (v.at(-1)))}
	</div>
	{@const s = spark(row)}
	<svg width={SPARK} height={cellH} class="spark block overflow-visible">
		<path d={s.line} />
		{#if yoy}
			{#each s.drops as d (d.i)}<path d={d.d} class="down" />{/each}
		{/if}
		{#if s.end}<circle cx={s.end.x} cy={s.end.y} r="1.8" />{/if}
	</svg>
{/snippet}

<!-- a drop: a grapefruit arrow pointing down on a small dark disc, so it reads the same on
     every cell colour (red on green alone is too close, and lost to red-green colour
     blindness) -->
{#snippet dropArrow()}
	<svg width="12" height="12" viewBox="0 0 12 12" class="drop" aria-hidden="true">
		<circle cx="6" cy="6" r="6" />
		<path d="M6 2.6v6.2M3.6 6.3 6 8.9l2.4-2.6" />
	</svg>
{/snippet}

<!-- the drop mark's inset shadows, for the arrow and its disc: the shape's inverse, blurred,
     nudged down and kept inside the shape (as on Dec 4's land shapes) -->
<svg width="0" height="0" class="absolute" aria-hidden="true">
	<filter id="day5-inset" x="-50%" y="-50%" width="200%" height="200%">
		<feComponentTransfer in="SourceAlpha">
			<feFuncA type="table" tableValues="1 0" />
		</feComponentTransfer>
		<feGaussianBlur stdDeviation="0.5" />
		<feOffset dx="0.3" dy="0.7" result="shade" />
		<feFlood flood-color="#3a0d12" flood-opacity="0.75" />
		<feComposite in2="shade" operator="in" />
		<feComposite in2="SourceAlpha" operator="in" />
		<feMerge>
			<feMergeNode in="SourceGraphic" />
			<feMergeNode />
		</feMerge>
	</filter>
	<!-- the same for the disc, softer and wider -->
	<filter id="day5-inset-disc" x="-50%" y="-50%" width="200%" height="200%">
		<feComponentTransfer in="SourceAlpha">
			<feFuncA type="table" tableValues="1 0" />
		</feComponentTransfer>
		<feGaussianBlur stdDeviation="1" />
		<feOffset dx="0.4" dy="1.2" result="shade" />
		<feFlood flood-color="#0f1f38" flood-opacity="0.6" />
		<feComposite in2="shade" operator="in" />
		<feComposite in2="SourceAlpha" operator="in" />
		<feMerge>
			<feMergeNode in="SourceGraphic" />
			<feMergeNode />
		</feMerge>
	</filter>
</svg>

<div bind:clientWidth={width} class="flex w-full flex-col gap-5 pb-8">
	{#if failed}
		<p class="text-(--ink-soft)">The data couldn’t be loaded. Try refreshing the page.</p>
	{:else if data && legend && width}
		<!-- search, filters and order (styles shared with Dec 4, in app.css) -->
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
			<div role="group" aria-labelledby="day5-fell-cap">
				<span id="day5-fell-cap" class="caption">Change in {YEARS.at(-1)}</span>
				<button
					type="button"
					class="chip"
					class:on={fellOnly}
					aria-pressed={fellOnly}
					onclick={() => (fellOnly = !fellOnly)}
				>
					<svg width="8" height="11" viewBox="0 0 8 11" class="drop chip-arrow" aria-hidden="true">
						<path d="M4 1v8M1 6l3 3.5L7 6" />
					</svg>
					{metric === 'share' ? 'Share fell' : 'Sales fell'}
				</button>
			</div>
			<!-- phones: a button opens the dropdowns; wider screens show them in the row -->
			<button
				type="button"
				class="more-toggle"
				aria-expanded={more}
				aria-controls="day5-more"
				onclick={() => (more = !more)}
			>
				Continent & order
				{#if moreSet}<span class="badge">{moreSet}</span>{/if}
				<span class="flex-1"></span>
				<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" class="chevron">
					<path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.5" />
				</svg>
			</button>
			<div id="day5-more" class="more" class:open={more}>
				<Dropdown
					label="Continent"
					bind:value={continent}
					options={[
						{ value: 'all', label: 'All continents' },
						...CONTINENTS.map((name) => ({ value: name, label: name }))
					]}
				/>
				<Dropdown label="Order" bind:value={sort} options={SORTS} />
			</div>
			<p class="m-0 w-full text-xs text-(--ink-soft)" aria-live="polite">
				{#if filtered}
					Showing {list.length} of {allRows.length} ·
					<button type="button" class="underline" onclick={reset}>Clear filters</button>
				{:else}
					{allRows.length} countries{grouped ? ', by continent' : ''}
				{/if}
			</p>
		</form>

		<!-- the toggles -->
		<div class="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
			<div class="segmented" role="group" aria-label="Measure">
				{#each METRICS as m (m.key)}
					<button
						type="button"
						aria-pressed={metric === m.key}
						onclick={() => (metric = /** @type {Metric} */ (m.key))}>{m.label}</button
					>
				{/each}
			</div>
			<label class="check">
				<input type="checkbox" bind:checked={yoy} />
				Mark year-on-year drops
			</label>
		</div>

		<!-- legend -->
		<div class="flex flex-wrap items-end gap-x-8 gap-y-3 text-sm text-(--ink-soft)">
			<div>
				<div class="text-(--ink)" class:mb-1.5={metric !== 'share'} class:mb-5={metric === 'share'}>
					{legend.title}
				</div>
				<svg width={LEG_W + 16} height="30" class="block overflow-visible" aria-hidden="true">
					<defs>
						<linearGradient id="day5-ramp">
							{#each Array.from({ length: 21 }, (_, k) => k / 20) as t (t)}
								<stop offset={t} stop-color={legend.at(t)} />
							{/each}
						</linearGradient>
					</defs>
					<rect x="0" y="0" width={LEG_W} height="12" rx="2" fill="url(#day5-ramp)" />
					{#each legend.ticks as t (t.v)}
						<line x1={legend.x(t.v)} x2={legend.x(t.v)} y1="12" y2="16" class="tick" />
						<text x={legend.x(t.v)} y="28" text-anchor="middle" class="tick-label">{t.label}</text>
					{/each}
					{#if metric === 'share' && worldShare !== null}
						<!-- the world's latest share, above the ramp -->
						<path d="M{legend.x(worldShare)},-1l-4,-6h8z" class="world-mark" />
						<text x={legend.x(worldShare) + 7} y="-3" class="tick-label">
							World {YEARS.at(-1)}: {percent(worldShare)}
						</text>
					{/if}
				</svg>
			</div>
			<div class="flex items-center gap-2 pb-3.5">
				<span class="swatch empty"></span> No data
			</div>
			{#if yoy}
				<div class="flex items-center gap-2 pb-3.5">
					<span class="swatch grid place-items-center" style:background={legend.at(0.6)}>
						{@render dropArrow()}
					</span> Fell on the year before
				</div>
			{/if}
			<div class="flex items-center gap-2 pb-3.5">
				<svg width="34" height="14" class="spark" aria-hidden="true">
					<path d="M2,12L12,9L20,4L26,8L32,2" />
					{#if yoy}<path d="M20,4L26,8" class="down" />{/if}
					<circle cx="32" cy="2" r="1.8" />
				</svg>
				Trend, each row on its own scale
			</div>
			<p class="m-0 font-secondary text-xs sm:pb-3.5">{legend.note}</p>
		</div>

		<!-- the matrix: drawn for the eye; the same numbers are in the table below for
		     screen readers -->
		<div
			bind:this={box}
			class="relative"
			aria-hidden="true"
			style:--cols="{LABEL}px repeat({YEARS.length}, minmax(0, 1fr)) {LATEST}px {SPARK}px"
			style:--cell-h="{cellH}px"
		>
			<div class="row head">
				<div></div>
				{#each YEARS as y, i (y)}
					<div class="year" class:lit={hover?.i === i}>{showYear(y) ? yearLabel(y) : ''}</div>
				{/each}
				<div class="latest year">{YEARS.at(-1)}</div>
				<div class="year text-left">{narrow ? '' : 'Trend'}</div>
			</div>

			<div class="row world">{@render cells(data.world)}</div>

			{#if grouped}
				{#each data.groups as g (g.name)}
					<div class="continent">{g.name}</div>
					{#each g.rows as row (row.key)}
						<div class="row">{@render cells(row)}</div>
					{/each}
				{/each}
			{:else}
				<div class="mt-3"></div>
				{#each list as row (row.key)}
					<div class="row">{@render cells(row)}</div>
				{:else}
					<p class="my-6 text-sm text-(--ink-soft)">No country matches.</p>
				{/each}
			{/if}

			{#if hover && info && tip}
				<div
					class="tooltip"
					bind:clientWidth={tipW}
					bind:clientHeight={tipH}
					style:transform="translate({tip.x}px, {tip.y}px)"
				>
					<div class="font-semibold text-(--ink)">
						{hover.row.name}
						<span class="font-normal text-(--ink-soft)">· {YEARS[hover.i]}</span>
					</div>
					{#if info.v === null}
						<div class="text-(--ink-soft)">No data</div>
					{:else}
						<div>
							<span
								class="pill"
								style:background={fill(info.v)}
								style:color={rampAt(info.v) < 0.5 ? 'var(--ink)' : null}>{fmt(info.v)}</span
							>
							{metric === 'share' ? 'of new cars were electric' : 'electric cars sold'}
						</div>
						{#if info.change}
							<div class:down={info.down} class="change">
								{info.change} on {YEARS[hover.i - 1]}
							</div>
						{/if}
						{#if metric === 'sales' && info.share !== null}
							<div class="text-(--ink-soft)">{percent(info.share)} of new cars</div>
						{:else if metric === 'share' && info.sales !== null}
							<div class="text-(--ink-soft)">{short(info.sales)} electric cars sold</div>
						{/if}
						{#if metric === 'sales' && info.ofWorld !== null}
							<div class="text-(--ink-soft)">{pctFmt(info.ofWorld)} of the world’s sales</div>
						{/if}
					{/if}
				</div>
			{/if}
		</div>

		<table class="sr-only">
			<caption>
				{metric === 'share'
					? 'Share of new cars that are electric, by country and year (IEA, via Our World in Data)'
					: 'Electric cars sold, by country and year (IEA)'}
			</caption>
			<thead>
				<tr>
					<th scope="col">Country</th>
					{#each YEARS as y (y)}<th scope="col">{y}</th>{/each}
				</tr>
			</thead>
			<tbody>
				{#each [data.world, ...data.groups.flatMap((g) => g.rows)] as row (row.key)}
					<tr>
						<th scope="row">{row.name}</th>
						{#each values(row) as v, i (i)}
							<td
								>{v === null ? 'no data' : metric === 'share' ? percent(v) : full(v)}{yoy &&
								fell(values(row), i)
									? ' (fell)'
									: ''}</td
							>
						{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	{/if}
</div>

<style>
	.row {
		display: grid;
		grid-template-columns: var(--cols);
		column-gap: 2px;
		align-items: center;
		margin-bottom: 2px;
	}
	/* the years stay in view while the matrix scrolls */
	.head {
		position: sticky;
		top: 0;
		z-index: 5;
		padding: 6px 0 4px;
		border-radius: 4px;
		background: rgb(36 46 64 / 0.72);
		backdrop-filter: blur(6px);
	}
	.year {
		font-family: var(--font-secondary);
		font-size: 11px;
		color: var(--ink-soft);
		text-align: center;
		white-space: nowrap;
		overflow: visible;
	}
	.year.lit {
		color: var(--ink);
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
	.name.lit {
		color: var(--ink);
		font-weight: 600;
	}
	/* a cell: its colour, and a drop arrow in the middle when drops are marked */
	.cell {
		position: relative;
		display: grid;
		place-items: center;
		height: var(--cell-h);
		border-radius: 2px;
	}
	.cell.empty,
	.swatch.empty {
		box-shadow: inset 0 0 0 1px rgb(243 239 230 / 0.16);
	}
	/* the drop arrow, on its dark disc */
	.drop {
		flex-shrink: 0;
		overflow: visible;
	}
	/* in a cell: the disc pressed into the cell, with an inset shadow along its top edge
	   (#day5-inset-disc), and the arrow pressed into the disc (#day5-inset) */
	.cell .drop circle {
		filter: url(#day5-inset-disc);
	}
	.cell .drop path {
		filter: url(#day5-inset);
	}
	.drop circle {
		fill: var(--ink);
	}
	.drop path {
		fill: none;
		stroke: var(--color-grapefruit);
		stroke-width: 1.9;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.cell.on {
		outline: 2px solid var(--ink);
		outline-offset: 1px;
		z-index: 1;
	}
	.swatch {
		position: relative;
		display: inline-block;
		width: 16px;
		height: 12px;
		border-radius: 2px;
	}
	.latest {
		padding-left: 8px;
		font-family: var(--font-secondary);
		font-size: 11px;
		color: var(--ink);
		white-space: nowrap;
	}
	.latest.none {
		color: var(--ink-soft);
	}
	.latest.year {
		text-align: left;
	}
	.spark {
		padding-left: 4px;
	}
	.spark path {
		fill: none;
		stroke: var(--ink);
		stroke-opacity: 0.7;
		stroke-width: 1.3;
		stroke-linecap: round;
	}
	.spark path.down {
		stroke: var(--color-grapefruit);
		stroke-opacity: 1;
		stroke-width: 1.6;
	}
	.spark circle {
		fill: var(--ink);
	}
	.world {
		margin-bottom: 4px;
	}
	.world .name {
		color: var(--ink);
		font-weight: 600;
	}
	.continent {
		margin: 14px 0 6px;
		padding-left: 2px;
		font-size: 11px;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--ink-soft);
	}
	.tooltip {
		position: absolute;
		top: 0;
		left: 0;
		z-index: 20;
		max-width: 240px;
		padding: 8px 12px;
		border-radius: 8px;
		font-size: 13px;
		line-height: 1.5;
		pointer-events: none;
		background: var(--panel);
		backdrop-filter: blur(6px);
		box-shadow: 0 4px 18px rgb(0 0 0 / 0.35);
	}
	.change {
		color: var(--ink-soft);
	}
	.change.down {
		color: var(--color-grapefruit);
	}
	.tick {
		stroke: var(--ink-soft);
	}
	.tick-label {
		fill: var(--ink-soft);
		font-family: var(--font-secondary);
		font-size: 11px;
	}
	.world-mark {
		fill: var(--ink);
	}
	/* the measure: two buttons side by side, the chosen one filled */
	.segmented {
		display: inline-flex;
		padding: 2px;
		border: 1px solid rgb(243 239 230 / 0.2);
		border-radius: 999px;
	}
	.segmented button {
		padding: 4px 14px;
		border-radius: 999px;
		color: var(--ink-soft);
		transition:
			background 0.15s,
			color 0.15s;
	}
	.segmented button:hover {
		color: var(--ink);
	}
	.segmented button[aria-pressed='true'] {
		background: var(--ink);
		color: var(--color-base);
		font-weight: 600;
	}
	/* mark drops: a checkbox in the ink */
	.check {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		color: var(--ink);
		cursor: pointer;
	}
	.check input {
		width: 16px;
		height: 16px;
		margin: 0;
		accent-color: var(--ink);
		cursor: pointer;
	}
	.segmented button:focus-visible,
	.check input:focus-visible {
		outline: 2px solid var(--color-pistachio);
		outline-offset: 2px;
	}
	@media (prefers-reduced-motion: reduce) {
		.segmented button {
			transition: none;
		}
	}
	@media (max-width: 639px) {
		.name {
			font-size: 12px;
			padding-right: 6px;
		}
		.latest {
			padding-left: 4px;
			font-size: 10px;
		}
		/* phones: a smaller mark, inside the narrow cells */
		.cell .drop {
			width: 7px;
			height: 7px;
		}
	}
</style>
