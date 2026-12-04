<script>
	// Dec 6 · Bans on corporal punishment of children: a step chart of the number of countries
	// that fully prohibit it, from Sweden in 1979 to today. Each year is a column: hovering it
	// lists the countries that passed a ban that year.
	import { onMount } from 'svelte';
	import { asset } from '$app/paths';
	import { scaleLinear } from 'd3-scale';
	import { area, line, curveStepAfter } from 'd3-shape';
	import { FILE, FIRST, LAST, parse } from './data.js';

	/** @type {ReturnType<typeof parse>} */
	let years = $state([]);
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

	let width = $state(0);
	let holderH = $state(0);
	let innerHeight = $state(800);
	const wide = $derived(width >= 700);
	const height = $derived(
		wide ? Math.max(380, holderH) : Math.max(340, Math.min(520, innerHeight * 0.6))
	);
	const M = $derived({ top: 44, right: wide ? 24 : 12, bottom: 32, left: 36 });

	const total = $derived(years.at(-1)?.total ?? 0);
	const record = $derived(
		years.reduce((best, y) => (y.countries.length > (best?.countries.length ?? 0) ? y : best), null)
	);
	const first = $derived(years[0]);

	// each year spans [year, year + 1): the step rises at the start of the year of the law
	const x = $derived(
		scaleLinear()
			.domain([FIRST, LAST + 1])
			.range([M.left, width - M.right])
	);
	const yMax = $derived(Math.ceil((total * 1.15) / 10) * 10 || 80);
	const y = $derived(
		scaleLinear()
			.domain([0, yMax])
			.range([height - M.bottom, M.top])
	);
	const yTicks = $derived(y.ticks(Math.min(8, Math.floor(height / 60))));
	const step = $derived(width < 520 ? 10 : 5);
	const xTicks = $derived.by(() => {
		const t = [FIRST];
		for (let yr = Math.ceil((FIRST + 3) / step) * step; yr <= LAST; yr += step) t.push(yr);
		return t;
	});

	// the line ends at the right edge, at the end of the current year
	const points = $derived([
		...years,
		...(years.length ? [{ ...years.at(-1), year: LAST + 1 }] : [])
	]);
	const linePath = $derived(
		line()
			.x((d) => x(d.year))
			.y((d) => y(d.total))
			.curve(curveStepAfter)(points)
	);
	const areaPath = $derived(
		area()
			.x((d) => x(d.year))
			.y0(y(0))
			.y1((d) => y(d.total))
			.curve(curveStepAfter)(points)
	);

	// ---- hover ----
	let active = $state(/** @type {number | null} */ (null));
	let pointerY = $state(0);
	const hovered = $derived(years.find((d) => d.year === active));
	function move(e) {
		const rect = e.currentTarget.getBoundingClientRect();
		const yr = Math.floor(x.invert(e.clientX - rect.left + M.left));
		active = Math.max(FIRST, Math.min(LAST, yr));
		pointerY = e.clientY - rect.top + M.top;
	}
	const flip = $derived(hovered ? x(hovered.year) > width * 0.55 : false);
	const list = (/** @type {string[]} */ c) =>
		c.length < 2 ? c.join('') : `${c.slice(0, -1).join(', ')} and ${c.at(-1)}`;
</script>

<svelte:window bind:innerHeight />

