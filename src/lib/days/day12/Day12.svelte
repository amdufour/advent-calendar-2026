<script>
	// Dec 12 · The High Seas Treaty: who uses the high seas, and are they in it? A scrolly story
	// beside a sticky graphic (above it on phones, the steps scrolling over it):
	// 0. the high seas, empty: 1,000 equal hexagons over the ocean beyond every country's zone
	// 1. fishing: the hexagons shared out by fishing effort in 2025, a patch per flag
	// 2. the same patches by treaty status
	// 3. mining: the seabed exploration contracts, by sponsoring state and status
	// 4. marine genes: who holds the patents on sequences from marine life
	// 5. the map again, to explore
	// Illustrations (fishing, mining, genes) in the village's easter-egg style, moving while their
	// step is on screen.
	import { onMount } from 'svelte';
	import { fade, fly } from 'svelte/transition';
	import { asset } from '$app/paths';
	import {
		FILES,
		YEAR,
		PARTIES,
		IN_FORCE,
		STATUSES,
		statusOf,
		parseFishing,
		allocate,
		parseMining,
		parseTreaty,
		sponsors as bySponsor,
		short,
		pct
	} from './data.js';
	import HexMap from './HexMap.svelte';
	import MiningChart from './MiningChart.svelte';
	import GeneHelix from './GeneHelix.svelte';
	import Key from './Key.svelte';
	import Fishing from './Fishing.svelte';
	import Mining from './Mining.svelte';
	import Genes from './Genes.svelte';

	/** @type {import('./data.js').Flag[]} */
	let flags = $state.raw([]);
	/** @type {{size: number, bounds: number[], hexes: [number, number, number, number][]} | null} */
	let hexes = $state.raw(null);
	/** @type {ReturnType<typeof bySponsor>} */
	let sponsors = $state.raw([]);
	let contracts = $state(0);
	let failed = $state(false);
	onMount(async () => {
		try {
			const get = async (/** @type {string} */ f) => {
				const res = await fetch(asset(encodeURI(f)));
				if (!res.ok) throw new Error(res.statusText);
				return res;
			};
			const [fish, hex, mining, treaty] = await Promise.all(
				[FILES.fishing, FILES.hexes, FILES.mining, FILES.treaty].map(get)
			);
			hexes = await hex.json();
			flags = parseFishing(await fish.text());
			const m = parseMining(await mining.text());
			contracts = m.length;
			sponsors = bySponsor(m, parseTreaty(await treaty.text()));
		} catch (e) {
			console.error(e);
			failed = true;
		}
	});

	// every flag with at least two hexagons' worth gets its own patch
	const N = $derived(hexes ? hexes.hexes.length : 0);
	const units = $derived(hexes ? allocate(flags, N, 200 / N) : []);
	const shareOf = (/** @type {string} */ status) =>
		flags.filter((f) => f.status === status).reduce((s, f) => s + f.share, 0);
	const flagShare = (/** @type {string} */ code) => flags.find((f) => f.flag === code)?.share ?? 0;
	const facts = $derived({
		party: shareOf('Ratified'),
		china: flagShare('CHN'),
		taiwan: flagShare('TWN'),
		iran: flagShare('IRN'),
		russia: flagShare('RUS'),
		us: flagShare('USA'),
		flags: flags.filter((f) => f.flag !== 'UNKNOWN').length,
		own: units.filter((u) => !u.pooled && u.key !== 'UNKNOWN').length,
		// the flags with a patch of their own, and those too small for one, together: their shares
		// of the fishing (the rest: boats with no flag identified)
		ownShare: units
			.filter((u) => !u.pooled && u.key !== 'UNKNOWN')
			.reduce((s, u) => s + u.share, 0),
		pooledShare: units.filter((u) => u.pooled).reduce((s, u) => s + u.share, 0),
		top: flags.find((f) => f.status === 'Ratified' && f.flag !== 'CHN')
	});
	const topContract = $derived(sponsors[0]);
	const russiaContracts = $derived(
		sponsors.find((s) => s.name === 'Russia')?.contracts.length ?? 0
	);

	// the steps: what the sticky graphic shows for each
	/** @type {{graphic: 'map' | 'mining' | 'genes', stage?: 'ghost' | 'fishing' | 'status'}[]} */
	const STEPS = [
		{ graphic: 'map', stage: 'ghost' },
		{ graphic: 'map', stage: 'fishing' },
		{ graphic: 'map', stage: 'status' },
		{ graphic: 'mining' },
		{ graphic: 'genes' },
		{ graphic: 'map', stage: 'status' }
	];
	let active = $state(0);
	const step = $derived(STEPS[active]);

	/** the step crossing a line across the screen becomes the active one: the middle on wide
	 * screens, lower on phones (below the graphic's band) */
	function observe(/** @type {HTMLElement} */ node, /** @type {number} */ i) {
		const io = new IntersectionObserver(
			(entries) => {
				for (const e of entries) if (e.isIntersecting) active = i;
			},
			{ rootMargin: window.innerWidth >= 900 ? '-50% 0px -50% 0px' : '-68% 0px -32% 0px' }
		);
		io.observe(node);
		return { destroy: () => io.disconnect() };
	}

	let width = $state(0);
	const wide = $derived(width >= 900);
	let graphicW = $state(0);
	let innerHeight = $state(800);
	// the illustrated band at the bottom of the screen: which scene for each step (none on the
	// first and the last), and its height
	/** @type {(null | 'fishing' | 'mining' | 'genes')[]} */
	const SCENES = [null, 'fishing', 'fishing', 'mining', 'genes', null];
	const scene = $derived(SCENES[active]);
	const BAND = $derived(wide ? 90 : 64);
	// wide screens: the cards' column on the right, which the map runs under; titles, keys
	// and the other charts stop before it
	const SIDE = 340 + 40;
	const aside = $derived(wide ? SIDE : 0);
	// the map as large as fits: the full width, unless the screen is too short for it
	// (keeping room for its title and key; the map is about 0.49 as tall as wide)
	// wide screens: the map as big as fits, under its title and above the band; its key sits
	// at its top left, over Siberia (land: no hexagon there)
	// (the band only takes room while it shows: on the last step the map has it too)
	// The space left under the map's title and subtitle, as tall as they actually are (their
	// fonts and wrapping can change): the screen, less the graphic's top offset (16), the
	// caption and its margin (10), a gap above the band (12) and the band.
	let captionH = $state(60);
	const mapW = $derived(
		wide
			? Math.min(graphicW, (innerHeight - 16 - captionH - 10 - 12 - (scene ? BAND : 0)) / 0.49)
			: graphicW
	);
	/** @type {string | null} */
	let hovered = $state(null);

	// the statuses the map uses, for its key
	const used = $derived(STATUSES.filter((s) => units.some((u) => u.status === s.key && u.n > 0)));
	const miningUsed = $derived(STATUSES.filter((s) => sponsors.some((p) => p.status === s.key)));
