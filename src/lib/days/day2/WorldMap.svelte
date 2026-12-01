<script>
	// World map of the share of women married before 18, for one year: each country shows
	// its latest survey up to that year, if it's at most MAX_AGE years old. Hue = direction
	// compared with the survey about 10 years earlier, as in the slope chart (pistachio
	// falling, grapefruit rising, grey when there's no earlier survey), brightness = level. Small island states missing from the
	// 110m map are drawn as dots (see static/data/maps). `highlight` (a country name, shared
	// with the slope chart both ways) is outlined; hovering a country sets it.
	import { geoEqualEarth, geoPath } from 'd3-geo';
	import { feature } from 'topojson-client';
	import { interpolateLab } from 'd3-interpolate';
	import { surveyAt, MAX_AGE, fmt } from './data.js';

	/**
	 * @type {{
	 *   topo: any,
	 *   surveys: Map<string, {name: string, surveys: [number, number][]}>,
	 *   year: number,
	 *   width: number,
	 *   highlight?: string | null
	 * }}
	 */
	let { topo, surveys, year, width, highlight = $bindable(null) } = $props();
	const highlightId = $derived(
		highlight ? ([...surveys].find(([, c]) => c.name === highlight)?.[0] ?? null) : null
	);

	const countries = $derived(
		feature(topo, topo.objects.countries).features.filter((f) => f.id !== 'ATA')
	);
	const height = $derived(Math.round(width * 0.5));
	const projection = $derived(
		geoEqualEarth().fitSize([width, height], { type: 'FeatureCollection', features: countries })
	);
	const path = $derived(geoPath(projection));
	const dots = $derived(
		(topo.points ?? []).map((p) => {
			const [px, py] = projection([p.lon, p.lat]);
			return { ...p, px, py };
		})
	);

	// six bands of level, brighter for more child marriage, in the direction's hue
	const BANDS = [10, 20, 30, 40, 50];
	const ramp = (from, to) => [0, 1, 2, 3, 4, 5].map((i) => interpolateLab(from, to)(i / 5));
	const RAMPS = {
		down: ramp('#5f6247', '#CACF85'), // falling: pistachio
		up: ramp('#74474c', '#F87575'), // rising: grapefruit
		first: ramp('#55525a', '#bdb7c0') // only one survey so far: no direction
	};
	const directionOf = (s) => (!s.prev ? 'first' : s.value > s.prev.value ? 'up' : 'down');
	const colorOf = (s) => RAMPS[directionOf(s)][BANDS.filter((b) => s.value >= b).length];

	const at = (id) => surveyAt(surveys.get(id), year);

	// hover
	let hover = $state(/** @type {{id: string, name: string, x: number, y: number} | null} */ (null));
	/** @type {HTMLElement | undefined} */
	let box = $state();
	function leave() {
		hover = null;
		highlight = null;
	}

	function over(e, id, name) {
		if (!box) return;
		const r = box.getBoundingClientRect();
		hover = { id, name, x: e.clientX - r.left, y: e.clientY - r.top };
		highlight = surveys.get(id)?.name ?? null; // → its slope lights up on the slope chart
	}
	const hoverSurvey = $derived(hover ? at(hover.id) : null);
	// years covered by the data, for countries never surveyed
	const range = $derived.by(() => {
		const ys = [...surveys.values()].flatMap((c) => c.surveys.map(([y]) => y));
		return [Math.min(...ys), Math.max(...ys)];
	});
	// why a country has no colour: never surveyed, surveyed only later, or only long before
	const noDataNote = $derived.by(() => {
		if (!hover || hoverSurvey) return '';
		const ys = surveys.get(hover.id)?.surveys.map(([y]) => y) ?? [];
		if (!ys.length) return `No survey between ${range[0]} and ${range[1]}`;
		const before = ys.filter((y) => y <= year);
		if (!before.length) return `First survey in ${ys[0]}`;
		return `Latest survey in ${before.at(-1)}, more than ${MAX_AGE} years before ${year}`;
	});
	const hoverName = $derived(hover ? (surveys.get(hover.id)?.name ?? hover.name) : '');
</script>

