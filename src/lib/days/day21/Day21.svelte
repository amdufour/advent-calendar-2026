<script>
	// Dec 21 · Tuberculosis deaths are falling. A step chart of deaths each year since 2000, stacked
	// by income group (poorest at the bottom), with the End TB milestone (−35% vs 2015) as a target
	// line.
	import { onMount, tick } from 'svelte';
	import { asset } from '$app/paths';
	import { scaleLinear } from 'd3-scale';
	import Tip from '../day23/Tip.svelte';
	import { FILE, GROUPS, AVERTED, BASE_YEAR, MILESTONE, parse, fmt, people, pct } from './data.js';

	/** @typedef {import('./data.js').Year} Year */
	/** @typedef {import('../day23/Tip.svelte').TipData} TipData */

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

	const first = $derived(years[0]);
	const last = $derived(years.at(-1));
	const base = $derived(years.find((d) => d.year === BASE_YEAR));
	const target = $derived((base?.world ?? 0) * (1 - MILESTONE));
	const change = (/** @type {number} */ a, /** @type {number} */ b) => (100 * (b - a)) / a;

	// ---- layout: the step chart fits the screen on desktop ----
	let pageW = $state(0);
	let innerHeight = $state(0);
	/** @type {HTMLDivElement | undefined} */
	let box = $state();
	let top = $state(0);
	const measure = async () => {
		await tick();
		if (box) top = box.getBoundingClientRect().top + scrollY;
	};
	$effect(() => {
		void pageW;
		void innerHeight;
		void years;
		measure();
	});
	const wide = $derived(pageW >= 720);
	const H = $derived(wide ? Math.max(340, Math.min(540, innerHeight - top - 60)) : 300);
	const M = $derived({ top: 34, right: wide ? 190 : 118, bottom: 28, left: 40 });
	const x0 = $derived(first?.year ?? 2000);
	const x1 = $derived((last?.year ?? 2024) + 1);
	const x = $derived(
		scaleLinear()
			.domain([x0, x1])
			.range([M.left, Math.max(M.left + 50, pageW - M.right)])
	);
	const y = $derived(
		scaleLinear()
			.domain([0, Math.max(1, ...years.map((d) => d.world))])
			.range([H - M.bottom, M.top])
			.nice()
	);

	/** the layers, each with its bottom and top every year */
	const layers = $derived.by(() => {
		const below = years.map(() => 0);
		return GROUPS.map((g) => {
			const lo = [...below];
			const hi = years.map((d, i) => (below[i] += d.values[g.key] ?? 0));
			return { ...g, lo, hi };
		});
	});
	/** a stepped band: flat across each year, jumping at the start of the next */
	const band = (/** @type {number[]} */ lo, /** @type {number[]} */ hi) => {
		let d = `M${x(years[0].year)},${y(hi[0])}`;
		years.forEach((yr, i) => {
			d += `V${y(hi[i])}H${x(yr.year + 1)}`;
		});
		for (let i = years.length - 1; i >= 0; i--) {
			d += `V${y(lo[i])}H${x(years[i].year)}`;
		}
		return d + 'Z';
	};
	/** the world total as a stepped line */
	const outline = $derived(
		years.length
			? `M${x(years[0].year)},${y(years[0].world)}` +
					years.map((d) => `V${y(d.world)}H${x(d.year + 1)}`).join('')
			: ''
	);
	/** the highest step under the last year's total label, so it sits clear of them all */
	const tailTop = $derived(Math.max(...years.slice(wide ? -4 : -11).map((d) => d.world)));
	/** names at the right end, pushed apart so they don't overlap */
	const ends = $derived.by(() => {
		const n = years.length - 1;
		const GAP = 17;
		const pts = layers.map((l) => ({
			...l,
			v: l.hi[n] - l.lo[n],
			mid: (y(l.lo[n]) + y(l.hi[n])) / 2
		}));
		// bottom to top: each label at least GAP above the one below
		let floor = Infinity;
		for (const p of pts) {
			p.mid = Math.min(p.mid, floor - GAP);
			floor = p.mid;
		}
		return pts;
	});

	// ---- hover ----
	/** @type {HTMLDivElement | undefined} */
	let root = $state();
	/** @type {TipData | null} */
	let tip = $state(null);
	/** @type {number | null} */
	let hotYear = $state(null);
	const where = (/** @type {PointerEvent} */ e) => {
		const r = /** @type {HTMLDivElement} */ (root).getBoundingClientRect();
		return { cx: e.clientX, cy: e.clientY, bx: r.left, by: r.top };
	};
	const onSteps = (/** @type {PointerEvent} */ e) => {
		if (!root || !years.length) return;
		const svg = /** @type {SVGSVGElement} */ (e.currentTarget);
		const yr = Math.floor(x.invert(e.clientX - svg.getBoundingClientRect().left));
		const d = years.find((v) => v.year === Math.max(x0, Math.min(x1 - 1, yr)));
		if (!d) return;
		hotYear = d.year;
		tip = {
			...where(e),
			title: `${d.year}`,
			big: people(d.world),
			unit: 'TB deaths worldwide',
			lines: [
				...[...GROUPS].reverse().map((g) => ({ k: g.name, v: people(d.values[g.key] ?? 0) })),
				...(base && d.year > BASE_YEAR
					? [{ k: `vs ${BASE_YEAR}`, v: pct(change(base.world, d.world)) }]
					: [])
			]
		};
	};
	const hide = () => {
		tip = null;
		hotYear = null;
	};

	const stepsDesc = $derived(
		'Deaths from tuberculosis each year, by income group. ' +
			years
				.filter((d) => d.year % 5 === 0 || d === last)
				.map((d) => `${d.year}: ${people(d.world)}`)
				.join(', ') +
			`. The End TB milestone, 35% fewer deaths than in ${BASE_YEAR}, is ${people(target)}.`
	);
