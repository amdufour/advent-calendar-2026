<script>
	// Dec 9 · EU wind and solar beat fossil fuels: one 100% bar per year, 2000 at the top to
	// 2025 at the bottom. Renewables grow from the left in greens, fossil fuels from the right
	// in greys, nuclear in between (a hatch: it's neither). Each row ends with renewables'
	// share on the left and fossil fuels' on the right, so the crossings (2020, 2023 for good)
	// read in the numbers too. Hover a row for every source; hover a legend entry to follow one source.
	import { onMount } from 'svelte';
	import { asset } from '$app/paths';
	import { FILE, SOURCES, parse, pct, twh } from './data.js';

	/** @typedef {import('./data.js').Year} Year */

	/** @type {Year[]} */
	let years = $state.raw([]);
	let failed = $state(false);
	onMount(async () => {
		try {
			const res = await fetch(asset(encodeURI(FILE)));
			if (!res.ok) throw new Error(res.statusText);
			years = parse(await res.text());
		} catch (e) {
			console.error(e);
			failed = true;
		}
	});

	// the year the pair first overtakes fossil fuels, and coal's lowest year
	// renewables first ahead of fossil fuels, then ahead for good (fossil fuels came back in
	// 2022)
	const renFirst = $derived(years.find((y) => y.renewable > y.fossil)?.year ?? null);
	const renForGood = $derived(
		years.find((y, i) => years.slice(i).every((z) => z.renewable > z.fossil))?.year ?? null
	);
	const coalLow = $derived(
		years.length ? years.reduce((a, b) => (share(b, 'Coal') < share(a, 'Coal') ? b : a)).year : null
	);
	const share = (/** @type {Year} */ y, /** @type {string} */ key) =>
		y.parts.find((p) => p.key === key)?.share ?? 0;
	/** short notes under some rows, on the side they're about: renewables' under the left of
	 * the bar, fossil fuels' under the right */
	const notes = $derived.by(() => {
		/** @type {Record<number, {text: string, side: 'left' | 'right'}>} */
		const n = {};
		if (years.length)
			n[years[0].year] = {
				text: `Fossil fuels make ${pct(years[0].fossil)} of EU power`,
				side: 'right'
			};
		if (renFirst)
			n[renFirst] = { text: 'Renewables overtake fossil fuels for the first time', side: 'left' };
		if (renForGood && renForGood !== renFirst)
			n[renForGood] = { text: '…and stay ahead from then on', side: 'left' };
		const low = years.find((y) => y.year === coalLow);
		if (low && !n[low.year])
			n[low.year] = { text: `Coal at a record low (${pct(share(low, 'Coal'))})`, side: 'right' };
		return n;
	});

	let width = $state(0);
	const narrow = $derived(width < 640);
	const YEAR_W = $derived(narrow ? 34 : 38);
	const SIDE_W = 46; // fits "48.0%" in bold, 12px, and the gap to the bar
	const barW = $derived(Math.max(0, width - YEAR_W - 2 * SIDE_W));
	const rowH = $derived(narrow ? 16 : 20);
	const GAP = 1; // half the 2px gap between segments
	const sx = (/** @type {number} */ v) => (v / 100) * barW;

	// one source followed (legend hover or tap), the others dimmed
	/** @type {string | null} */
	let focus = $state(null);
	// a row hovered or tapped, and where its tooltip goes
	/** @type {{y: Year, top: number, bottom: number, x: number} | null} */
	let hover = $state.raw(null);
	/** @type {HTMLElement | undefined} */
	let box = $state();
	function over(/** @type {PointerEvent} */ e, /** @type {Year} */ y) {
		if (!box) return;
		const b = box.getBoundingClientRect();
		const c = /** @type {Element} */ (e.currentTarget).getBoundingClientRect();
		hover = { y, top: c.top - b.top, bottom: c.bottom - b.top, x: e.clientX - b.left };
	}
	function leave(/** @type {PointerEvent} */ e) {
		if (e.pointerType !== 'touch') hover = null;
	}
	function outside(/** @type {PointerEvent} */ e) {
		const t = e.target instanceof Element ? e.target : null;
		if (hover && !t?.closest('[data-row]')) hover = null;
		if (focus && !t?.closest('[data-source]')) focus = null;
	}
	let tipW = $state(0);
	let tipH = $state(0);
	const tip = $derived.by(() => {
		if (!hover) return null;
		const x = Math.max(0, Math.min(width - tipW, hover.x - tipW / 2));
		const above = hover.top - tipH - 10;
		return { x, y: above > 0 ? above : hover.bottom + 10 };
	});
	/** the two sides, to one decimal: in 2024 they're 28.8% and 28.6% */
	const pct1 = (/** @type {number} */ v) => `${v.toFixed(1)}%`;
	const GROUPS = [
		{ key: 'renewable', label: 'Renewables' },
		{ key: 'nuclear', label: 'Neither' },
		{ key: 'fossil', label: 'Fossil fuels' }
	];