<div class="relative" bind:this={box}>
	<svg
		{width}
		{height}
		class="block overflow-visible"
		role="img"
		aria-label={`World map of the share of women aged 20–24 married before 18, latest survey up to ${year}`}
	>
		{#each countries as f (f.id + (f.properties?.name ?? ''))}
			{@const s = at(f.id)}
			<path
				d={path(f)}
				fill={s ? colorOf(s) : 'var(--nodata)'}
				class="country"
				class:hot={hover?.id === f.id}
				role="presentation"
				onpointermove={(e) => over(e, f.id, f.properties?.name)}
				onpointerdown={(e) => over(e, f.id, f.properties?.name)}
				onpointerleave={leave}
			/>
		{/each}
		{#each dots as d (d.id)}
			{@const s = at(d.id)}
			<circle
				cx={d.px}
				cy={d.py}
				r="3.2"
				fill={s ? colorOf(s) : 'var(--nodata)'}
				class="dot"
				role="presentation"
				onpointermove={(e) => over(e, d.id, d.name)}
				onpointerdown={(e) => over(e, d.id, d.name)}
				onpointerleave={leave}
			/>
		{/each}
		<!-- the country hovered on the slope chart, outlined on top -->
		{#if highlightId}
			{@const f = countries.find((c) => c.id === highlightId)}
			{@const d = dots.find((p) => p.id === highlightId)}
			{#if f}<path d={path(f)} class="outline" />{/if}
			{#if d}<circle cx={d.px} cy={d.py} r="6" class="outline" />{/if}
		{/if}
	</svg>

	<!-- legend: one row per direction, sharing the level bands -->
	<div class="legend mt-2 grid w-fit grid-cols-[auto_auto] items-center gap-x-3 gap-y-1 text-sm">
		{#each [['down', 'Lower than ~10 years earlier'], ['up', 'Higher than ~10 years earlier'], ['first', 'First survey']] as [key, label] (key)}
			<span class="flex">
				{#each RAMPS[key] as c, i (i)}<span class="swatch" style:background={c}></span>{/each}
			</span>
			<span class="text-(--ink-soft)">{label}</span>
		{/each}
		<span class="flex">
			{#each RAMPS.down as _, i (i)}
				<span class="lbl">{i === 0 ? '0' : BANDS[i - 1]}{i === 5 ? '+' : ''}</span>
			{/each}
		</span>
		<span class="text-(--ink-soft)">% of women aged 20–24 married before 18</span>
		<span class="flex"><span class="swatch nodata"></span></span>
		<span class="text-(--ink-soft)">No survey from {year - MAX_AGE} to {year}</span>
	</div>

	{#if hover}
		{@const flip = hover.x > width * 0.6}
		<div
			class="tooltip"
			style:left={`${hover.x + (flip ? -12 : 12)}px`}
			style:top={`${hover.y + 12}px`}
			style:transform={flip ? 'translateX(-100%)' : 'none'}
		>
			<p class="font-bold">{hoverName}</p>
			{#if hoverSurvey}
				<p class="num">{fmt(hoverSurvey.value)}</p>
				<p class="sub">survey of {hoverSurvey.year}</p>
				{#if hoverSurvey.prev}
					<p class="sub">
						{hoverSurvey.value > hoverSurvey.prev.value ? '▲' : '▼'} from {fmt(
							hoverSurvey.prev.value
						)} in
						{hoverSurvey.prev.year}
					</p>
				{:else}
					<p class="sub">first survey</p>
				{/if}
			{:else}
				<p class="sub">{noDataNote}</p>
			{/if}
		</div>
	{/if}
</div>

<style>
	div {
		--nodata: rgb(243 239 230 / 0.07);
	}
	.country {
		stroke: var(--gap);
		stroke-width: 0.5;
		cursor: default;
	}
	.country.hot {
		stroke: var(--ink);
		stroke-width: 1.2;
	}
	.dot {
		stroke: var(--gap);
		stroke-width: 1;
	}
	.outline {
		fill: none;
		stroke: var(--ink);
		stroke-width: 2;
		stroke-linejoin: round;
		pointer-events: none;
	}
	.swatch {
		display: inline-block;
		width: 26px;
		height: 10px;
	}
	.swatch.nodata {
		width: 14px;
		background: rgb(243 239 230 / 0.07);
		outline: 1px solid rgb(243 239 230 / 0.25);
	}
	.lbl {
		display: inline-block;
		width: 26px;
		font-family: var(--font-secondary);
		font-size: 11px;
		color: var(--ink-soft);
	}
	.tooltip {
		position: absolute;
		z-index: 2;
		pointer-events: none;
		padding: 0.4rem 0.65rem;
		border: 1px solid rgb(243 239 230 / 0.15);
		border-radius: 6px;
		background: var(--panel);
		backdrop-filter: blur(4px);
		box-shadow: 0 4px 16px rgb(0 0 0 / 0.3);
		font-size: 13px;
		line-height: 1.5;
		color: var(--ink);
		white-space: nowrap;
	}
	.tooltip p {
		margin: 0;
	}
	.tooltip .num {
		font-family: var(--font-secondary);
	}
	.tooltip .sub {
		color: var(--ink-soft);
	}
</style>
