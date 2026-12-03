<script>
	// Dec 4 · Marine protected areas: a grid of small multiples, one per country with waters,
	// grouped by the size of those waters. Taller than the screen: the page scrolls.
	// Hover (or tap) a country for its numbers and its 2013–2025 line.
	import { onMount, untrack } from 'svelte';
	import { asset } from '$app/paths';
	import { page } from '$app/state';
	import { replaceState } from '$app/navigation';
	import Glyph from './Glyph.svelte';
	import Dropdown from './Dropdown.svelte';
	import { changeArrow } from './arrow.js';
	import { grouped, parse, formatArea, pct, TARGET, CONTINENTS } from './data.js';

	/** @type {ReturnType<typeof parse> | null} */
	let data = $state.raw(null);
	/** @type {Record<string, {d: string, dots: [number, number][]}>} */
	let shapes = $state.raw({});
	/** finer silhouettes for the zoomed card, fetched one country at a time
	 * @type {Record<string, {d: string, dots: [number, number][]}>} */
	let detail = $state.raw({});
	/** @param {string} code */
	async function loadDetail(code) {
		if (detail[code]) return;
		try {
			const res = await fetch(asset(`data/4/shapes-detail/${code}.json`));
			if (res.ok) detail = { ...detail, [code]: await res.json() };
		} catch {
			// the grid's silhouette stands in
		}
	}
	let failed = $state(false);

	onMount(async () => {
		try {
			const [prot, area, shp] = await Promise.all([
				fetch(asset('data/4/marine-protected-areas.csv')),
				fetch(asset('data/4/waters-area.csv')),
				fetch(asset('data/4/shapes.json'))
			]);
			if (!prot.ok || !area.ok) throw new Error(prot.statusText || area.statusText);
			data = parse(await prot.text(), await area.text());
			// silhouettes are an extra: the circles work without them
			if (shp.ok) shapes = await shp.json();
		} catch (e) {
			console.error(e);
			failed = true;
		}
	});

	const groups = $derived(data ? grouped(data.countries) : []);

	// ---- filters: sort, trend, continent, search. Groups keep their scale (their `max`)
	// whatever is shown, so circles never change size when filtering.
	let sort = $state(/** @type {'size' | 'most' | 'least'} */ ('size'));
	let trend = $state(/** @type {'all' | 'up' | 'down' | 'stable'} */ ('all'));
	let continent = $state('all');
	let query = $state('');
	const WORLD_SCALE = 1.4; // the world glyph, against a grid cell
	let reached = $state(false); // only countries at or past the 30% target
	// phones: the continent and order dropdowns fold away behind a button
	let more = $state(false);
	const moreSet = $derived((continent !== 'all' ? 1 : 0) + (sort !== 'size' ? 1 : 0));

	// ---- the filters live in the link (?q=…&trend=up&continent=Europe&sort=most&target=30),
	// so a view can be shared: read once on load, then kept up to date
	const params = page.url.searchParams;
	const pick = (
		/** @type {string} */ key,
		/** @type {string[]} */ allowed,
		/** @type {string} */ fallback
	) =>
		allowed.includes(params.get(key) ?? '') ? /** @type {string} */ (params.get(key)) : fallback;
	sort = /** @type {typeof sort} */ (pick('sort', ['most', 'least'], 'size'));
	trend = /** @type {typeof trend} */ (pick('trend', ['up', 'down', 'stable'], 'all'));
	continent = pick('continent', Object.keys(CONTINENTS), 'all');
	query = params.get('q') ?? '';
	reached = params.get('target') === '30';
	let ready = $state(false);
	onMount(() => (ready = true)); // the router can't update the link before it's mounted
	$effect(() => {
		if (!ready) return;
		// from the address bar, not page.url: updating the link mustn't re-run this
		const url = new URL(location.href);
		const set = (/** @type {string} */ key, /** @type {string | null} */ value) =>
			value ? url.searchParams.set(key, value) : url.searchParams.delete(key);
		set('q', query.trim() || null);
		set('trend', trend === 'all' ? null : trend);
		set('continent', continent === 'all' ? null : continent);
		set('sort', sort === 'size' ? null : sort);
		set('target', reached ? '30' : null);
		if (url.search === location.search) return;
		const state = untrack(() => page.state);
		// the same page, only its query changes: nothing for resolve() to do
		// eslint-disable-next-line svelte/no-navigation-without-resolve
		replaceState(url, state);
	});
	const SORTS = [
		{ key: 'size', label: 'Largest waters first' },
		{ key: 'most', label: 'Most protected first' },
		{ key: 'least', label: 'Least protected first' }
	];
	const TRENDS = [
		{ key: 'all', label: 'All' },
		{ key: 'up', label: 'Improving' },
		{ key: 'down', label: 'Worsening' },
		{ key: 'stable', label: 'No change' }
	];
	/** lower case, without accents: "cote" finds Côte d'Ivoire */
	const fold = (/** @type {string} */ t) =>
		t
			.normalize('NFD')
			.replace(/[\u0300-\u036f]/g, '')
			.toLowerCase();
	const shown = $derived.by(() => {
		const q = fold(query.trim());
		const keep = (/** @type {import('./data.js').Country} */ c) =>
			(trend === 'all' || c.trend === trend) &&
			(!reached || c.last[1] >= TARGET) &&
			(continent === 'all' || c.continent === continent) &&
			(!q || fold(c.name).includes(q));
		const order =
			sort === 'most'
				? (/** @type {any} */ a, /** @type {any} */ b) => b.last[1] - a.last[1] || b.area - a.area
				: sort === 'least'
					? (/** @type {any} */ a, /** @type {any} */ b) => a.last[1] - b.last[1] || b.area - a.area
					: (/** @type {any} */ a, /** @type {any} */ b) => b.area - a.area;
		return groups
			.map((g) => ({ ...g, items: g.items.filter(keep).sort(order) }))
			.filter((g) => g.items.length);
	});
	const shownCount = $derived(shown.reduce((n, g) => n + g.items.length, 0));
	const filtered = $derived(
		trend !== 'all' || continent !== 'all' || query.trim() !== '' || reached
	);
	function reset() {
		reached = false;
		trend = 'all';
		continent = 'all';
		query = '';
	}

	// wide screens: the legend sits on the right and stays in view while the grid scrolls
	let outerW = $state(0);
	const side = $derived(outerW >= 1000);

	// the group in view, for the circle-size legend: the last one whose top has passed
	// 40% of the screen's height
	/** @type {HTMLElement[]} */
	const sections = $state([]);
	let active = $state(0);
	// filtering moves the groups: look again once they're drawn
	$effect(() => {
		void shown;
		requestAnimationFrame(track);
	});
	function track() {
		let i = 0;
		sections.forEach((el, j) => {
			if (el && j < shown.length && el.getBoundingClientRect().top < innerHeight * 0.4) i = j;
		});
		active = i;
	}

	// as many columns as fit, cells at least 104px (three across on a phone)
	let width = $state(0);
	const cols = $derived(Math.max(3, Math.floor(width / (width < 640 ? 104 : 128))));
	const cell = $derived(width ? Math.floor(width / cols) : 0);
	const rMax = $derived(cell / 2 - 8); // room for the arrow outside the rim
	const R_MIN = 5;
	/** circle radius: area ∝ waters, full size at the group's `max` */
	const radius = (/** @type {number} */ area, /** @type {number} */ max) =>
		Math.max(R_MIN, rMax * Math.sqrt(area / max));

	/** legend icon: a share in 2025 and the arrow from 2013, up (green) or down (grapefruit),
	 * with the glyphs' own arrowhead */
	function changeIcon(/** @type {boolean} */ up) {
		const P = (/** @type {number} */ a, /** @type {number} */ rad) =>
			`${(13 + rad * Math.sin(a)).toFixed(2)},${(13 - rad * Math.cos(a)).toFixed(2)}`;
		const [from, to] = up ? [0.5, 2] : [2, 0.5]; // angles, clockwise from 12 o'clock
		const arrow = changeArrow({ cx: 13, cy: 13, R: 11, a0: from, a1: to, head: 5 });
		return {
			color: up ? 'var(--color-pistachio)' : 'var(--color-grapefruit)',
			slice: `M13,13L${P(0, 8)}A8,8 0 0 1 ${P(to, 8)}Z`,
			arc: arrow.line,
			head: arrow.head
		};
	}

	/** the trend chips' icon: the glyphs' change arrow on its own, green up, grapefruit down */
	function chipArrow(/** @type {boolean} */ up) {
		const [a0, a1] = up ? [-1.2, 1.7] : [1.7, -1.2]; // clockwise from 12 o'clock
		const arrow = changeArrow({ cx: 8, cy: 8.5, R: 5.5, a0, a1, head: 4.5 });
		return { ...arrow, color: up ? 'var(--color-pistachio)' : 'var(--color-grapefruit)' };
	}

	// ---- tooltip
	/** @type {HTMLElement | undefined} */
	let wrap = $state();
	let hover = $state.raw(
		/** @type {{country: import('./data.js').Country, cx: number, cy: number, wTop: number} | null} */ (
			null
		)
	);
	let tipW = $state(0);
	let tipH = $state(0);

	function over(/** @type {PointerEvent} */ e, /** @type {import('./data.js').Country} */ country) {
		if (hover?.country === country || !wrap) return;
		const w = wrap.getBoundingClientRect();
		const r = /** @type {HTMLElement} */ (e.currentTarget).getBoundingClientRect();
		// the centre of the cell's circle (the svg is the cell's first child, below pt-2)
		const svg =
			/** @type {Element} */ (e.currentTarget).firstElementChild?.getBoundingClientRect() ?? r;
		loadDetail(country.code);
		hover = {
			country,
			cx: svg.left + svg.width / 2 - w.left,
			cy: svg.top + svg.height / 2 - w.top,
			wTop: w.top // where the grid sits on screen
		};
	}
	function leave(/** @type {PointerEvent} */ e) {
		if (e.pointerType !== 'touch') hover = null;
	}
	function outside(/** @type {PointerEvent} */ e) {
		if (!(/** @type {Element} */ (e.target).closest?.('[data-cell]'))) hover = null;
	}
	// the zoom card: its big circle sits right over the country's, kept on screen
	const ZOOM = 196;
	const PAD = 12;
	let innerHeight = $state(800);
	const tip = $derived.by(() => {
		if (!hover || !tipW) return null;
		const x = Math.max(0, Math.min(width - tipW, hover.cx - tipW / 2));
		const top = 8 - hover.wTop; // the screen's top and bottom, in grid coordinates
		const bottom = innerHeight - 8 - hover.wTop - tipH;
		const y = Math.max(top, Math.min(bottom, hover.cy - PAD - ZOOM / 2));
		return { x, y };
	});

	// ---- sparkline in the tooltip
	const SW = 196;
	const SH = 72; // tall enough for the target label above or below its line
	const LABEL_W = 62; // "30% target" at 10px

	/**
	 * Where the "30% target" label fits clear of the line: right or left end, above or below
	 * the target line, whichever the line crosses least (it never leaves the chart).
	 * @param {number[][]} pts the line, in chart coordinates
	 * @param {number} t the target line's y
	 */
	function targetLabel(pts, t) {
		// the line's y at x, by interpolation, and how much of a box it runs through
		const lineY = (/** @type {number} */ px) => {
			const i = pts.findIndex((p) => p[0] >= px);
			if (i <= 0) return pts[i < 0 ? pts.length - 1 : 0][1];
			const [a, b] = [pts[i - 1], pts[i]];
			return a[1] + ((px - a[0]) / (b[0] - a[0])) * (b[1] - a[1]);
		};
		const hits = (/** @type {number} */ x0, /** @type {number} */ y0, /** @type {number} */ y1) => {
			let n = 0;
			for (let px = x0; px <= x0 + LABEL_W; px += 2) {
				const ly = lineY(px);
				if (ly > y0 - 1.5 && ly < y1 + 1.5) n++;
			}
			return n;
		};
		const options = [];
		for (const end of ['right', 'left']) {
			const x0 = end === 'right' ? SW - 4 - LABEL_W : 4;
			// the text box, descenders included, is 13px tall: baseline 10px below its top
			if (t - 16 >= 0) options.push({ end, y: t - 6, n: hits(x0, t - 16, t - 3) });
			if (t + 16 <= SH - 15) options.push({ end, y: t + 13, n: hits(x0, t + 3, t + 16) });
		}
		const best = options.reduce((a, b) => (b.n < a.n ? b : a), options[0]);
		return best ?? { end: 'right', y: t - 6 };
	}
	const spark = $derived.by(() => {
		const s = hover?.country.series;
		if (!s) return null;
		const y0 = 2013;
		const y1 = 2025;
		// headroom above the line, so a label fits over a line that runs along the target
		let top = Math.max(5, ...s.map((d) => d[1])) * 1.25;
		// when the target shows, room above its line for the label too
		if (TARGET <= top) top = Math.max(top, TARGET * 1.4);
		const x = (/** @type {number} */ y) => 4 + ((y - y0) / (y1 - y0)) * (SW - 8);
		const y = (/** @type {number} */ v) => SH - 14 - (v / top) * (SH - 22);
		const pts = s.map(([yr, v]) => [x(yr), y(v)]);
		const target = TARGET <= top ? y(TARGET) : null;
		return {
			d: pts.map(([px, py], i) => `${i ? 'L' : 'M'}${px.toFixed(1)},${py.toFixed(1)}`).join(''),
			label: target === null ? null : targetLabel(pts, target),
			first: [x(s[0][0]), y(s[0][1])],
			last: [x(s.at(-1)[0]), y(s.at(-1)[1])],
			target,
			base: SH - 14
		};
	});