</script>

<svelte:window onpointerdown={outside} />

<!-- nuclear's hatch -->
<svg width="0" height="0" class="absolute" aria-hidden="true">
	<defs>
		<pattern
			id="day9-hatch"
			width="5"
			height="5"
			patternUnits="userSpaceOnUse"
			patternTransform="rotate(45)"
		>
			<rect width="5" height="5" fill="rgb(243 239 230 / 0.08)" />
			<line x1="0" y1="0" x2="0" y2="5" stroke="rgb(243 239 230 / 0.55)" stroke-width="1.4" />
		</pattern>
	</defs>
</svg>

{#snippet swatch(/** @type {(typeof SOURCES)[number]} */ s, size = 12)}
	<svg width={size} height={size} aria-hidden="true" class="shrink-0">
		<rect
			width={size}
			height={size}
			rx="2"
			fill={s.color ?? 'url(#day9-hatch)'}
			stroke={s.color ? null : 'rgb(243 239 230 / 0.35)'}
		/>
	</svg>
{/snippet}

<div bind:clientWidth={width} class="flex w-full flex-col gap-5 pb-8">
	{#if failed}
		<p class="text-(--ink-soft)">The data couldn’t be loaded. Try refreshing the page.</p>
	{:else if years.length && width}
		<!-- legend: hover (or tap) a source to follow it down the years -->
		<div class="legend">
			{#each GROUPS as g (g.key)}
				<div class="group">
					<span class="caption">{g.label}</span>
					<div class="flex flex-wrap gap-x-3 gap-y-1">
						{#each SOURCES.filter((s) => s.group === g.key) as s (s.key)}
							<button
								type="button"
								data-source
								class="item"
								class:on={focus === s.key}
								aria-pressed={focus === s.key}
								onpointerenter={(e) => e.pointerType === 'mouse' && (focus = s.key)}
								onpointerleave={(e) => e.pointerType === 'mouse' && (focus = null)}
								onclick={() => (focus = focus === s.key ? null : s.key)}
							>
								{@render swatch(s)}
								{s.key}
							</button>
						{/each}
					</div>
				</div>
			{/each}
		</div>

		<div
			bind:this={box}
			class="relative"
			aria-hidden="true"
			style:--cols="{YEAR_W}px {SIDE_W}px {barW}px {SIDE_W}px"
		>
			<div class="row head">
				<div></div>
				<!-- one label per side, across its number and its end of the bars -->
				<div class="text-ink flex justify-between text-md" style:grid-column="2 / -1">
					<!-- the arrows point the way each side grows: renewables from the left, fossil
					     fuels from the right -->
					<span>Renewables →</span>
					<span>← Fossil fuels</span>
				</div>
			</div>

			{#each years as y, i (y.year)}
				<div
					data-row
					role="presentation"
					class="row"
					class:on={hover?.y === y}
					style:--i={i}
					onpointerenter={(e) => over(e, y)}
					onpointerdown={(e) => over(e, y)}
					onpointermove={(e) => hover?.y === y && over(e, y)}
					onpointerleave={leave}
				>
					<div class="year">{y.year}</div>
					<div class="side left" class:lead={y.renewable > y.fossil}>{pct1(y.renewable)}</div>
					<svg width={barW} height={rowH} class="bar block">
						{#each y.parts as p, k (p.key)}
							{@const w = sx(p.x1) - sx(p.x0) - 2 * GAP}
							{#if w > 0}
								<rect
									x={sx(p.x0) + GAP}
									y="0"
									width={w}
									height={rowH}
									rx="2"
									fill={SOURCES[k].color ?? 'url(#day9-hatch)'}
									class:dim={focus && focus !== p.key}
								/>
							{/if}
						{/each}
						<!-- the middle, for reading which side passes half -->
						<line x1={sx(50)} x2={sx(50)} y1="-2" y2={rowH + 2} class="mid" />
					</svg>
					<div class="side" class:lead={y.fossil > y.renewable}>{pct1(y.fossil)}</div>
				</div>
				{#if notes[y.year]}
					{@const note = notes[y.year]}
					<div
						class="note"
						class:right={note.side === 'right'}
						style:--i={i}
						style:padding-left="{YEAR_W + SIDE_W}px"
						style:padding-right="{SIDE_W}px"
					>
						{note.text}
					</div>
				{/if}
			{/each}

			{#if hover && tip}
				{@const y = hover.y}
				<div
					class="tooltip"
					bind:clientWidth={tipW}
					bind:clientHeight={tipH}
					style:transform="translate({tip.x}px, {tip.y}px)"
				>
					<div class="flex items-baseline justify-between gap-4">
						<span class="font-semibold text-(--ink)">{y.year}</span>
						<span class="text-xs text-(--ink-soft)">{twh(y.total)} in all</span>
					</div>
					<div class="mt-1.5 mb-1 flex gap-3 text-xs">
						<span>Renewables <b class="text-(--ink)">{pct1(y.renewable)}</b></span>
						<span>Fossil <b class="text-(--ink)">{pct1(y.fossil)}</b></span>
						<span>Wind + solar <b class="text-(--ink)">{pct1(y.windSolar)}</b></span>
					</div>
					<table class="w-full text-xs">
						<tbody>
							{#each y.parts as p, k (p.key)}
								<tr class:on={focus === p.key} class:gap={k === 5 || k === 6}>
									<td class="pr-2">{@render swatch(SOURCES[k], 10)}</td>
									<td class="w-full pr-3">{p.key}</td>
									<td class="pr-3 text-right text-(--ink)">{pct(p.share)}</td>
									<td class="text-right whitespace-nowrap">{twh(p.twh)}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			{/if}
		</div>

		<table class="sr-only">
			<caption>EU electricity generation by source, share of the total, 2000–2025 (Ember)</caption>
			<thead>
				<tr>
					<th scope="col">Year</th>
					{#each SOURCES as s (s.key)}<th scope="col">{s.key}</th>{/each}
					<th scope="col">Renewables</th>
					<th scope="col">Wind + solar</th>
					<th scope="col">Fossil fuels</th>
				</tr>
			</thead>
			<tbody>
				{#each years as y (y.year)}
					<tr>
						<th scope="row">{y.year}</th>
						{#each y.parts as p (p.key)}<td>{pct(p.share)}</td>{/each}
						<td>{pct(y.renewable)}</td>
						<td>{pct(y.windSolar)}</td>
						<td>{pct(y.fossil)}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	{/if}
</div>

<style>
	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: 12px 32px;
		font-size: 14px;
		color: var(--ink-soft);
	}
	.group {
		display: flex;
		flex-direction: column;
		gap: 4px;
	}
	.caption {
		font-size: 10px;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--ink-soft);
	}
	.item {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 2px 0;
		color: var(--ink-soft);
		cursor: pointer;
	}
	.item:hover,
	.item.on {
		color: var(--ink);
	}
	.item:focus-visible {
		outline: 2px solid var(--color-pistachio);
		outline-offset: 2px;
		border-radius: 3px;
	}
	.row {
		display: grid;
		grid-template-columns: var(--cols);
		align-items: center;
		padding: 2px 0;
		border-radius: 3px;
		animation: rise 0.5s ease-out backwards;
		animation-delay: calc(var(--i, 0) * 35ms);
	}
	.row.on {
		background: rgb(243 239 230 / 0.07);
	}
	.head {
		padding-bottom: 6px;
		font-size: 12px;
		color: var(--ink-soft);
		animation: none;
	}
	.year {
		font-family: var(--font-secondary);
		font-size: 12px;
		color: var(--ink-soft);
	}
	.row.on .year {
		color: var(--ink);
		font-weight: 600;
	}
	.side {
		padding-left: 6px;
		font-family: var(--font-secondary);
		font-size: 12px;
		color: var(--ink-soft);
		white-space: nowrap;
	}
	.side.left {
		padding: 0 6px 0 0;
		text-align: right;
	}
	/* the bigger of the two sides, in the ink */
	.side.lead {
		color: var(--ink);
		font-weight: 600;
	}
	.bar rect {
		transition: opacity 0.2s;
	}
	.bar rect.dim {
		opacity: 0.18;
	}
	.mid {
		stroke: var(--color-base);
		stroke-opacity: 0.6;
		stroke-width: 1;
		stroke-dasharray: 2 2;
	}
	.note {
		margin: 2px 0 8px;
		font-size: 12px;
		color: var(--ink);
		animation: rise 0.5s ease-out backwards;
		animation-delay: calc(var(--i, 0) * 35ms + 120ms);
	}
	.note.right {
		text-align: right;
	}
	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(4px);
		}
	}
	.tooltip {
		position: absolute;
		top: 0;
		left: 0;
		z-index: 20;
		width: 250px;
		padding: 10px 12px;
		border-radius: 8px;
		font-size: 13px;
		line-height: 1.5;
		pointer-events: none;
		color: var(--ink-soft);
		background: var(--panel);
		backdrop-filter: blur(6px);
		box-shadow: 0 4px 18px rgb(0 0 0 / 0.35);
	}
	.tooltip td {
		padding-top: 1px;
		padding-bottom: 1px;
		vertical-align: middle;
	}
	.tooltip tr.gap td {
		padding-top: 5px;
	}
	.tooltip tr.on td {
		color: var(--ink);
		font-weight: 600;
	}
	@media (prefers-reduced-motion: reduce) {
		.row,
		.note {
			animation: none;
		}
		.bar rect {
			transition: none;
		}
	}
</style>
