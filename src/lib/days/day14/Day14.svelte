<script>
	// Dec 14 · Healthy diets more affordable (SOFI 2026). A scrollytelling story, from the world
	// down to countries, then why:
	// 1. how many: two waffles of 100 people, 2017 and 2025 (41, then 33, can't afford a healthy
	//    diet);
	// 2. where: the share priced out, a slope per region, 2017 to 2025 (Asia, Latin America,
	//    Northern America and Europe down; Africa up, to two in three);
	// 3. who: a waterfall of the 2021–2025 change by country (India nearly 80% of the drop;
	//    Nigeria, Egypt and Pakistan up);
	// 4. how come: cost against affordability in 2025, a circle per country, teal where the share
	//    unable to afford it fell since 2021 (most, though the diet cost more almost everywhere).
	//    For the curious: hover the circles.
	// Wide screens: the graphic held in place on the left, the steps' cards scrolling on the right.
	// Phones: the graphic held at the top, the cards scrolling under it.
	import { onMount } from 'svelte';
	import { fade } from 'svelte/transition';
	import { asset } from '$app/paths';
	import { FILE, FIRST, LAST, FROM, parse, regions, waterfall, moves, fmt } from './data.js';
	import Waffle from './Waffle.svelte';
	import Slope from './Slope.svelte';
	import Waterfall from './Waterfall.svelte';
	import Scatter from './Scatter.svelte';

	/** @typedef {import('./data.js').Area} Area */

	/** @type {Map<string, Area> | null} */
	let areas = $state.raw(null);
	let failed = $state(false);
	onMount(async () => {
		try {
			const res = await fetch(asset(encodeURI(FILE)));
			if (!res.ok) throw new Error(res.statusText);
			areas = parse(await res.text());
		} catch (e) {
			console.error(e);
			failed = true;
		}
	});

	const world = $derived(areas?.get('WORLD'));
	const w0 = $derived(world?.years[FIRST]);
	const w1 = $derived(world?.years[LAST]);
	const wFrom = $derived(world?.years[FROM]);

	let width = $state(0);
	let innerHeight = $state(800);
	const wide = $derived(width >= 900);

	/** the regions, with shorter names on phones */
	const SHORTER = {
		'Latin America and the Caribbean': 'Latin America',
		'Northern America and Europe': 'N. America, Europe'
	};
	const regionRows = $derived(
		areas
			? regions(areas).map((r) => ({
					name: wide ? r.name : (SHORTER[/** @type {keyof typeof SHORTER} */ (r.name)] ?? r.name),
					s0: /** @type {number} */ (r.years[FIRST].share),
					s1: /** @type {number} */ (r.years[LAST].share)
				}))
			: []
	);
	const region = (/** @type {string} */ n) => areas && regions(areas).find((r) => r.name === n);
	const steps = $derived(areas ? waterfall(areas) : []);
	const net = $derived(steps.find((s) => s.kind === 'total'));
	const india = $derived(steps.find((s) => s.name === 'India'));
	const china = $derived(steps.find((s) => s.name === 'China'));
	const moved = $derived(areas ? moves(areas) : []);
	const worldMove = $derived(
		world && wFrom && w1
			? {
					name: 'World',
					region: '',
					c0: /** @type {number} */ (wFrom.cost),
					c1: /** @type {number} */ (w1.cost),
					s0: /** @type {number} */ (wFrom.share),
					s1: /** @type {number} */ (w1.share),
					n1: w1.number
				}
			: null
	);
	const fellCount = $derived(moved.filter((m) => m.s1 < m.s0).length);
	const dearerFell = $derived(moved.filter((m) => m.c1 > m.c0 && m.s1 < m.s0).length);

	// ---- the steps ----
	/** @type {('waffle' | 'slope' | 'waterfall' | 'scatter')[]} */
	const STEPS = ['waffle', 'slope', 'waterfall', 'scatter', 'scatter'];
	let active = $state(0);
	const graphic = $derived(STEPS[active]);
	/** the step crossing the screen's middle (lower on phones, under the graphic) is active */
	function observe(/** @type {HTMLElement} */ node, /** @type {number} */ i) {
		const io = new IntersectionObserver(
			(entries) => {
				for (const e of entries) if (e.isIntersecting) active = i;
			},
			{ rootMargin: window.innerWidth >= 900 ? '-50% 0px -50% 0px' : '-75% 0px -25% 0px' }
		);
		io.observe(node);
		return { destroy: () => io.disconnect() };
	}

	// the graphic's room: wide, left of the cards and the screen's height less its title; phones,
	// the top 55% of the screen
	const CARD = 340;
	let titleH = $state(48);
	const gw = $derived(wide ? width - CARD - 48 : width);
	const gh = $derived(Math.max(260, (wide ? innerHeight - 48 : innerHeight * 0.55 - 20) - titleH));
	const TITLES = {
		waffle: {
			t: 'Out of every 100 people',
			s: 'People who can’t afford a healthy diet'
		},
		slope: {
			t: 'By region',
			s: `Share of people priced out of a healthy diet in ${FIRST} and ${LAST}`
		},
		waterfall: {
			t: `Fewer people priced out, ${FROM}–${LAST}`,
			s: 'Change in the number of people priced out of a healthy diet, in millions, by country'
		},
		scatter: {
			t: `Cost and affordability, ${FROM}–${LAST}`,
			s: `One circle per country, sized by the people priced out of a healthy diet.`
		}
	};
	const billions = (/** @type {number | null | undefined} */ m) => fmt((m ?? 0) / 1000, 2);
	const mil = (/** @type {number | undefined} */ v) => fmt(Math.abs(v ?? 0));
