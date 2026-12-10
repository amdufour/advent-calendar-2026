<script>
	// Dec 15 · Bangladesh's girls stay in school. A classroom of 100 desks, one for every 100 girls
	// of lower-secondary school age: a girl at her desk when she's in school, an empty chair when
	// she isn't. It opens on 2000 (74 in 100 in school); when it comes into view, the years run to
	// 2024 and girls arrive (96 in 100). Then a slider shows any year; the blackboard, below the
	// desks, keeps count.
	// Desks fill from the bottom row up, so the empty chairs gather in the top rows. Some girls
	// wear a hijab; skin tones, hair and hijab colours vary, and each girl is busy with something:
	// writing, reading, eating an apple, raising her hand (seeded, the same on every visit).
	// Wide screens: the classroom and its text side by side, centred. Phones: one above the other.
	import { onMount } from 'svelte';
	import { fly, fade } from 'svelte/transition';
	import { asset } from '$app/paths';
	import { FILE, parse, random } from './data.js';

	/** @typedef {import('./data.js').Year} Year */

	/** @type {Year[]} */
	let years = $state.raw([]);
	let failed = $state(false);
	onMount(async () => {
		try {
			const res = await fetch(asset(encodeURI(FILE)));
			if (!res.ok) throw new Error(res.statusText);
			years = parse(await res.text());
			year = years[0].year;
		} catch (e) {
			console.error(e);
			failed = true;
		}
	});

	const first = $derived(years[0]);
	const last = $derived(years.at(-1));
	let year = $state(2000);
	const current = $derived(years.find((d) => d.year === year));
	const n = $derived(Math.round(current?.girls ?? 0));

	// ---- the classroom: 100 desks, each with its girl, and the blackboard below ----
	const COLS = 10;
	const CELL = 40; // a desk's square, in the drawing's units
	const PAD = 12;
	const BOARD = 64; // the blackboard's band, below the desks
	const W = COLS * CELL + PAD * 2;
	const H = PAD + 10 * CELL + BOARD;
	let width = $state(0);
	let innerHeight = $state(800);
	const wide = $derived(width >= 900);
	// as big as fits: on wide screens, the page's title, the controls and the whole classroom
	// within the screen's height (the classroom starts below the title: `top`, measured), and the
	// width left of the text column; on phones, the screen's height less the controls
	const TEXT = 320;
	/** @type {HTMLElement | undefined} */
	let stageEl = $state();
	let top = $state(180); // the classroom's figure, from the top of the page
	let controlsH = $state(50);
	$effect(() => {
		void width;
		void innerHeight;
		if (stageEl) top = stageEl.getBoundingClientRect().top + window.scrollY;
	});
	const fitH = $derived(
		wide ? innerHeight - top - controlsH - 12 - 16 : innerHeight - controlsH - 60
	);
	const maxW = $derived(
		Math.max(280, Math.min(720, wide ? width - TEXT - 48 : width, (fitH * W) / H))
	);

	const SKIN = ['#8d5a3b', '#a86f4a', '#c48a5e', '#7a4b30'];
	const HIJAB = ['#f2fbfc', '#f1f3cf', '#c3acce', '#ffb7c3', '#21bdc2'];
	/** what each girl is doing, and how often */
	const ACTIVITIES = /** @type {const} */ ([
		['write', 0.32],
		['read', 0.26],
		['apple', 0.14],
		['hand', 0.1],
		['look', 0.18]
	]);
	const rnd = random(15);
	const pick = () => {
		let k = rnd();
		for (const [a, p] of ACTIVITIES) if ((k -= p) < 0) return a;
		return 'look';
	};
	const DESKS = Array.from({ length: 100 }, (_, i) => ({
		i,
		col: i % COLS,
		row: Math.floor(i / COLS),
		skin: SKIN[Math.floor(rnd() * SKIN.length)],
		hijab: rnd() < 0.45 ? HIJAB[Math.floor(rnd() * HIJAB.length)] : null,
		// hair: two braids with ribbons, or long and loose over her shoulders; some with a bow
		hair: /** @type {'braids' | 'long'} */ (rnd() < 0.55 ? 'braids' : 'long'),
		bow: rnd() < 0.35 ? (rnd() < 0.5 ? '#f87575' : '#ffb7c3') : null,
		hairColor: rnd() < 0.75 ? '#1d1410' : '#3a2418',
		act: pick(),
		// each girl's own pace, so the room doesn't move in step
		dur: 1.6 + rnd() * 2.4,
		lag: -rnd() * 4
	}));
	// the order the desks fill in: from the bottom row (right) up, so the empty chairs gather in
	// the top rows, easy to count
	const RANK = DESKS.map((d) => 99 - d.i);
	const seated = (/** @type {number} */ i) => RANK[i] < n;

	// ---- the run from 2000 to 2024, once, when the classroom comes into view; or on demand ----
	let playing = $state(false);
	const still =
		typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	let stop = false;
	async function play() {
		if (!first || !last) return;
		stop = false;
		playing = true;
		if (year >= last.year) year = first.year;
		await new Promise((r) => setTimeout(r, 400));
		while (!stop && year < last.year) {
			year += 1;
			await new Promise((r) => setTimeout(r, still ? 0 : 180));
		}
		playing = false;
	}
	function onSlide() {
		stop = true;
		playing = false;
	}
	/** play once, the first time the classroom is half in view */
	function watch(/** @type {Element} */ node) {
		const io = new IntersectionObserver(
			(entries) => {
				if (entries.some((e) => e.isIntersecting)) {
					io.disconnect();
					play();
				}
			},
			{ threshold: 0.5 }
		);
		io.observe(node);
		return { destroy: () => io.disconnect() };
	}
	// a newcomer's delay inside a year's step, so arrivals don't land all at once
	const delay = (/** @type {number} */ i) => (still ? 0 : (RANK[i] * 37) % 160);