</script>

<svelte:window bind:innerHeight onresize={measure} />

<div bind:clientWidth={pageW} bind:this={root} class="relative flex w-full flex-col gap-10 pb-8">
	{#if failed}
		<p class="text-(--ink-soft)">The data couldn’t be loaded. Try refreshing the page.</p>
	{:else if years.length && first && last && base && pageW}
		<!-- 1. deaths each year, by income group -->
		<figure class="m-0 flex flex-col gap-2">
			<figcaption class="chart-title">
				Deaths from tuberculosis each year, by country income group
			</figcaption>
			<div bind:this={box}>
				<svg
					width={pageW}
					height={H}
					class="block overflow-visible"
					role="img"
					aria-label={stepsDesc}
					onpointermove={onSteps}
					onpointerleave={hide}
				>
					{#each y.ticks(wide ? 6 : 3) as t (t)}
						<line x1={M.left} x2={x(x1)} y1={y(t)} y2={y(t)} class={t ? 'gridline' : 'base'} />
						<text x={M.left - 6} y={y(t)} dy="0.32em" text-anchor="end" class="tick"
							>{t ? `${fmt(t / 1e6, 1)}M` : '0'}</text
						>
					{/each}
					{#each years as d (d.year)}
						{#if (d.year % (wide ? 5 : 10) === 0 && last.year - d.year >= (wide ? 3 : 6)) || d === last}
							<text
								x={(x(d.year) + x(d.year + 1)) / 2}
								y={H - M.bottom + 18}
								text-anchor="middle"
								class="tick"
								class:now={d === last}>{d.year}</text
							>
						{/if}
					{/each}

					{#each layers as l (l.key)}
						<path d={band(l.lo, l.hi)} style:fill={l.color} class="layer" />
					{/each}
					<path d={outline} class="total-line" />

					<!-- the milestone: 35% fewer deaths than in 2015 -->
					<line
						x1={x(BASE_YEAR)}
						x2={x(BASE_YEAR)}
						y1={y(base.world) - 26}
						y2={y(0)}
						class="mark"
					/>
					{#if wide}
						<text x={x(BASE_YEAR) + 6} y={y(base.world) - 16} class="lab"
							><tspan class="s">{BASE_YEAR}:</tspan><tspan class="v" dx="0.4em"
								>{people(base.world)}</tspan
							></text
						>
					{/if}
					<line x1={x(BASE_YEAR)} x2={x(x1)} y1={y(target)} y2={y(target)} class="goal" />
					<text x={x(BASE_YEAR) - 8} y={y(target) - 7} text-anchor="end" class="lab halo"
						><tspan class="v">{wide ? 'End TB milestone for 2020' : '2020 milestone'}</tspan></text
					>
					<text x={x(BASE_YEAR) - 8} y={y(target) + 15} text-anchor="end" class="lab halo"
						><tspan class="s"
							>{wide
								? `35% fewer deaths than in ${BASE_YEAR}: ${people(target)}`
								: `−35% vs ${BASE_YEAR}`}</tspan
						></text
					>

					<!-- the first and last years -->
					<text x={x(first.year) + 6} y={y(first.world) - 10} class="lab"
						><tspan class="v">{people(first.world)}</tspan><tspan class="s" dx="0.4em"
							>in {first.year}</tspan
						></text
					>
					<text x={x(x1)} y={y(tailTop) - 10} text-anchor="end" class="lab halo"
						><tspan class="v">{people(last.world)}</tspan><tspan class="s" dx="0.4em"
							>{pct(change(base.world, last.world))}</tspan
						></text
					>

					<!-- group names at the right end -->
					{#each ends as l (l.key)}
						<g class="end">
							<line
								x1={x(x1) + 2}
								x2={x(x1) + 8}
								y1={(y(l.lo[l.lo.length - 1]) + y(l.hi[l.hi.length - 1])) / 2}
								y2={l.mid}
								style:stroke={l.color}
							/>
							<text x={x(x1) + 12} y={l.mid} dy="0.32em" class="name"
								>{wide ? l.name : l.name.replace(' income', '')}</text
							>
						</g>
					{/each}

					{#if hotYear !== null}
						<rect
							x={x(hotYear)}
							y={M.top - 6}
							width={x(hotYear + 1) - x(hotYear)}
							height={y(0) - M.top + 6}
							class="hot"
						/>
					{/if}
				</svg>
			</div>
		</figure>

		<p class="m-0 max-w-[70ch] text-md text-(--ink-soft)">
			TB deaths fell from {people(first.world)} in {first.year} to {people(last.world)} in {last.year}.
			Most of the fall came in lower-middle-income countries, such as India, Nigeria and Pakistan,
			where deaths went from {people(first.values[GROUPS[1].key])} to {people(
				last.values[GROUPS[1].key]
			)}. Treatment made the difference: WHO estimates that it averted
			<span class="text-(--ink)">{people(AVERTED)} deaths</span> between 2000 and 2025.
		</p>

		<div class="max-w-[70ch] font-secondary text-xs text-(--ink-soft)">
			<p class="m-0">
				Notes. Estimated deaths from all forms of TB, including among people with HIV (WHO, via Our
				World in Data), with countries grouped by World Bank income level. The data runs to {last.year};
				the 86 million deaths averted (WHO Global TB Report 2026) covers 2000–2025. The End TB
				Strategy’s first milestone was 35% fewer deaths than in {BASE_YEAR}, by 2020.
			</p>
		</div>

		<details class="text-md">
			<summary class="cursor-pointer">Show the data as a table</summary>
			<div class="mt-3 overflow-x-auto">
				<table class="w-full font-secondary text-sm">
					<caption class="mb-2 text-left font-body text-(--ink-soft)">
						Deaths from tuberculosis (WHO, via Our World in Data)
					</caption>
					<thead>
						<tr>
							<th class="text-left">Year</th>
							<th class="pl-2 text-right">World</th>
							{#each GROUPS as g (g.key)}
								<th class="pl-2 text-right">{g.name}</th>
							{/each}
						</tr>
					</thead>
					<tbody>
						{#each years as d (d.year)}
							<tr class="border-t border-current/10">
								<td class="text-left">{d.year}</td>
								<td class="pl-2 text-right">{fmt(d.world)}</td>
								{#each GROUPS as g (g.key)}
									<td class="pl-2 text-right">{fmt(d.values[g.key] ?? 0)}</td>
								{/each}
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</details>

		<Tip {tip} />
	{/if}
</div>

<style>
	.chart-title {
		margin: 0;
		font-size: 15px;
		font-weight: 600;
		color: var(--ink);
	}
	.tick {
		fill: var(--ink-soft);
		font-family: var(--font-secondary);
		font-size: 12px;
	}
	.tick.now {
		fill: var(--ink);
		font-weight: 600;
	}
	.gridline {
		stroke: rgb(243 239 230 / 0.1);
	}
	.base {
		stroke: rgb(243 239 230 / 0.4);
	}
	.layer {
		stroke: var(--gap);
		stroke-width: 1px;
	}
	.total-line {
		fill: none;
		stroke: var(--ink);
		stroke-width: 1.5px;
	}
	.mark {
		stroke: rgb(243 239 230 / 0.5);
		stroke-dasharray: 2 3;
	}
	.halo {
		paint-order: stroke;
		stroke: var(--gap);
		stroke-width: 4px;
		stroke-linejoin: round;
	}
	.goal {
		stroke: var(--ink);
		stroke-width: 1.5px;
		stroke-dasharray: 6 4;
	}
	.hot {
		fill: rgb(243 239 230 / 0.14);
		pointer-events: none;
	}
	.lab {
		font-family: var(--font-secondary);
		pointer-events: none;
	}
	.lab .v {
		fill: var(--ink);
		font-size: 14px;
		font-weight: 600;
	}
	.lab .s {
		fill: var(--ink-soft);
		font-size: 12px;
	}
	.end line {
		stroke-width: 1.5px;
	}
	.name {
		fill: var(--ink);
		font-size: 13px;
	}
</style>
