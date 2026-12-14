<script>
	// Dec 18 · Cerrado deforestation at a record low. A timeline of the whole biome's clearing doubles
	// as the slider (drag, click, arrow keys, or play). It picks the period that:
	// 1. the map shows: each municipality coloured by the share of its Cerrado area cleared (Map.svelte)
	// 2. the slope chart compares with 2001–02, state by state (Slope.svelte)
	// Hovering a state in either highlights it in both.
	import { onMount } from 'svelte';
	import { Tween } from 'svelte/motion';
	import { cubicOut } from 'svelte/easing';
	import Map from './Map.svelte';
	import Slope from './Slope.svelte';
	import { asset } from '$app/paths';
	import { scaleBand, scaleLinear } from 'd3-scale';
	import { FILE, BINS, COLORS, NONE, MATOPIBA, EASE_MS, PLAY_MS, fmt, periodLong } from './data.js';

	/** @typedef {import('./data.js').Data} Data */

	/** @type {Data | null} */
	let data = $state.raw(null);
	let failed = $state(false);
	let at = $state(0);
	onMount(async () => {
		try {
			const res = await fetch(asset(FILE));
			if (!res.ok) throw new Error(res.statusText);
			data = await res.json();
			// play the timeline from 2001 on load; with reduced motion, start on the latest year
			if (matchMedia('(prefers-reduced-motion: reduce)').matches)
				at = (data?.periods.length ?? 1) - 1;
			else {
				at = 0;
				play();
			}
		} catch (e) {
			console.error(e);
			failed = true;
		}
	});

	/** @type {string | null} the highlighted state, shared by the map and the slope chart */
	let hover = $state(null);

	const periods = $derived(data?.periods ?? []);
	const n = $derived(periods.length);
	const totals = $derived(
		data ? periods.map((_, i) => data.states.reduce((s, st) => s + st.v[i], 0)) : []
	);
	const now = $derived(totals[at] ?? 0);
	const latest = $derived(totals.at(-1) ?? 0);
	const prev = $derived(totals.at(-2) ?? 0);
	const firstTotal = $derived(totals[0] ?? 0);
	const peak2023 = $derived(totals[periods.indexOf('2023')] ?? 0);
	/** the lowest before the latest year, and when */
	const low = $derived.by(() => {
		const before = totals.slice(0, -1);
		const m = Math.min(...before);
		return { v: m, p: periods[before.indexOf(m)] };
	});
	const frontier = $derived(
		data
			? data.states.filter((s) => MATOPIBA.includes(s.uf)).reduce((s, st) => s + st.v[n - 1], 0)
			: 0
	);
	const frontierFirst = $derived(
		data ? data.states.filter((s) => MATOPIBA.includes(s.uf)).reduce((s, st) => s + st.v[0], 0) : 0
	);
	const stateOf = (/** @type {string} */ uf) => data?.states.find((s) => s.uf === uf);
	const drop = (/** @type {string} */ uf) => {
		const s = stateOf(uf);
		return s ? Math.round((100 * (s.v[0] - s.v[n - 1])) / s.v[0]) : 0;
	};

	// ---- layout ----
	// desktop: the controls, the map and the slope chart fit the window together; the map takes the
	// height the controls and its title and key leave, the slope chart ends level with it
	let pageW = $state(0);
	let innerHeight = $state(800);
	let ctrlH = $state(140); // the play button, the timeline and its hint
	let mapHeadH = $state(60); // the map's title and key
	let slopeHeadH = $state(24); // the slope chart's title
	const side = $derived(pageW >= 1000);
	const GUTTER = 40;
	const ratio = $derived(data ? data.size[1] / data.size[0] : 1.2);
	const mapCol = $derived(side ? Math.floor((pageW - GUTTER) * 0.5) : pageW);
	// the room under the controls: the gap above the charts (24), under the map's key (12), a margin (16)
	const room = $derived(innerHeight - ctrlH - 24 - mapHeadH - 12 - 16);
	const mapW = $derived(side ? Math.min(mapCol, Math.floor(Math.max(340, room) / ratio)) : pageW);
	const mapH = $derived(Math.round(mapW * ratio));
	const slopeW = $derived(side ? pageW - GUTTER - mapW : pageW);
	const slopeH = $derived(side ? mapH + mapHeadH - slopeHeadH : 380);

	// ---- the timeline, which is the slider ----
	const TL_H = 70;
	const TL = { top: 18, bottom: 20 };
	const bx = $derived(scaleBand().domain(periods).range([0, pageW]).paddingInner(0.25));
	const by = $derived(
		scaleLinear()
			.domain([0, Math.max(...totals, 1)])
			.range([TL_H - TL.bottom, TL.top])
	);
	// the value over the picked bar glides along with it
	const valX = new Tween(0, { duration: EASE_MS, easing: cubicOut });
	$effect(() => {
		valX.target = Math.max(22, Math.min(pageW - 22, (bx(periods[at]) ?? 0) + bx.bandwidth() / 2));
	});
	let dragging = false;
	const pick = (/** @type {PointerEvent} */ e) => {
		const box = /** @type {Element} */ (e.currentTarget).getBoundingClientRect();
		const i = Math.floor(((e.clientX - box.left) / pageW) * n);
		at = Math.max(0, Math.min(n - 1, i));
	};
	const down = (/** @type {PointerEvent} */ e) => {
		stop();
		dragging = true;
		/** @type {Element} */ (e.currentTarget).setPointerCapture(e.pointerId);
		pick(e);
	};
	const key = (/** @type {KeyboardEvent} */ e) => {
		const step = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
		if (step) at = Math.max(0, Math.min(n - 1, at + step));
		else if (e.key === 'Home') at = 0;
		else if (e.key === 'End') at = n - 1;
		else return;
		stop();
		e.preventDefault();
	};
	// a period's label under the timeline: the first, the last, and the one picked when it's clear
	// of them
	const tlLabels = $derived(
		[0, n - 1, at].filter(
			(i, j, arr) =>
				arr.indexOf(i) === j &&
				(j < 2 ||
					[0, n - 1].every((e) => Math.abs((bx(periods[e]) ?? 0) - (bx(periods[i]) ?? 0)) > 60))
		)
	);

	// ---- play ----
	/** @type {ReturnType<typeof setInterval> | null} */
	let timer = $state(null);
	const stop = () => {
		if (timer) clearInterval(timer);
		timer = null;
	};
	const play = () => {
		if (timer) return stop();
		if (at >= n - 1) at = 0;
		timer = setInterval(() => {
			if (at >= n - 1) stop();
			else at += 1;
		}, PLAY_MS);
	};
	$effect(() => stop);

	const legend = $derived([
		{ c: NONE, label: 'None' },
		...COLORS.map((c, i) => ({
			c,
			label:
				i === 0
					? `Under ${BINS[0]}%`
					: i === COLORS.length - 1
						? `${BINS.at(-1)}% or more`
						: `${BINS[i - 1]}–${BINS[i]}%`
		}))
	]);