</script>

{#snippet girl(/** @type {(typeof DESKS)[number]} */ d)}
	<!-- drawn in her desk's 40 × 40 square: her uniform with its white sash (the orna), then her
	     hijab or her long hair, and her face -->
	<path d="M10,31 Q10,21 20,21 Q30,21 30,31 Z" fill="#3f6fa0" class="edge" />
	<path d="M12.2,23.4 L20,30 L27.8,23.4" class="sash" />
	{#if d.hijab}
		<path
			d="M12.5,16 Q12.5,6.5 20,6.5 Q27.5,6.5 27.5,16 L28.5,22.5 Q20,26 11.5,22.5 Z"
			fill={d.hijab}
			class="edge"
		/>
		<ellipse cx="20" cy="14.6" rx="4.4" ry="5.1" fill={d.skin} />
	{:else}
		<circle cx="20" cy="14.5" r="6" fill={d.skin} class="edge" />
		<!-- the top of her hair, parted in the middle -->
		<path
			d="M13.8,14.6 Q13.6,7.7 20,7.6 Q26.4,7.7 26.2,14.6 Q25.4,10.8 20.6,10 L20,11.4 L19.4,10 Q14.6,10.8 13.8,14.6 Z"
			fill={d.hairColor}
		/>
		{#if d.hair === 'long'}
			<!-- long and loose: a lock down each side, over her shoulders -->
			<path
				d="M14,12.5 Q12.2,19 12.6,27 L15.8,26.4 Q15,19.5 15.4,14.8 Z M26,12.5 Q27.8,19 27.4,27 L24.2,26.4 Q25,19.5 24.6,14.8 Z"
				fill={d.hairColor}
			/>
		{:else}
			<!-- two braids over her shoulders, tied with white ribbons -->
			{#each [13.6, 26.4] as bx (bx)}
				{#each [15.6, 18.2, 20.8, 23.4, 25.6] as by (by)}
					<ellipse cx={bx} cy={by} rx="1.6" ry="1.5" fill={d.hairColor} />
				{/each}
				<path
					d={`M${bx},27.4 l-2.2,-1.3 l0,2.6 Z M${bx},27.4 l2.2,-1.3 l0,2.6 Z`}
					fill="#f2fbfc"
					class="edge thin"
				/>
			{/each}
		{/if}
		{#if d.bow}
			<path
				d="M25.2,9.2 l-2.4,-1.6 l0,3.2 Z M25.2,9.2 l2.4,-1.6 l0,3.2 Z"
				fill={d.bow}
				class="edge thin"
			/>
		{/if}
	{/if}
	<circle cx="18.2" cy="14.6" r="0.7" fill="#2a1a10" />
	<circle cx="21.8" cy="14.6" r="0.7" fill="#2a1a10" />
{/snippet}

<!-- what she's doing, in front of her, over the desk -->
{#snippet busy(/** @type {(typeof DESKS)[number]} */ d)}
	{#if d.act === 'write'}
		<!-- an open notebook, her hand writing across it -->
		<rect x="13" y="25" width="14" height="2.6" rx="0.4" fill="#f2fbfc" class="edge thin" />
		<path d="M20,25 v2.6" stroke="#7d8080" stroke-width="0.4" />
		<g class="move scribble">
			<path d="M21.5,26 l2.6,-3.4" stroke="#ffc857" stroke-width="1" stroke-linecap="round" />
			<circle cx="21.6" cy="26" r="1.3" fill={d.skin} class="edge thin" />
		</g>
	{:else if d.act === 'read'}
		<!-- a book held open in front of her -->
		<g class="move bob">
			<path d="M20,21.6 L13.4,20.4 L13.4,27 L20,28.2 Z" fill="#f2fbfc" class="edge thin" />
			<path d="M20,21.6 L26.6,20.4 L26.6,27 L20,28.2 Z" fill="#f1f3cf" class="edge thin" />
			<path
				d="M14.8,22.4 l4,0.7 M14.8,24 l4,0.7 M21.2,23.1 l4,-0.7 M21.2,24.7 l4,-0.7"
				class="lines"
			/>
		</g>
	{:else if d.act === 'apple'}
		<!-- an apple, from the desk to her mouth and back -->
		<g class="move bite">
			<circle cx="23" cy="25" r="1.9" fill="#d8315b" class="edge thin" />
			<path d="M23,23.2 q0.6,-1 1.4,-0.8" stroke="#cacf85" stroke-width="0.6" fill="none" />
			<circle cx="24.6" cy="26" r="1.2" fill={d.skin} class="edge thin" />
		</g>
	{:else if d.act === 'hand'}
		<!-- her hand up, waving a little -->
		<g class="move wave">
			<path d="M27,23 L29.5,13" stroke="#3f6fa0" stroke-width="2.6" stroke-linecap="round" />
			<circle cx="29.8" cy="11.8" r="1.5" fill={d.skin} class="edge thin" />
		</g>
		<rect x="15" y="25.4" width="10" height="2" rx="0.4" fill="#f2fbfc" class="edge thin" />
	{:else}
		<!-- a closed book on the desk; she looks around -->
		<rect x="15" y="25.4" width="10" height="2" rx="0.4" fill="#21bdc2" class="edge thin" />
	{/if}
{/snippet}

<svelte:window bind:innerHeight />

<div bind:clientWidth={width} class="flex w-full flex-col gap-6 pb-8">
	{#if failed}
		<p class="text-(--ink-soft)">The data couldn’t be loaded. Try refreshing the page.</p>
	{:else if years.length && first && last && current && width}
		<div class="stage" class:wide>
			<figure class="m-0 flex flex-col gap-3" use:watch bind:this={stageEl} style:width="{maxW}px">
				<!-- replay and the slider, above the classroom -->
				<div class="controls" bind:clientHeight={controlsH}>
					<button type="button" class="play" onclick={play} disabled={playing}>
						{playing ? 'Playing…' : year === last.year ? 'Replay' : 'Play'}
					</button>
					<label class="slider">
						<span class="sr-only">Year</span>
						<input
							type="range"
							min={first.year}
							max={last.year}
							step="1"
							bind:value={year}
							oninput={onSlide}
						/>
						<span class="ends"><span>{first.year}</span><span>{last.year}</span></span>
					</label>
				</div>

				<svg
					viewBox={`0 0 ${W} ${H}`}
					class="classroom"
					class:still
					role="img"
					aria-labelledby="d15-desc"
				>
					<desc id="d15-desc">
						A classroom of 100 desks: in {year}, {n} of every 100 girls of lower-secondary school age
						in Bangladesh were in school.
					</desc>
					<!-- the floor, and the wall below with the blackboard -->
					<rect x="0" y="0" width={W} height={H - BOARD} fill="#3a2f2b" />
					<rect x="0" y={H - BOARD} width={W} height={BOARD} fill="#24364f" />

					{#each DESKS as d (d.i)}
						<g
							transform={`translate(${PAD + d.col * CELL},${PAD - 6 + d.row * CELL})`}
							style:--dur="{d.dur}s"
							style:--lag="{d.lag}s"
						>
							<!-- the chair's back: seen when she isn't there -->
							<rect x="13" y="14" width="14" height="12" rx="2" fill="#6b5c66" class="edge" />
							{#if seated(d.i)}
								<g
									in:fly={{ y: -10, duration: still ? 0 : 380, delay: delay(d.i) }}
									out:fade={{ duration: still ? 0 : 250 }}
								>
									<g class:move={d.act === 'look'} class:sway={d.act === 'look'}>
										{@render girl(d)}
									</g>
								</g>
							{/if}
							<!-- the desk, in front of her -->
							<rect x="5" y="27" width="30" height="4" rx="1" fill="#e6aa68" class="edge" />
							<rect x="8" y="31" width="24" height="6" fill="#b5824e" class="edge" />
							{#if seated(d.i)}
								<g in:fade={{ duration: still ? 0 : 300, delay: delay(d.i) + 200 }}>
									{@render busy(d)}
								</g>
							{/if}
						</g>
					{/each}

					<!-- the blackboard, with the year and the count in chalk -->
					<rect
						x={PAD + 40}
						y={H - BOARD + 8}
						width={W - PAD * 2 - 80}
						height={BOARD - 16}
						rx="3"
						fill="#2f4a3a"
						class="edge"
					/>
					<rect x={PAD + 40} y={H - 11} width={W - PAD * 2 - 80} height="3" fill="#8b6a46" />
					<text x={PAD + 58} y={H - BOARD / 2 + 2} class="chalk year">{year}</text>
					<text x={W - PAD - 58} y={H - BOARD / 2 - 6} text-anchor="end" class="chalk big"
						>{n} / 100</text
					>
					<text x={W - PAD - 58} y={H - BOARD / 2 + 14} text-anchor="end" class="chalk small"
						>girls in class</text
					>
				</svg>
			</figure>

			<!-- the text: beside the classroom on wide screens, under it on phones -->
			<div class="text">
				<p>
					Each desk stands for 1 in 100 girls of lower-secondary school age in Bangladesh. An empty
					chair is a girl out of school.
				</p>
				<p>
					In {first.year}, {Math.round(first.girls)} in 100 girls of lower-secondary age were in school
					in Bangladesh. By {last.year}, they were <strong>{Math.round(last.girls)} in 100</strong>.
				</p>
			</div>
		</div>

		<details class="text-md">
			<summary class="cursor-pointer">Show the data as a table</summary>
			<div class="mt-3 overflow-x-auto">
				<table class="w-full max-w-[360px] font-secondary text-sm">
					<thead>
						<tr>
							<th class="text-left">Year</th>
							<th class="pl-2 text-right">Girls in school, %</th>
						</tr>
					</thead>
					<tbody>
						{#each years as d (d.year)}
							<tr class="border-t border-current/10">
								<td class="text-left">{d.year}</td>
								<td class="pl-2 text-right">{d.girls.toFixed(1)}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</details>
	{/if}
</div>

<style>
	/* the classroom and its text, centred on the page */
	.stage {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 24px;
	}
	.stage.wide {
		flex-direction: row;
		justify-content: center;
		gap: 48px;
	}
	.text {
		display: flex;
		flex-direction: column;
		gap: 14px;
		max-width: 60ch;
		font-size: 18px;
		line-height: 1.5;
		color: var(--ink);
	}
	.wide .text {
		width: 320px;
		flex-shrink: 0;
	}
	.text p {
		margin: 0;
	}
	.text .soft {
		color: var(--ink-soft);
	}
	.classroom {
		display: block;
		width: 100%;
		height: auto;
		border-radius: 10px;
	}
	.edge {
		stroke: #2a1a10;
		stroke-width: 0.6;
		stroke-linejoin: round;
	}
	.sash {
		fill: none;
		stroke: #f2fbfc;
		stroke-width: 2.2;
		stroke-linejoin: round;
	}
	.edge.thin {
		stroke-width: 0.4;
	}
	.lines {
		fill: none;
		stroke: #7d8080;
		stroke-width: 0.35;
	}
	.chalk {
		fill: #f2fbfc;
		font-family: var(--font-secondary);
	}
	/* sizes in the drawing's units: it shrinks to about 0.8 on phones, so 15 stays above 12px */
	.chalk.year {
		font-size: 24px;
		font-weight: 600;
	}
	.chalk.big {
		font-size: 20px;
		font-weight: 600;
	}
	.chalk.small {
		font-size: 15px;
		letter-spacing: 0.06em;
		opacity: 0.8;
	}

	/* the girls, busy: each at her own pace (--dur), started at her own point (--lag) */
	.move {
		transform-box: fill-box;
	}
	.scribble {
		transform-origin: center;
	}
	.bob {
		transform-origin: center bottom;
	}
	.wave {
		transform-origin: 0% 100%;
	}
	.sway {
		transform-origin: center bottom;
	}
	@media (prefers-reduced-motion: no-preference) {
		.classroom:not(.still) .scribble {
			animation: scribble calc(var(--dur) * 0.3) ease-in-out var(--lag) infinite alternate;
		}
		.classroom:not(.still) .bob {
			animation: bob var(--dur) ease-in-out var(--lag) infinite alternate;
		}
		.classroom:not(.still) .bite {
			animation: bite calc(var(--dur) * 1.6) ease-in-out var(--lag) infinite;
		}
		.classroom:not(.still) .wave {
			animation: wave calc(var(--dur) * 0.35) ease-in-out var(--lag) infinite alternate;
		}
		.classroom:not(.still) .sway {
			animation: sway calc(var(--dur) * 1.5) ease-in-out var(--lag) infinite alternate;
		}
	}
	@keyframes scribble {
		from {
			transform: translateX(-3px);
		}
		to {
			transform: translateX(2.5px);
		}
	}
	@keyframes bob {
		to {
			transform: translateY(-0.8px) rotate(2deg);
		}
	}
	/* the apple: on the desk, up to her mouth, a bite, back down */
	@keyframes bite {
		0%,
		30% {
			transform: translate(0, 0);
		}
		45%,
		60% {
			transform: translate(-3px, -7.5px);
		}
		75%,
		100% {
			transform: translate(0, 0);
		}
	}
	@keyframes wave {
		from {
			transform: rotate(-6deg);
		}
		to {
			transform: rotate(8deg);
		}
	}
	@keyframes sway {
		from {
			transform: rotate(-4deg);
		}
		to {
			transform: rotate(4deg);
		}
	}
	.controls {
		display: flex;
		align-items: center;
		gap: 16px;
	}
	.play {
		flex-shrink: 0;
		min-width: 88px;
		padding: 6px 14px;
		border-radius: 999px;
		font-size: 14px;
		font-weight: 600;
		color: var(--gap);
		background: var(--color-teal);
		cursor: pointer;
	}
	.play:disabled {
		opacity: 0.6;
		cursor: default;
	}
	.slider {
		display: flex;
		flex: 1;
		flex-direction: column;
		gap: 2px;
	}
	.slider input {
		width: 100%;
		accent-color: var(--color-teal);
	}
	.ends {
		display: flex;
		justify-content: space-between;
		font-family: var(--font-secondary);
		font-size: 12px;
		color: var(--ink-soft);
	}
</style>