</script>

<svelte:window onpointerdown={outside} onscroll={track} bind:innerHeight />

{#snippet legendIcon(/** @type {string} */ kind)}
	<svg
		width="50"
		height="50"
		viewBox="0 0 26 26"
		aria-hidden="true"
		class="shrink-0 overflow-visible"
	>
		{#if kind === 'water'}
			<circle cx="13" cy="13" r="8" fill="var(--water)" />
		{:else if kind === 'past'}
			<circle cx="13" cy="13" r="8" fill="var(--water)" />
			<line
				x1="13"
				y1="13"
				x2="20.5"
				y2="9.5"
				stroke="var(--ink)"
				stroke-width="1"
				stroke-dasharray="2 1.5"
			/>
		{:else if kind === 'up' || kind === 'down'}
			{@const icon = changeIcon(kind === 'up')}
			<circle cx="13" cy="13" r="8" fill="var(--water)" />
			<path d={icon.slice} fill={icon.color} />
			<path d={icon.arc} fill="none" stroke={icon.color} stroke-width="1.5" />
			<path
				d={icon.head}
				fill={icon.color}
				stroke={icon.color}
				stroke-width="0.8"
				stroke-linejoin="round"
			/>
		{:else if kind === 'target'}
			<circle cx="13" cy="13" r="8" fill="var(--water)" />
			<line x1="16.8" y1="14.2" x2="22.7" y2="16.2" stroke="var(--ink)" stroke-width="1.5" />
		{/if}
	</svg>
{/snippet}

{#snippet sizeKey(/** @type {(typeof groups)[number]} */ g)}
	{@const keys = g.keys.filter((k) => k <= g.max * 1.0001)}
	{@const bottom = 2 * rMax + 1}
	<svg width={2 * rMax + 110} height={bottom + 2} aria-hidden="true" class="block overflow-visible">
		{#each keys as k (k)}
			{@const r = radius(k, g.max)}
			<circle cx={rMax} cy={bottom - r} {r} class="key-circle" />
			<line x1={rMax} x2={2 * rMax + 8} y1={bottom - 2 * r} y2={bottom - 2 * r} class="key-line" />
			<text x={2 * rMax + 12} y={bottom - 2 * r + 4} class="key-label">{formatArea(k)}</text>
		{/each}
	</svg>
	<p class="m-0 mt-2 text-xs text-(--ink-soft)">Wavy rings inside: every {formatArea(g.ring)}</p>
{/snippet}

{#snippet legendItems()}
	<li class="flex items-center gap-2">{@render legendIcon('water')} A country’s waters</li>
	<li class="flex items-center gap-2">
		{@render legendIcon('up')} Share protected in 2025: more than in 2013 (arrow: the change)
	</li>
	<li class="flex items-center gap-2">
		{@render legendIcon('down')} Share protected in 2025: less than in 2013, or about the same
	</li>
	<li class="flex items-center gap-2">{@render legendIcon('past')} Share in earlier years</li>
	<li class="flex items-center gap-2">{@render legendIcon('target')} 30% target for 2030</li>
{/snippet}

<div bind:clientWidth={outerW} class="flex w-full flex-col gap-6 pb-6" style="--water: #3a6d99">
	{#if failed}
		<p class="text-(--ink-soft)">The data couldn’t be loaded. Try refreshing the page.</p>
	{:else}
		{#if data && cell}
			<!-- the world, for reference: not to the scale of the groups below -->
			{@const w = data.world}
			<div class="flex flex-wrap items-center gap-x-10 gap-y-1">
				<div
					data-cell
					class="cell"
					role="img"
					aria-label="World: {pct(w.last[1])} of national waters protected in {w
						.last[0]}, up from {pct(w.first[1])} in {w.first[0]}"
					onpointerenter={(e) => over(e, w)}
					onpointerdown={(e) => over(e, w)}
					onpointerleave={leave}
				>
					<!-- larger than a grid cell, and the map wider in its disc: a wide, flat
					     shape fits a circle at about 1.75 × its radius -->
					<Glyph
						country={w}
						shape={shapes.WLD}
						size={Math.round(cell * WORLD_SCALE)}
						r={rMax * WORLD_SCALE}
						land={1.75}
						annotate
					/>
				</div>
				<div class="flex max-w-[60ch] flex-col gap-1 text-sm leading-normal">
					<div class="text-md font-semibold">World</div>
					<div class="text-md">
						<span class="pill" class:worse={w.trend !== 'up'}>{pct(w.last[1])}</span>
						of all countries’ waters were protected in {w.last[0]}, up from {pct(w.first[1])} in
						{w.first[0]}. The target is
						<span class="pill pill-white" class:worse={w.trend !== 'up'}>{TARGET}% by 2030</span>
						(the “30x30” goal): {Math.round(TARGET - w.last[1])} points to go.
					</div>
					<div class="font-secondary text-(--ink-soft)">This circle isn’t to scale.</div>
				</div>
			</div>
		{/if}
		{#if data}
			<form
				class="filters flex flex-wrap items-end gap-x-4 gap-y-4 text-sm"
				onsubmit={(e) => e.preventDefault()}
				aria-label="Filter and sort the countries"
			>
				<label class="flex w-full items-center gap-2 sm:w-auto sm:max-w-80 sm:min-w-48 sm:flex-1">
					<span class="sr-only">Search a country</span>
					<input
						type="search"
						bind:value={query}
						placeholder="Search a country or territory"
						class="field w-full"
						autocomplete="off"
					/>
				</label>
				<!-- two separate questions, each with its caption: how the share changed, and whether
				     it's reached the target. The fields beside them line up with the chips' bottom -->
				<div role="group" aria-labelledby="day4-trend-cap">
					<span id="day4-trend-cap" class="caption">Change since first year</span>
					<div class="flex flex-wrap gap-1">
						{#each TRENDS as t (t.key)}
							<button
								type="button"
								class="chip"
								class:on={trend === t.key}
								aria-pressed={trend === t.key}
								onclick={() => (trend = /** @type {typeof trend} */ (t.key))}
							>
								{#if t.key === 'up' || t.key === 'down'}
									{@const a = chipArrow(t.key === 'up')}
									<svg
										width="16"
										height="16"
										viewBox="0 0 16 16"
										aria-hidden="true"
										class="shrink-0"
									>
										<path d={a.line} fill="none" stroke={a.color} stroke-width="1.5" />
										<path
											d={a.head}
											fill={a.color}
											stroke={a.color}
											stroke-width="0.8"
											stroke-linejoin="round"
										/>
									</svg>
								{/if}
								{t.label}
							</button>
						{/each}
					</div>
				</div>
				<div role="group" aria-labelledby="day4-target-cap">
					<span id="day4-target-cap" class="caption">30x30 target</span>
					<button
						type="button"
						class="chip"
						class:on={reached}
						aria-pressed={reached}
						onclick={() => (reached = !reached)}>Reached 30%</button
					>
				</div>
				<!-- phones: a button opens the dropdowns; wider screens show them in the row -->
				<button
					type="button"
					class="more-toggle"
					aria-expanded={more}
					aria-controls="day4-more"
					onclick={() => (more = !more)}
				>
					Continent & order
					{#if moreSet}<span class="badge">{moreSet}</span>{/if}
					<span class="flex-1"></span>
					<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" class="chevron">
						<path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.5" />
					</svg>
				</button>
				<div id="day4-more" class="more" class:open={more}>
					<Dropdown
						label="Continent"
						bind:value={continent}
						options={[
							{ value: 'all', label: 'All continents' },
							...Object.keys(CONTINENTS).map((name) => ({ value: name, label: name }))
						]}
					/>
					<Dropdown
						label="Order"
						bind:value={sort}
						options={SORTS.map((o) => ({ value: o.key, label: o.label }))}
					/>
				</div>
				<p class="m-0 w-full text-xs text-(--ink-soft)" aria-live="polite">
					{#if filtered}
						Showing {shownCount} of {data.countries.length} ·
						<button type="button" class="underline" onclick={reset}>Clear filters</button>
					{:else}
						{data.countries.length} countries and territories, in groups by the size of their waters
					{/if}
				</p>
			</form>
		{/if}
		{#if !side}
			<ul class="m-0 flex list-none flex-wrap gap-x-5 gap-y-2 p-0 text-sm text-(--ink-soft)">
				{@render legendItems()}
			</ul>
		{/if}

		<!-- wide screens: the grid, and the legend beside it from the first group down -->
		<div class:side class:flex={!side} class:flex-col={!side}>
			{#if side}
				<aside class="sticky top-6 self-start text-sm text-(--ink-soft)">
					<ul class="m-0 flex list-none flex-col gap-2 p-0">{@render legendItems()}</ul>
					{#if shown[active] && rMax > 0}
						<h3 class="mt-6 mb-1 text-sm font-semibold text-(--ink)">Circle area: waters</h3>
						<p class="m-0 mb-3 text-xs">{shown[active].label.replace(' of waters', '')}</p>
						{@render sizeKey(shown[active])}
					{/if}
				</aside>
			{/if}

			<div bind:this={wrap} bind:clientWidth={width} class="relative flex flex-col gap-8">
				{#if data && cell && !shown.length}
					<p class="m-0 text-(--ink-soft)">
						No country matches.
						<button type="button" class="underline" onclick={reset}>Clear filters</button>
					</p>
				{/if}
				{#if data && cell}
					{#each shown as g, i (g.key)}
						<section bind:this={sections[i]}>
							<h2
								class="m-0 flex flex-wrap items-baseline gap-x-3 border-b border-current/15 pb-1.5 text-md font-semibold"
							>
								{g.label}
								<span class="text-sm font-normal text-(--ink-soft)">
									{g.items.length}
									{g.items.length === 1 ? 'country or territory' : 'countries and territories'} · largest
									circle: {formatArea(g.max)}{g.key === 's'
										? ' · the smallest drawn at a minimum size'
										: ''}
								</span>
							</h2>
							{#if !side}
								<div class="mt-3 text-xs">{@render sizeKey(g)}</div>
							{/if}
							<ul
								class="m-0 grid list-none p-0"
								style:grid-template-columns="repeat({cols}, {cell}px)"
							>
								{#each g.items as c (c.code)}
									<li
										data-cell
										class="cell flex flex-col items-center pt-2 pb-3"
										onpointerenter={(e) => over(e, c)}
										onpointerdown={(e) => over(e, c)}
										onpointerleave={leave}
									>
										<Glyph
											country={c}
											shape={shapes[c.code]}
											size={cell}
											r={radius(c.area, g.max)}
											annotate={c === g.items[0]}
											step={g.ring}
										/>
										<p class="m-0 w-full truncate px-1 text-center text-xs leading-tight">
											{c.name}
										</p>
										<p class="m-0 text-center font-secondary text-xs text-(--ink-soft)">
											{#if c.trend !== 'stable'}
												<span class={c.trend === 'up' ? 'text-pistachio' : 'text-grapefruit'}
													>{c.trend === 'up' ? '▲' : '▼'}</span
												>
											{/if}
											{pct(c.last[1])}
										</p>
									</li>
								{/each}
							</ul>
						</section>
					{/each}
				{/if}

				<div
					role="tooltip"
					class="tooltip pointer-events-none absolute top-0 left-0 z-20 w-[220px] rounded-md p-3 text-sm"
					style:transform="translate({tip?.x ?? 0}px, {tip?.y ?? 0}px)"
					style:visibility={tip ? 'visible' : 'hidden'}
					bind:offsetWidth={tipW}
					bind:offsetHeight={tipH}
				>
					{#if hover}
						{@const c = hover.country}
						<Glyph
							country={c}
							shape={detail[c.code] ?? shapes[c.code]}
							size={ZOOM}
							r={ZOOM / 2 - 22}
							annotate
							step={groups.find((g) => g.items.includes(c))?.ring}
						/>
						<h3 class="m-0 text-md font-bold">{c.name}</h3>
						<p class="m-0 text-(--ink-soft)">
							{c.code === 'WLD' ? 'All countries’ waters' : `${formatArea(c.area)} of waters`}
						</p>
						<p class="my-2">
							<span class="pill" class:worse={c.trend !== 'up'}>{pct(c.last[1])}</span> protected in {c
								.last[0]}
						</p>
						<p class="m-0 text-(--ink-soft)">
							{#if c.trend === 'stable'}
								About the same as in {c.first[0]} ({pct(c.first[1])})
							{:else}
								<span class={c.trend === 'up' ? 'text-pistachio' : 'text-grapefruit'}
									>{c.trend === 'up' ? '▲ up' : '▼ down'}</span
								>
								from {pct(c.first[1])} in {c.first[0]}
							{/if}
						</p>
						{#if spark}
							<svg width={SW} height={SH} class="mt-2 block" aria-hidden="true">
								<line x1="4" x2={SW - 4} y1={spark.base} y2={spark.base} class="axis" />
								{#if spark.target !== null}
									<line x1="4" x2={SW - 4} y1={spark.target} y2={spark.target} class="target" />
									<text
										x={spark.label?.end === 'left' ? 4 : SW - 4}
										y={spark.label?.y}
										text-anchor={spark.label?.end === 'left' ? 'start' : 'end'}
										class="label">30% target</text
									>
								{/if}
								<path d={spark.d} class="spark" class:worse={c.trend !== 'up'} />
								<circle
									cx={spark.last[0]}
									cy={spark.last[1]}
									r="2.5"
									class="dot"
									class:worse={c.trend !== 'up'}
								/>
								<text x="4" y={SH - 2} class="label">{c.series[0][0]}</text>
								<text x={SW - 4} y={SH - 2} text-anchor="end" class="label">{c.last[0]}</text>
							</svg>
						{/if}
					{/if}
				</div>
			</div>
		</div>
	{/if}
</div>

<style>
	.field {
		background: var(--panel);
		border: 1px solid rgb(243 239 230 / 0.2);
		border-radius: 6px;
		padding: 6px 10px;
		color: var(--ink);
	}
	.field:focus-visible,
	.chip:focus-visible {
		outline: 2px solid var(--color-pistachio);
		outline-offset: 1px;
	}
	.chip {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		border: 1px solid rgb(243 239 230 / 0.2);
		border-radius: 999px;
		padding: 3px 12px;
		color: var(--ink-soft);
		transition:
			background 0.15s,
			color 0.15s;
	}
	/* phones: the button that opens the continent and order dropdowns */
	.more-toggle {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		width: 100%; /* its own row, like the dropdowns it opens */
		border: 1px solid rgb(243 239 230 / 0.2);
		border-radius: 6px;
		padding: 6px 10px;
		color: var(--ink);
	}
	.more-toggle:focus-visible {
		outline: 2px solid var(--color-pistachio);
		outline-offset: 1px;
	}
	.more-toggle .chevron {
		transition: transform 0.15s;
	}
	.more-toggle[aria-expanded='true'] .chevron {
		transform: rotate(180deg);
	}
	.badge {
		display: inline-grid;
		place-items: center;
		min-width: 18px;
		height: 18px;
		border-radius: 999px;
		background: var(--color-pistachio);
		color: var(--color-base);
		font-size: 11px;
		font-weight: 600;
	}
	.more {
		display: none;
	}
	.more.open {
		display: grid;
		grid-template-columns: 1fr;
		gap: 8px;
		width: 100%;
	}
	/* wider screens: always shown, in the filter row */
	@media (min-width: 640px) {
		.more-toggle {
			display: none;
		}
		.more,
		.more.open {
			display: contents;
		}
	}
	/* the small heading over each chip group */
	.caption {
		display: block;
		margin-top: -4px;
		margin-bottom: 4px;
		font-size: 10px;
		letter-spacing: 4%;
		text-transform: uppercase;
		color: var(--ink-soft);
	}
	.chip:hover {
		color: var(--ink);
	}
	/* selected: a light wash, not a solid fill, so the green and red icons stay visible */
	.chip.on {
		background: rgb(243 239 230 / 0.16);
		border-color: var(--ink);
		color: var(--ink);
	}
	.side {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 230px;
		column-gap: 2.5rem;
		align-items: start;
	}
	.side > aside {
		grid-column: 2;
		grid-row: 1;
	}
	.key-circle {
		fill: none;
		stroke: var(--ink-soft);
	}
	.key-line {
		stroke: var(--ink-soft);
		stroke-dasharray: 2 2;
	}
	.key-label {
		fill: var(--ink-soft);
		font-size: 11px;
	}
	.cell {
		cursor: default;
	}
	.tooltip {
		background: var(--panel);
		backdrop-filter: blur(6px);
		box-shadow: 0 4px 18px rgb(0 0 0 / 0.35);
	}
	.axis {
		stroke: var(--ink);
		stroke-opacity: 0.25;
	}
	.target {
		stroke: var(--ink);
		stroke-opacity: 0.5;
		stroke-dasharray: 3 2;
	}
	.spark {
		fill: none;
		stroke: var(--color-pistachio);
		stroke-width: 2;
		stroke-linejoin: round;
	}
	.dot {
		fill: var(--color-pistachio);
	}
	.spark.worse {
		stroke: var(--color-grapefruit);
	}
	.dot.worse {
		fill: var(--color-grapefruit);
	}
	.label {
		fill: var(--ink-soft);
		font-size: 10px;
		font-family: var(--font-secondary);
	}
</style>