</script>

<svelte:window bind:innerHeight />

<div bind:clientWidth={pageW} class="flex w-full flex-col gap-6 pb-8">
	{#if failed}
		<p class="text-(--ink-soft)">The data couldn’t be loaded. Try refreshing the page.</p>
	{:else if data && pageW}
		<!-- the period picked, and the timeline that picks it -->
		<section class="flex flex-col gap-2" bind:clientHeight={ctrlH}>
			<div class="flex flex-wrap items-center gap-x-5 gap-y-2">
				<button type="button" class="play" onclick={play} aria-pressed={timer !== null}>
					{#if timer}
						<svg width="14" height="14" viewBox="0 0 12 12" aria-hidden="true"
							><rect x="2" y="1" width="3" height="10" /><rect
								x="7"
								y="1"
								width="3"
								height="10"
							/></svg
						>Pause
					{:else}
						<svg width="14" height="14" viewBox="0 0 12 12" aria-hidden="true"
							><path d="M2 1 L11 6 L2 11 Z" /></svg
						>{at >= n - 1 ? 'Replay from 2001' : 'Play'}
					{/if}
				</button>
				<p class="m-0 text-md">
					Cerrado cleared in
					<strong class="font-secondary text-xl">{periods[at]}</strong>:
					<strong class="font-secondary text-xl">{fmt(now)}</strong> km²{periods[at].includes('–')
						? ' a year'
						: ''}
				</p>
			</div>
			<svg
				width={pageW}
				height={TL_H}
				class="timeline block"
				role="slider"
				tabindex="0"
				aria-label="Period shown"
				aria-valuemin={0}
				aria-valuemax={n - 1}
				aria-valuenow={at}
				aria-valuetext="{periods[at]}: {fmt(now)} km² cleared"
				onpointerdown={down}
				onpointermove={(e) => dragging && pick(e)}
				onpointerup={() => (dragging = false)}
				onkeydown={key}
			>
				{#each periods as p, i (p)}
					<rect
						x={bx(p)}
						y={by(totals[i])}
						width={bx.bandwidth()}
						height={by(0) - by(totals[i])}
						rx="2"
						class="tl-bar"
						class:on={i === at}
					/>
				{/each}
				<line x1="0" x2={pageW} y1={by(0)} y2={by(0)} class="tl-base" />
				<text x={valX.current} y={by(now) - 5} text-anchor="middle" class="tl-val">{fmt(now)}</text>
				{#each tlLabels as i (i)}
					<text
						x={(bx(periods[i]) ?? 0) + bx.bandwidth() / 2}
						y={TL_H - 4}
						text-anchor={i === 0 && bx.bandwidth() < 40
							? 'start'
							: i === n - 1 && bx.bandwidth() < 40
								? 'end'
								: 'middle'}
						dx={i === 0 && bx.bandwidth() < 40
							? -bx.bandwidth() / 2
							: i === n - 1 && bx.bandwidth() < 40
								? bx.bandwidth() / 2
								: 0}
						class="tl-year"
						class:on={i === at}>{periods[i]}</text
					>
				{/each}
			</svg>
			<p class="m-0 text-xs text-(--ink-soft)">
				Drag along the bars, or use the arrow keys, to change the year. Before 2013, INPE mapped
				every other year; those bars are a yearly average.
			</p>
		</section>

		<div class="pair" class:side style:--gutter="{GUTTER}px" style:--map="{mapW}px">
			<section class="flex flex-col gap-3">
				<div class="flex flex-col gap-3" bind:clientHeight={mapHeadH}>
					<h3 class="chart-title">Share of each municipality’s Cerrado cleared in {periods[at]}</h3>
					<div class="key">
						{#each legend as l (l.label)}
							<span class="flex items-center gap-1.5"
								><span class="swatch" style:background={l.c}></span>{l.label}</span
							>
						{/each}
					</div>
				</div>
				<Map {data} {at} width={mapW} bind:hover />
			</section>

			<section class="flex flex-col gap-3">
				<h3 class="chart-title" bind:clientHeight={slopeHeadH}>
					Clearing fell in almost every state, most in the south
				</h3>
				<Slope states={data.states} {periods} {at} width={slopeW} height={slopeH} bind:hover />
			</section>
		</div>

		<p class="m-0 max-w-[70ch] text-md text-(--ink-soft)">
			In the 12 months to July {periods.at(-1)},
			<span class="text-(--ink)">{fmt(latest)} km² of Cerrado was cleared</span>, {fmt(
				(100 * (prev - latest)) / prev
			)}% less than the year before and a record low since INPE’s mapping began in 2001. That is
			half the {fmt(peak2023)} km² of 2023, and a fifth of the {fmt(firstTotal)} km² a year of 2001–02.
		</p>
		<p class="m-0 max-w-[70ch] text-md text-(--ink-soft)">
			In the south, where most of the savanna is long gone, clearing all but stopped: Goiás cleared
			{drop('GO')}% less than in 2001–02, Minas Gerais {drop('MG')}%. Clearing now happens mostly in
			the north-east frontier of Maranhão, Tocantins, Piauí and Bahia:
			<span class="text-(--ink)">{fmt((100 * frontier) / latest)}% of it in {periods.at(-1)}</span>,
			against {fmt((100 * frontierFirst) / firstTotal)}% in 2001–02.
		</p>

		<div class="max-w-[70ch] font-secondary text-xs text-(--ink-soft)">
			<p class="m-0">
				Notes. INPE’s PRODES Cerrado, from satellite images: a year runs from August to July, so
				{periods.at(-1)} is August {+periods.at(-1) - 1} to July {periods.at(-1)}. It counts the
				clearing of native vegetation, of any kind (savanna, grassland, forest). Until 2012, INPE
				mapped every two years; TerraBrasilis gives each year half of the two years’ clearing. The
				map’s shares are of each municipality’s area inside the Cerrado, as TerraBrasilis draws it.
				Five states hold small corners of the Cerrado and clear under 150 km² a year: Pará, São
				Paulo, Paraná, the Federal District and Rondônia; their slopes are unlabelled.
			</p>
		</div>

		<details class="text-md">
			<summary class="cursor-pointer">Show the data as a table</summary>
			<div class="mt-3 overflow-x-auto">
				<table class="w-full font-secondary text-sm">
					<caption class="mb-2 text-left font-body text-(--ink-soft)">
						Cerrado cleared by state, km² a year (INPE PRODES)
					</caption>
					<thead>
						<tr>
							<th class="text-left">Year</th>
							{#each [...data.states].sort((a, b) => b.v[0] - a.v[0]) as s (s.uf)}
								<th class="pl-2 text-right" title={s.name}>{s.uf}</th>
							{/each}
							<th class="pl-2 text-right">Cerrado</th>
						</tr>
					</thead>
					<tbody>
						{#each periods as p, i (p)}
							<tr class="border-t border-current/10">
								<td class="text-left">{p}</td>
								{#each [...data.states].sort((a, b) => b.v[0] - a.v[0]) as s (s.uf)}
									<td class="pl-2 text-right">{fmt(s.v[i])}</td>
								{/each}
								<td class="pl-2 text-right">{fmt(totals[i])}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</details>
	{/if}
</div>

<style>
	.pair {
		display: flex;
		flex-direction: column;
		gap: 32px;
	}
	.pair.side {
		display: grid;
		grid-template-columns: var(--map) 1fr;
		column-gap: var(--gutter);
		align-items: start;
	}
	.chart-title {
		margin: 0;
		font-size: 15px;
		font-weight: 600;
		color: var(--ink);
	}
	.key {
		display: flex;
		flex-wrap: wrap;
		gap: 6px 12px;
		font-size: 12px;
		color: var(--ink-soft);
	}
	.swatch {
		display: inline-block;
		width: 12px;
		height: 12px;
		border-radius: 2px;
		box-shadow: inset 0 0 0 1px rgb(243 239 230 / 0.15);
	}
	.play {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		padding: 9px 20px 9px 16px;
		border-radius: 999px;
		font-size: 15px;
		font-weight: 600;
		color: var(--color-base);
		background: var(--color-yellow);
		box-shadow: 0 2px 12px rgb(255 200 87 / 0.3);
		transition:
			background 0.15s,
			transform 0.15s;
	}
	.play:hover {
		background: var(--color-cream);
		transform: translateY(-1px);
	}
	.play:focus-visible {
		outline: 2px solid var(--ink);
		outline-offset: 3px;
	}
	.play svg {
		fill: currentColor;
	}
	.timeline {
		cursor: pointer;
		touch-action: none;
	}
	.timeline:focus:not(:focus-visible) {
		outline: none;
	}
	.timeline:focus-visible {
		outline: 2px solid var(--ink);
		outline-offset: 4px;
		border-radius: 4px;
	}
	.tl-bar {
		fill: rgb(243 239 230 / 0.22);
		transition: fill 0.2s;
	}
	.tl-bar.on {
		fill: var(--color-caramel);
	}
	.tl-base {
		stroke: rgb(243 239 230 / 0.4);
	}
	.tl-val {
		fill: var(--ink);
		font-family: var(--font-secondary);
		font-size: 12px;
		font-weight: 600;
	}
	.tl-year {
		fill: var(--ink-soft);
		font-family: var(--font-secondary);
		font-size: 12px;
	}
	.tl-year.on {
		fill: var(--ink);
		font-weight: 600;
	}
</style>