</script>

<svelte:window bind:innerHeight />

<div bind:clientWidth={width} class="flex w-full flex-col gap-6 pb-8">
	{#if failed}
		<p class="text-(--ink-soft)">The data couldn’t be loaded. Try refreshing the page.</p>
	{:else if hexes && flags.length && sponsors.length && width}
		<div class="scrolly" class:wide>
			<!-- the sticky graphic -->
			<div class="graphic">
				<!-- measured inside the padding: the charts take this width -->
				<div class="min-w-0" bind:clientWidth={graphicW}>
					{#key step.graphic}
						<!-- desktop: the mining and genes charts in the middle of the screen, between its top
						     and the illustrated band -->
						<figure
							class="m-0"
							class:centred={wide && step.graphic !== 'map'}
							style:min-height={wide && step.graphic !== 'map'
								? `${innerHeight - BAND - 32}px`
								: null}
							in:fade={{ duration: 300 }}
						>
							{#if step.graphic === 'map'}
								<figcaption style:padding-right="{aside}px" bind:clientHeight={captionH}>
									{#if step.stage === 'ghost'}
										<div class="g-title">The high seas</div>
										<div class="g-sub">
											The ocean beyond every country’s 200-nautical-mile zone, in {N.toLocaleString(
												'en'
											)} equal hexagons
										</div>
									{:else}
										<div class="g-title">If the high seas were divided by fishing effort…</div>
										<div class="g-sub">
											Each hexagon: {100 / N}% of the hours fishing boats spent on the high seas in {YEAR},
											by the flag they fly. Proportional, not where each fleet fishes.
											{#if active === STEPS.length - 1}
												<span class="text-(--ink)"
													>{wide ? 'Hover' : 'Tap'} a patch for details.</span
												>
											{/if}
										</div>
									{/if}
								</figcaption>
								{#if graphicW}
									<!-- the map to the left; on wide screens its key at its top left, over
									     land -->
									<div class="map-row" class:wide>
										<div style:width="{mapW}px">
											<HexMap
												{hexes}
												{units}
												stage={step.stage ?? 'status'}
												width={mapW}
												bottom={scene ? BAND : 0}
												bind:hovered
											/>
										</div>
										<!-- the key: kept in place (hidden) on wide screens so the map doesn't
										     move, only when it's needed on phones -->
										<div
											class="keys"
											class:panel={wide}
											class:invisible={step.stage !== 'status'}
											class:gone={!wide && step.stage !== 'status'}
										>
											{#each used as s (s.key)}
												<span class="flex items-center gap-1.5"><Key fill={s.fill} />{s.name}</span>
											{/each}
										</div>
									</div>
								{/if}
							{:else if step.graphic === 'mining'}
								<!-- desktop: columns across the whole width (the cards pass over the right),
								     the key in a panel level with the title, just left of the cards' column,
								     above the short columns; phones: rows, the key below -->
								<div class="relative">
									<div class="caption" style:padding-right="{aside}px">
										<div class="g-title">Seabed exploration contracts, by sponsoring state</div>
										<div class="g-sub">
											All {contracts} contracts granted by the International Seabed Authority, as of January
											2026
										</div>
									</div>
									{#if graphicW}
										<MiningChart {sponsors} width={graphicW} horizontal={wide} />
									{/if}
									<div
										class="keys"
										class:panel={wide}
										class:right={wide}
										style:right={wide ? `${aside}px` : null}
									>
										{#each miningUsed as s (s.key)}
											<span class="flex items-center gap-1.5"><Key fill={s.fill} />{s.name}</span>
										{/each}
										<span class="flex items-center gap-1.5">
											<svg width="16" height="16" class="shrink-0" aria-hidden="true"
												><circle cx="8" cy="8" r="6.5" class="shared-key" /></svg
											>
											Shared: the Interoceanmetal consortium, 6 states
										</span>
									</div>
								</div>
							{:else}
								<figcaption style:padding-right="{aside}px">
									<div class="g-title">Who holds the patents on genes from marine life</div>
									<div class="g-sub">
										Share of the gene sequences from marine species named in patents (2018 study)
									</div>
								</figcaption>
								{#if graphicW}
									<!-- the whole width: the cards pass over its right -->
									<GeneHelix width={graphicW} active={step.graphic === 'genes'} />
								{/if}
							{/if}
						</figure>
					{/key}
				</div>
			</div>

			<!-- the steps -->
			<div class="steps">
				<section class="step" use:observe={0}>
					<div class="card">
						<p>
							Beyond 200 nautical miles from any coast lie the <strong>high seas</strong>. It
							represents nearly two-thirds of the oceans, belonging to no country.
						</p>
						<p>
							Since {IN_FORCE}, a treaty sets rules to protect life in high seas.
							<span class="pill" style:background="var(--color-teal)">{PARTIES} members</span>
							have joined it.
						</p>
					</div>
				</section>

				<section class="step" use:observe={1}>
					<div class="card">
						<p>
							Who uses the high seas? Mostly fishing fleets. If the high seas were divided by
							fishing effort, boats flying <strong>China’s</strong> flag would take
							{pct(facts.china)} and <strong>Taiwan’s</strong>
							{pct(facts.taiwan)}: half of the high seas shared between them.
						</p>
						<p class="soft">
							{facts.flags} flags fished on the high seas in {YEAR}, but only {facts.own} of them did
							{pct(facts.ownShare)} of the fishing.
						</p>
					</div>
				</section>

				<section class="step" use:observe={2}>
					<div class="card">
						<p>
							Members of the Treaty do <span class="pill" style:background="var(--color-teal)"
								>{pct(facts.party)}</span
							> of high-seas fishing.
						</p>
						<p>
							Iran ({pct(facts.iran)}) and Russia ({pct(facts.russia)}) haven’t signed; the US ({pct(
								facts.us
							)}) signed but hasn’t ratified.
						</p>
						<p class="soft">
							The treaty doesn’t set fishing quotas, but it lets its members create protected areas
							on the high seas.
						</p>
					</div>
				</section>

				<section class="step" use:observe={3}>
					<div class="card">
						<p>
							Deep below, the seabed holds metal-rich nodules, crusts and sulphides. The
							International Seabed Authority has granted <span
								class="pill"
								style:background="var(--color-teal)">{contracts}</span
							> contracts to explore them.
						</p>
						<p>
							<strong>{topContract.name}</strong> sponsors the most ({topContract.contracts
								.length}). Russia, with {russiaContracts}, hasn’t signed the treaty. The US isn’t a
							member of the seabed authority and pursues seabed mining under its own law.
						</p>
					</div>
				</section>

				<section class="step" use:observe={4}>
					<div class="card">
						<p>
							Life in the high seas is also a genetic library for drugs, cosmetics and other
							industries. A 2018 study found that one German chemical company, <strong>BASF</strong
							>, had registered 47% of the patented gene sequences from marine species. Companies
							and institutions based in just 10 countries had registered 98% of them.
						</p>
						<p class="soft">
							The treaty makes those who use genetic resources from the high seas share the
							benefits.
						</p>
					</div>
				</section>

				<!-- the last step: no card, the map on its own to explore (the hint is in its subtitle) -->
				<section class="step last" use:observe={5}></section>
			</div>
		</div>

		<!-- the illustrated band, along the bottom of the screen while a step has a scene -->
		{#if scene}
			<div class="band" style:height="{BAND}px" transition:fly={{ y: BAND, duration: 400 }}>
				{#key scene}
					<div class="absolute inset-0" transition:fade={{ duration: 400 }}>
						{#if scene === 'fishing'}
							<Fishing active />
						{:else if scene === 'mining'}
							<Mining active />
						{:else}
							<Genes active />
						{/if}
					</div>
				{/key}
			</div>
		{/if}

		<details class="text-md">
			<summary class="cursor-pointer">Show the fishing data as a table</summary>
			<div class="mt-3 overflow-x-auto">
				<table class="w-full font-secondary text-sm">
					<thead>
						<tr>
							<th class="text-left">Flag</th>
							<th class="px-2 text-left">Treaty status</th>
							<th class="px-2 text-right">Hours fished on the high seas</th>
							<th class="text-right">Share</th>
						</tr>
					</thead>
					<tbody>
						{#each flags as f (f.flag)}
							<tr class="border-t border-current/10">
								<td class="text-left font-body">{short(f.name)}</td>
								<td class="px-2 text-left font-body">{statusOf(f.status).name}</td>
								<td class="px-2 text-right">{Math.round(f.hours).toLocaleString('en')}</td>
								<td class="text-right">{pct(f.share)}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</details>

		<p class="m-0 max-w-[80ch] font-secondary text-xs text-(--ink-soft)">
			Fishing: powered by Global Fishing Watch, apparent fishing effort in {YEAR}, from vessels’ AIS
			signals, so boats that don’t broadcast are missed. High seas: cells outside every exclusive
			economic zone (Marine Regions). A territory’s boats count with the state responsible for it,
			except the Faroe Islands and Greenland, which Denmark’s ratification leaves out. Treaty
			status: UN Treaty Collection, as of December 9, 2026.
		</p>
	{/if}
</div>

<style>
	.scrolly {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}
	/* phones: the graphic stays at the top, on a band of night sky; the steps scroll up
	   under it */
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
	.step:first-child {
		justify-content: flex-start;
		min-height: 60svh;
	}
	.step.last {
		min-height: 50svh;
	}
	/* wide screens: the graphic across the whole width, held in place; the steps' cards scroll
	   over its right side (between the cards, the pointer reaches the map) */
	.wide .graphic {
		z-index: 1;
		margin: 0;
		padding: 0;
		background: none;
		box-shadow: none;
		grid-column: 1;
		grid-row: 1;
		align-self: start;
		top: 16px;
	}
	.wide .steps {
		grid-column: 1;
		grid-row: 1;
		pointer-events: none;
	}
	.wide .card {
		width: 340px;
		margin-left: auto;
		pointer-events: auto;
	}
	/* tall steps: about a screen of open map between two cards, to explore it */
	.wide .step {
		min-height: 180svh;
		padding: 0;
	}
	.wide .step:first-child {
		min-height: 70svh;
		justify-content: center;
	}
	.wide .step.last {
		min-height: 70svh;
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
	figcaption,
	.caption {
		margin-bottom: 10px;
	}
	.centred {
		display: flex;
		flex-direction: column;
		justify-content: center;
	}
	/* fixed to the bottom of the screen, over the map and the cards, its top edge fading */
	.band {
		position: fixed;
		right: 0;
		bottom: 0;
		left: 0;
		z-index: 5;
		overflow: hidden;
		pointer-events: none;
		mask-image: linear-gradient(to bottom, transparent, black 14px);
	}
	.g-title {
		font-size: 24px;
		font-weight: 600;
	}
	.g-sub {
		font-size: 16px;
		color: var(--ink-soft);
	}
	.keys {
		display: flex;
		flex-wrap: wrap;
		gap: 6px 18px;
		margin-top: 10px;
		font-size: 13px;
		color: var(--ink-soft);
	}
	.map-row.wide {
		position: relative;
		width: max-content;
	}
	/* desktop keys: a vertical list in a panel over the graphic, top left (the map's, over
	   Siberia) or top right (the mining chart's, above its short columns) */
	.keys.panel {
		position: absolute;
		top: 4px;
		left: 0;
		padding: 8px 10px;
		border-radius: 8px;
		background: rgb(15 31 56 / 0.7);
		flex-direction: column;
		flex-wrap: nowrap;
		gap: 4px;
		width: 200px;
		margin: 0;
		pointer-events: none;
	}
	.keys.panel.right {
		top: 0;
		right: 0;
		left: auto;
		width: 230px;
	}
	.keys.gone {
		display: none;
	}
	.shared-key {
		fill: none;
		stroke: var(--ink);
		stroke-width: 1;
		stroke-dasharray: 2 1.6;
	}
</style>