</script>

<svelte:window bind:innerHeight />

<div bind:clientWidth={width} class="flex w-full flex-col gap-6 pb-8">
	{#if failed}
		<p class="text-(--ink-soft)">The data couldn’t be loaded. Try refreshing the page.</p>
	{:else if areas && w0 && w1 && wFrom && worldMove && width}
		{@const africa = region('Africa')}
		{@const asia = region('Asia')}
		<div class="scrolly" class:wide>
			<div class="graphic" style:height={wide ? `${innerHeight - 16}px` : null}>
				{#key graphic}
					<figure class="m-0" in:fade={{ duration: 300 }}>
						<figcaption bind:clientHeight={titleH}>
							<div class="g-title">{TITLES[graphic].t}</div>
							<div class="g-sub">
								<!-- the waffle's key: its square, in the colour of those who can't afford it -->
								{#if graphic === 'waffle'}<span class="swatch"></span>{/if}{TITLES[graphic].s}
							</div>
						</figcaption>
						{#if graphic === 'waffle'}
							<Waffle
								width={gw}
								height={gh}
								a={{ year: FIRST, share: w0.share ?? 0, number: w0.number ?? 0 }}
								b={{ year: LAST, share: w1.share ?? 0, number: w1.number ?? 0 }}
							/>
						{:else if graphic === 'slope'}
							<Slope regions={regionRows} width={gw} height={gh} />
						{:else if graphic === 'waterfall'}
							<Waterfall {steps} width={gw} height={gh} />
						{:else}
							<Scatter moves={moved} world={worldMove} width={gw} height={gh} />
						{/if}
					</figure>
				{/key}
			</div>

			<div class="steps">
				<section class="step" use:observe={0}>
					<div class="card">
						<p>
							A healthy diet is out of reach for
							<strong>{billions(w1.number)} billion people</strong>: a third of the world. That’s
							still a lot, but fewer than before.
						</p>
						<p>
							In {FIRST}, {Math.round(w0.share ?? 0)} in 100 people couldn’t afford one. By {LAST},
							{Math.round(w1.share ?? 0)} couldn’t.
						</p>
					</div>
				</section>

				<section class="step" use:observe={1}>
					<div class="card">
						<p>
							The progress was uneven. In <strong>Asia</strong>, the share of people priced out of a
							healthy diet fell from {fmt(asia?.years[FIRST].share ?? 0)}% to {fmt(
								asia?.years[LAST].share ?? 0
							)}%. The situation in Latin America, North America and Europe improved as well.
						</p>
						<p>
							In <strong>Africa</strong>, it rose, to {fmt(africa?.years[LAST].share ?? 0)}%: two in
							three people can’t afford a healthy diet, {billions(africa?.years[LAST].number)} billion
							of them.
						</p>
					</div>
				</section>

				<section class="step" use:observe={2}>
					<div class="card">
						<p>
							Since {FROM}, the number of people priced out of a healthy diet fell by
							{mil(net?.change)} million. <strong>India</strong> alone accounts for
							{mil(india?.change)} million of that,
							<span class="pill"
								>{Math.round(((india?.change ?? 0) / (net?.change ?? 1)) * 100)}% of the drop</span
							>. China follows, with {mil(china?.change)} million.
						</p>
						<p>
							Elsewhere, more people were priced out, most of all in Nigeria, Egypt and Pakistan.
						</p>
					</div>
				</section>

				<section class="step" use:observe={3}>
					<div class="card">
						<p>
							How come? Not because food got cheaper. A healthy diet cost ${fmt(wFrom.cost ?? 0, 2)}
							a day in {FROM}, on world average, and ${fmt(w1.cost ?? 0, 2)} in {LAST}.
						</p>
						<p>
							Yet in {fellCount} of the {moved.length} countries with figures, a smaller share of people
							were priced out: the teal circles, below zero. In {dearerFell} of them, a healthy diet still
							cost more than in {FROM}.
						</p>
						<p class="soft">Hover a circle for its figures.</p>
					</div>
				</section>

				<section class="step last" use:observe={4}></section>
			</div>
		</div>

		<p class="m-0 max-w-[80ch] font-secondary text-xs text-(--ink-soft)">
			A healthy diet: the cheapest foods that meet dietary guidelines in each country. It counts as
			unaffordable when it costs more than the share of their income people can spend on food. Costs
			in purchasing power parity (PPP) dollars, which buy the same amount in every country. “China”
			covers mainland China and Taiwan. In the waterfall, “without figures” is the world’s change
			less that of the countries with published figures: SOFI estimates them within its regional and
			world totals.
		</p>

		<details class="text-md">
			<summary class="cursor-pointer">Show the data as a table</summary>
			<div class="mt-3 overflow-x-auto">
				<table class="w-full font-secondary text-sm">
					<thead>
						<tr>
							<th class="text-left">Area</th>
							{#each [FIRST, FROM, LAST] as yr (yr)}
								<th class="pl-2 text-right">{yr}, %</th>
							{/each}
							<th class="pl-2 text-right">{LAST}, millions</th>
							<th class="pl-2 text-right">Cost {LAST}</th>
						</tr>
					</thead>
					<tbody>
						{#each [world, ...regions(areas)] as a (a?.area)}
							{#if a}
								<tr class="border-t border-current/10">
									<td class="text-left font-body">{a.level === 'World' ? 'World' : a.name}</td>
									{#each [FIRST, FROM, LAST] as yr (yr)}
										<td class="pl-2 text-right">{fmt(a.years[yr]?.share ?? 0, 1)}</td>
									{/each}
									<td class="pl-2 text-right">{fmt(a.years[LAST]?.number ?? 0)}</td>
									<td class="pl-2 text-right">${fmt(a.years[LAST]?.cost ?? 0, 2)}</td>
								</tr>
							{/if}
						{/each}
					</tbody>
				</table>
			</div>
		</details>
	{/if}
</div>

<style>
	.scrolly {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}
	/* phones: the graphic held at the top on a band of night sky; the cards scroll under it */
	.graphic {
		position: sticky;
		top: 0;
		z-index: 3;
		margin: 0 -24px;
		padding: 10px 24px 14px;
		background: var(--gap);
		box-shadow: 0 10px 14px -6px var(--gap);
	}
	.steps {
		position: relative;
		z-index: 2;
	}
	.step {
		display: flex;
		flex-direction: column;
		justify-content: center;
		min-height: 80svh;
		padding: 24px 0;
	}
	.step.last {
		min-height: 40svh;
	}
	/* wide screens: the graphic on the left, held in the screen's middle; the cards on the right */
	.wide {
		grid-template-columns: minmax(0, 1fr) 340px;
		column-gap: 48px;
	}
	.wide .graphic {
		grid-column: 1;
		grid-row: 1;
		top: 8px;
		display: flex;
		flex-direction: column;
		justify-content: center;
		margin: 0;
		padding: 0;
		background: none;
		box-shadow: none;
	}
	.wide .steps {
		grid-column: 2;
		grid-row: 1;
	}
	.wide .step {
		min-height: 110svh;
		padding: 0;
	}
	.wide .step:first-child {
		min-height: 90svh;
	}
	.wide .step.last {
		min-height: 60svh;
	}
	.card {
		display: flex;
		flex-direction: column;
		gap: 10px;
		padding: 16px 18px;
		border-radius: 10px;
		font-size: 16px;
		line-height: 1.5;
		background: var(--panel);
		backdrop-filter: blur(6px);
		box-shadow: 0 4px 18px rgb(0 0 0 / 0.3);
	}
	.card p {
		margin: 0;
	}
	.card .soft {
		font-size: 14px;
		color: var(--ink-soft);
	}
	.pill {
		display: inline-block;
		padding: 0 8px;
		border-radius: 999px;
		font-weight: 600;
		color: var(--gap);
		background: var(--color-teal);
	}
	figcaption {
		margin-bottom: 12px;
	}
	.g-title {
		font-size: 22px;
		font-weight: 600;
	}
	.swatch {
		display: inline-block;
		width: 12px;
		height: 12px;
		margin-right: 6px;
		border-radius: 2px;
		vertical-align: -1px;
		background: var(--color-grapefruit);
	}
	.g-sub {
		font-size: 15px;
		color: var(--ink-soft);
	}
</style>