<div bind:clientWidth={width} class="flex w-full flex-1 flex-col">
	{#if failed}
		<p class="text-(--ink-soft)">The data couldn’t be loaded. Try refreshing the page.</p>
	{:else}
		<div
			class="relative"
			class:flex-1={wide}
			style:min-height={wide ? '380px' : `${height}px`}
			bind:clientHeight={holderH}
		>
			{#if years.length && width}
				<div class="absolute inset-0">
					<svg
						{width}
						{height}
						class="block overflow-visible"
						role="img"
						aria-labelledby="d6-chart-desc"
					>
						<desc id="d6-chart-desc">
							Step chart of the number of countries that fully prohibit corporal punishment of
							children, {FIRST} to {LAST}. Sweden was first in {FIRST}; the count reached {total}
							by {LAST}, with the most new bans in {record?.year} ({record?.countries.length}).
						</desc>

						<!-- grid + axes -->
						<g class="axis">
							<text x="0" y={y(yTicks.at(-1)) - 22} class="ytitle">Countries with a full ban</text>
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

						<!-- hovered year -->
						{#if hovered}
							<rect
								x={x(hovered.year)}
								width={x(hovered.year + 1) - x(hovered.year)}
								y={M.top}
								height={y(0) - M.top}
								class="band"
							/>
						{/if}

						<path d={areaPath} class="area" />
						<path d={linePath} class="line" />

						<!-- notes -->
						{#if first}
							{@const px = x(FIRST)}
							{@const py = y(first.total)}
							{@const ty = y(Math.min(yMax * 0.32, first.total + 18))}
							<circle cx={px} cy={py} r="4" class="dot" />
							<line x1={px} y1={ty + 8} x2={px} y2={py - 7} class="leader" />
							<text x={px - 4} y={ty - 18} class="note">
								<tspan x={px - 4} font-weight="700">Sweden started it in {FIRST}</tspan>
								<tspan x={px - 4} dy="1.3em">the first country to ban it</tspan>
							</text>
						{/if}
						{#if record && wide}
							{@const px = x(record.year)}
							{@const py = y(record.total)}
							{@const ty = py - 66}
							<line x1={px} y1={ty + 26} x2={px} y2={py - 6} class="leader" />
							<text x={px - 4} y={ty} text-anchor="end" class="note">
								<tspan x={px - 8} font-weight="700"
									>{record.year}: {record.countries.length} countries in one year</tspan
								>
								<tspan x={px - 8} dy="1.3em">the most ever</tspan>
							</text>
						{/if}
						{#if years.length}
							{@const px = x(LAST + 1)}
							{@const py = y(total)}
							<circle cx={px} cy={py} r="4" class="dot" />
							<text x={px} y={py - 32} text-anchor="end" class="note">
								<tspan x={px} class="big">{total}</tspan>
								<tspan x={px} dy="1.3em">countries today</tspan>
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
							onpointerleave={() => (active = null)}
						/>
					</svg>

					{#if hovered}
						<div
							class="tooltip"
							style:left={`${flip ? x(hovered.year) - 10 : x(hovered.year + 1) + 10}px`}
							style:top={`${Math.max(M.top, Math.min(pointerY - 40, height - 160))}px`}
							style:transform={flip ? 'translateX(-100%)' : 'none'}
						>
							<p class="font-bold">{hovered.year}</p>
							{#if hovered.countries.length}
								<p>
									<span class="text-(--ink-soft)">
										{hovered.countries.length === 1
											? 'New ban:'
											: `${hovered.countries.length} new bans:`}
									</span>
									{list(hovered.countries)}
								</p>
							{:else}
								<p class="text-(--ink-soft)">No new bans</p>
							{/if}
							<p class="mt-1">
								<span class="num">{hovered.total}</span>
								<span class="text-(--ink-soft)"
									>{hovered.total === 1 ? 'country' : 'countries'} in all</span
								>
							</p>
						</div>
					{/if}
				</div>
			{/if}
		</div>

		<details class="mt-6 text-md" class:hidden={!years.length}>
			<summary class="cursor-pointer">Show the data as a table</summary>
			<div class="mt-3 overflow-x-auto">
				<table class="w-full font-secondary text-sm">
					<thead>
						<tr>
							<th class="text-left">Year</th>
							<th class="px-2 text-left">Countries that banned it</th>
							<th class="text-right">Total</th>
						</tr>
					</thead>
					<tbody>
						{#each years.filter((d) => d.countries.length) as d (d.year)}
							<tr class="border-t border-current/10">
								<td class="text-left align-top">{d.year}</td>
								<td class="px-2 text-left font-body">{d.countries.join(', ')}</td>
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
	.axis text {
		font-family: var(--font-secondary);
		font-size: 12px;
		fill: var(--ink-soft);
	}
	.axis .ytitle {
		font-family: var(--font-body);
		font-size: 13px;
	}
	.grid {
		stroke: var(--ink);
		stroke-opacity: 0.1;
	}
	.base {
		stroke: var(--ink);
		stroke-opacity: 0.4;
	}
	.band {
		fill: var(--ink);
		fill-opacity: 0.08;
	}
	.area {
		fill: var(--color-lilac);
		fill-opacity: 0.22;
	}
	.line {
		fill: none;
		stroke: var(--color-lilac);
		stroke-width: 2.5;
		stroke-linejoin: round;
	}
	.dot {
		fill: var(--color-lilac);
		stroke: var(--gap);
		stroke-width: 2;
	}
	.leader {
		stroke: var(--ink);
		stroke-width: 1;
	}
	.note {
		font-size: 14px;
		fill: var(--ink);
	}
	.note .big {
		font-family: var(--font-secondary);
		font-size: 28px;
		font-weight: 700;
		fill: var(--color-lilac);
	}
	.num {
		font-family: var(--font-secondary);
	}
	.tooltip {
		position: absolute;
		pointer-events: none;
		width: max-content;
		max-width: 16rem;
		padding: 0.5rem 0.75rem;
		border-radius: 6px;
		border: 1px solid rgb(243 239 230 / 0.15);
		background: var(--panel);
		backdrop-filter: blur(4px);
		box-shadow: 0 4px 16px rgb(0 0 0 / 0.3);
		font-size: 13px;
		line-height: 1.5;
		color: var(--ink);
	}
	.tooltip p {
		margin: 0;
	}
</style>
