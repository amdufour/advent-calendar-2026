<script>
	// Dec 7 · Wild tigers nearly doubled: a scrollytelling line chart of the global estimate.
	// The chart stays on screen (sticky) while the page scrolls; scrolling moves a camera
	// along the timeline (the x domain pans, the y domain zooms) and slides the story cards
	// sideways, one per step. Between steps everything eases; each step holds for a while.
	// From 2016 a stacked bar shows the estimate by range country.
	import { onMount } from 'svelte';
	import { asset } from '$app/paths';
	import { scaleLinear } from 'd3-scale';
	import { line } from 'd3-shape';
	import Tiger from './Tiger.svelte';
	import {
		GLOBAL_FILE,
		COUNTRY_FILE,
		GOAL,
		COLORS,
		OTHERS,
		parseGlobal,
		parseCountries,
		fmt
	} from './data.js';

	/** @type {ReturnType<typeof parseGlobal>} */
	let series = $state([]);
	/** @type {ReturnType<typeof parseCountries> | null} */
	let countries = $state(null);
	let failed = $state(false);

	onMount(async () => {
		try {
			const [g, c] = await Promise.all([fetch(asset(GLOBAL_FILE)), fetch(asset(COUNTRY_FILE))]);
			if (!g.ok || !c.ok) throw new Error(g.statusText || c.statusText);
			series = parseGlobal(await g.text());
			countries = parseCountries(await c.text());
		} catch (e) {
			console.error(e);
			failed = true;
		}
	});

	// ---- the story: one card and one camera position per step ----
	const RANGE =
		'Bangladesh, Bhutan, Cambodia, China, India, Indonesia, Laos, Malaysia, Myanmar, Nepal, Russia, Thailand and Viet Nam';
	const STEPS = [
		{
			text: 'At the beginning of the 20th century, the global population of wild tigers was estimated at about 100,000.',
			note: 'This is a rough estimate, reconstructed from habitat.',
			view: { x0: 1884, x1: 1946, yMax: 120000, reveal: 1900, goal: 0, b16: 0, b23: 0, nepal: 0 }
		},
		{
			text: 'By the end of the century, hunting for sport and the loss of their habitat had driven a sharp decline, to about 6,250.',
			note: 'Older estimates used different methods: part of the fall is better counting.',
			view: { x0: 1884, x1: 2013, yMax: 120000, reveal: 1999, goal: 0, b16: 0, b23: 0, nepal: 0 }
		},
		{
			text: `Back in 2010, with wild tiger numbers at an all-time low of about 3,200, the world’s 13 tiger-range countries, supported by conservation partners including WWF, set a global goal to [double wild tiger numbers](--color-caramel) by 2022.`,
			note: `The 13 countries: ${RANGE}.`,
			view: { x0: 1994, x1: 2027, yMax: 10000, reveal: 2010, goal: 1, b16: 0, b23: 0, nepal: 0 }
		},
		{
			text: 'By 2016, the count had risen to about 3,890: the first increase in more than a century. India alone had 2,226.',
			note: 'Part of the rise is better survey methods.',
			view: { x0: 2003, x1: 2028, yMax: 10000, reveal: 2016, goal: 1, b16: 1, b23: 0, nepal: 0 }
		},
		{
			text: 'In 2023, the Global Tiger Forum estimated 5,574 wild tigers, about [74% more](--color-caramel) than in 2010. India holds two thirds of them, and Nepal’s tigers nearly doubled.',
			note: 'Short of the goal, but the trend held in most range countries.',
			view: { x0: 2003, x1: 2028, yMax: 10000, reveal: 2023, goal: 1, b16: 1, b23: 1, nepal: 0 }
		},
		{
			text: 'In October 2026, WWF named tigers one of the world’s clearest wildlife recoveries: from about 3,200 in 2010 to about 5,700, with Nepal’s new 2026 count (429) the latest proof.',
			note: 'Tigers are the exception: monitored wildlife populations are down 73% since 1970 ([Living Planet Index](https://wwflpr.awsassets.panda.org/downloads/living-planet-report-2026-english.pdf)).',
			view: { x0: 2003, x1: 2028, yMax: 10000, reveal: 2025, goal: 1, b16: 1, b23: 1, nepal: 1 }
		}
	];
	const N = STEPS.length;
	// card text: [words](--colour-variable) shows as a pill, like the page headlines, and
	// [words](https://…) as a link
	const PILL = /\[([^\]]+)\]\((--[\w-]+|https?:[^)\s]+)\)/;
	const parts = (/** @type {string} */ text) =>
		text.split(new RegExp(PILL.source, 'g')).reduce((out, piece, i) => {
			if (i % 3 === 0) out.push({ text: piece });
			else if (i % 3 === 1) out.push({ text: piece, color: '' });
			else if (piece.startsWith('--')) out.at(-1).color = `var(${piece})`;
			else out.at(-1).href = piece;
			return out;
		}, /** @type {{text: string, color?: string, href?: string}[]} */ ([]));

	// ---- scroll → position along the story (0 … N-1) ----
	/** @type {HTMLElement | undefined} */
	let section = $state();
	let pos = $state(0);
	let dir = $state(1); // the way the story is being scrolled: the tiger runs that way
	let innerHeight = $state(800);
	function measure() {
		if (!section) return;
		const r = section.getBoundingClientRect();
		const run = r.height - innerHeight;
		const next = run > 0 ? Math.max(0, Math.min(1, -r.top / run)) * (N - 1) : 0;
		if (next !== pos) dir = next > pos ? 1 : -1;
		pos = next;
	}
	onMount(() => {
		let frame = 0;
		const onScroll = () => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(measure);
		};
		addEventListener('scroll', onScroll, { passive: true });
		addEventListener('resize', onScroll);
		measure();
		return () => {
			removeEventListener('scroll', onScroll);
			removeEventListener('resize', onScroll);
			cancelAnimationFrame(frame);
		};
	});
	/** jump to a step (the dots under the chart) */
	function go(/** @type {number} */ i) {
		if (!section) return;
		const run = section.offsetHeight - innerHeight;
		const top = section.getBoundingClientRect().top + scrollY;
		scrollTo({ top: top + (run * i) / (N - 1) + 2, behavior: 'smooth' });
	}

	// each step holds still for the outer 20% of its scroll on either side; the move between
	// two steps eases in and out in the middle
	const ease = (/** @type {number} */ t) => {
		const u = Math.max(0, Math.min(1, (t - 0.2) / 0.6));
		return u * u * (3 - 2 * u);
	};
	const eased = $derived(Math.min(N - 1, Math.floor(pos)) + ease(pos - Math.floor(pos)));
	const step = $derived(Math.round(eased));
	const view = $derived.by(() => {
		const i = Math.min(N - 2, Math.floor(eased));
		const t = eased - i;
		const a = STEPS[i].view;
		const b = STEPS[i + 1].view;
		const lerp = (/** @type {keyof typeof a} */ k) => a[k] + (b[k] - a[k]) * t;
		return {
			x0: lerp('x0'),
			x1: lerp('x1'),
			// zoom geometrically, so the fall from 120,000 to 10,000 reads as one smooth move
			yMax: Math.exp(Math.log(a.yMax) + (Math.log(b.yMax) - Math.log(a.yMax)) * t),
			reveal: lerp('reveal'),
			goal: lerp('goal'),
			b16: lerp('b16'),
			b23: lerp('b23'),
			nepal: lerp('nepal')
		};
	});

	// ---- chart ----
	let width = $state(0);
	let height = $state(0);
	const wide = $derived(width >= 820);
	const M = $derived({ top: 24, right: wide ? 32 : 16, bottom: 30, left: wide ? 64 : 48 });
	const x = $derived(
		scaleLinear()
			.domain([view.x0, view.x1])
			.range([M.left, width - M.right])
	);
	const y = $derived(
		scaleLinear()
			.domain([0, view.yMax])
			.range([height - M.bottom, M.top])
	);
	const yTicks = $derived(y.ticks(Math.max(3, Math.min(6, Math.floor(height / 90)))));
	const xTicks = $derived(
		x.ticks(Math.max(3, Math.floor(width / 110))).filter((t) => Number.isInteger(t))
	);

	/** the series up to `reveal`, with a point interpolated where the line is being drawn */
	function upTo(/** @type {typeof series} */ pts, /** @type {number} */ reveal) {
		const out = pts.filter((d) => d.year <= reveal);
		const next = pts.find((d) => d.year > reveal);
		const prev = out.at(-1);
		if (prev && next && reveal > prev.year) {
			const t = (reveal - prev.year) / (next.year - prev.year);
			out.push({ ...next, year: reveal, value: prev.value + (next.value - prev.value) * t });
		}
		return out;
	}
	// [year, value] pairs through the current scales
	const path = $derived(
		line()
			.x((d) => x(d[0]))
			.y((d) => y(d[1]))
	);
	// before 2010 the estimates aren't comparable: dashed; from the 2010 baseline: solid
	const early = $derived(series.filter((d) => d.year <= 2010));
	const late = $derived(series.filter((d) => d.year >= 2010));

	// ---- the tiger: it lies on the line just behind the newest point while a step holds,
	// and gallops at the tip of the line while it's being drawn ----
	const frac = $derived(eased - Math.floor(eased));
	const running = $derived(frac > 0.002 && frac < 0.998);
	const tigerScale = $derived(wide ? 1.85 : 1.4);
	/** A label above its point, lifted clear of the tiger when it rests on the label's side
	 * (labels left of their point: near the right edge, or with the next point close by) */
	function labelY(
		/** @type {number} */ px,
		/** @type {number} */ py,
		/** @type {string} */ anchor
	) {
		if (anchor !== 'end' || !tiger || tiger.flip || running || Math.abs(tiger.x - px) > 60)
			return py - 28;
		const top = tiger.y - (pose === 'sit' ? 23 : 13) * tigerScale; // the top of its head
		return Math.min(py - 28, top - 20);
	}
	// it sits up at a couple of points (the 2010 low and the 2025 recovery), lies at the others
	const SIT = [2010, 2025];
	const pose = $derived(running ? 'run' : SIT.includes(Math.round(view.reveal)) ? 'sit' : 'lie');
	let licking = $state(false);
	$effect(() => {
		if (running) licking = false;
	});
	const tiger = $derived.by(() => {
		const pts = upTo(series, view.reveal).map((d) => [x(d.year), y(d.value)]);
		if (!pts.length) return null;
		// how far behind the tip it sits, along the line (px): lying, its head by the point
		// resting, its front (head and paws reach 13 units ahead lying, 7 sitting) stops short
		// of the dot (radius 5.5 plus its ring)
		let back = running ? 4 * tigerScale : (pose === 'sit' ? 7 : 13) * tigerScale + 8;
		let i = pts.length - 1;
		let [tx, ty] = pts[i];
		let angle = 0;
		while (i > 0) {
			const [ax, ay] = pts[i - 1];
			const [bx, by] = pts[i];
			const len = Math.hypot(bx - ax, by - ay);
			if (len > 0.5) angle = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
			if (len >= back) {
				tx = bx - ((bx - ax) * back) / len;
				ty = by - ((by - ay) * back) / len;
				back = 0;
				break;
			}
			back -= len;
			i--;
			[tx, ty] = pts[i];
		}
		if (back > 0) tx -= back; // before the first point: on level ground
		// steep stretches: tilt, but not so far it looks like it's falling
		const tilt = running ? 38 : pose === 'sit' ? 0 : 20; // sitting up straight, lying leaning a little
		angle = Math.max(-tilt, Math.min(tilt, angle));
		// resting with no room behind the point (the previous point is too close, as 2023 is to
		// 2025 on phones): sit just past the point instead, facing back towards it
		const prev = series.filter((d) => d.year < Math.round(view.reveal)).at(-1);
		const [px, py] = pts.at(-1);
		const room = (pose === 'sit' ? 7 : 13) * tigerScale + 8;
		if (!running && prev && px - x(prev.year) < room + 8 * tigerScale + 6) {
			if (px + room + 6 * tigerScale < width - M.right + 12)
				return { x: px + room, y: py, angle: 0, flip: true };
		}
		return { x: tx, y: ty, angle, flip: false };
	});
	const earlyPath = $derived(path(upTo(early, view.reveal).map((d) => [d.year, d.value])) ?? '');
	const latePath = $derived(path(upTo(late, view.reveal).map((d) => [d.year, d.value])) ?? '');

	// labels on the data points
	const LABELS = {
		1900: { text: '~100,000', sub: '1900' },
		1999: { text: '~6,250', sub: '1999 · 5,000–7,500' },
		2010: { text: '3,200', sub: '2010 · all-time low', below: true },
		2016: { text: '3,890', sub: '2016' },
		2023: { text: '5,574', sub: '2023' },
		2025: { text: '~5,700', sub: '2025' }
	};
	const shown = (/** @type {number} */ year) =>
		Math.max(0, Math.min(1, (view.reveal - year) * 4 + 1));
	// on phones the points are too close for every label: only the newest point and the 2010
	// baseline keep theirs (the others fade as the line moves on)
	const labelOpacity = (/** @type {number} */ year) => {
		if (wide || year === 2010) return 1;
		const next = series.find((d) => d.year > year);
		return next ? Math.max(0, Math.min(1, 1 - (view.reveal - next.year) * 4 - 1)) : 1;
	};

	// the stacked bars by country
	const bw = $derived(Math.max(14, Math.min(40, (x(2017) - x(2016)) * 0.7)));
	const labelBoth = $derived(x(2023) - x(2016) > 240);

	// hover on a bar segment
	/** @type {{seg: any, year: number, x: number, y: number} | null} */
	let tip = $state(null);
	let chartEl = $state();
	function hover(e, seg, year) {
		const r = chartEl.getBoundingClientRect();
		tip = { seg, year, x: e.clientX - r.left, y: e.clientY - r.top };
	}
</script>

<svelte:window bind:innerHeight />

{#snippet rich(/** @type {string} */ text, /** @type {boolean} */ current)}
	{#each parts(text) as part, j (j)}{#if part.href}<!-- external URL: nothing for resolve() to do --><!-- eslint-disable-next-line svelte/no-navigation-without-resolve --><a
				href={part.href}
				target="_blank"
				rel="noopener noreferrer"
				class="underline"
				tabindex={current ? 0 : -1}>{part.text}</a
			>{:else if part.color}<span class="pill" style:background={part.color}>{part.text}</span
			>{:else}{part.text}{/if}{/each}
{/snippet}

<div class="flex w-full flex-col">
	{#if failed}
		<p class="text-(--ink-soft)">The data couldn’t be loaded. Try refreshing the page.</p>
	{:else}
		<section bind:this={section} class="relative" style:height={`${N * 100}svh`}>
			<div class="sticky top-0 flex h-svh flex-col py-4" class:wide>
				<!-- the story cards: a strip that slides sideways as you scroll -->
				<div class="cards" aria-live="polite">
					<div class="strip" style:transform={`translateX(${-eased * 100}%)`}>
						{#each STEPS as s, i (i)}
							<div
								class="card"
								style:opacity={Math.max(0, 1 - Math.abs(eased - i) * 1.4)}
								aria-hidden={i !== step}
							>
								<p class="m-0 text-md leading-snug md:text-lg">
									{@render rich(s.text, i === step)}
								</p>
								<p class="mt-2 mb-0 text-sm text-(--ink-soft)">
									{@render rich(s.note, i === step)}
								</p>
								{#if i === 0}
									<p class="mt-3 mb-0 text-sm text-(--ink-soft)" aria-hidden="true">
										Scroll to follow the story ↓
									</p>
								{/if}
							</div>
						{/each}
					</div>
				</div>

				<div
					class="relative min-h-0 flex-1"
					bind:clientWidth={width}
					bind:clientHeight={height}
					bind:this={chartEl}
				>
					{#if series.length && countries && width && height}
						<svg
							{width}
							{height}
							class="absolute inset-0 block"
							role="img"
							aria-labelledby="d7-chart-desc"
						>
							<desc id="d7-chart-desc">
								Line chart of the estimated number of wild tigers: about 100,000 in 1900, about
								6,250 in 1999, an all-time low of 3,200 in 2010, then 3,890 in 2016, 5,574 in 2023
								and about 5,700 in 2025, against a goal of about 6,400 by 2022. Bars split the 2016
								and 2023 estimates by country: India has most of them.
							</desc>
							<defs>
								<clipPath id="d7-plot">
									<rect
										x={M.left}
										y={M.top - 2}
										width={Math.max(0, width - M.left - M.right)}
										height={Math.max(0, height - M.top - M.bottom + 2)}
									/>
								</clipPath>
							</defs>

							<!-- grid + axes -->
							<g class="axis">
								{#each yTicks as t (t)}
									<line
										x1={M.left}
										x2={width - M.right}
										y1={y(t)}
										y2={y(t)}
										class={t === 0 ? 'base' : 'grid'}
									/>
									<text x={M.left - 8} y={y(t)} dy="0.32em" text-anchor="end">{fmt(t)}</text>
								{/each}
								{#each xTicks as t (t)}
									<text x={x(t)} y={height - M.bottom + 20} text-anchor="middle">{t}</text>
								{/each}
							</g>

							<g clip-path="url(#d7-plot)">
								<!-- the 2022 goal: double the 2010 count -->
								{#if view.goal > 0}
									<g opacity={view.goal * (wide ? 1 : Math.max(0, 1 - view.b16 * 2))}>
										<line
											x1={x(GOAL.from)}
											x2={x(GOAL.year)}
											y1={y(GOAL.value)}
											y2={y(GOAL.value)}
											class="goal"
										/>
										<circle cx={x(GOAL.year)} cy={y(GOAL.value)} r="5" class="goal-dot" />
										<text
											x={x(GOAL.from)}
											y={y(GOAL.value) - 10}
											class="goal-label"
											opacity={wide ? 1 : Math.max(0, 1 - view.b16 * 2)}
										>
											Goal: {wide ? 'double to ' : ''}~{fmt(GOAL.value)} by {GOAL.year}
										</text>
									</g>
								{/if}

								<!-- the range of the 1999 estimate -->
								{#each series.filter((d) => d.low && d.high) as d (d.year)}
									<line
										x1={x(d.year)}
										x2={x(d.year)}
										y1={y(d.low)}
										y2={y(d.high)}
										class="whisker"
										opacity={shown(d.year)}
									/>
								{/each}

								<!-- bars by country, 2016 and 2023 -->
								{#each countries.bars as bar (bar.year)}
									{@const g = bar.year === 2016 ? view.b16 : view.b23}
									{#if g > 0}
										<g>
											{#each bar.segments as s (s.key)}
												{@const top = y(s.y1 * g)}
												{@const h = Math.max(0, y(s.y0 * g) - top - 1.5)}
												{#if s.value > 0}
													<rect
														x={x(bar.year) - bw / 2}
														y={top}
														width={bw}
														height={h}
														rx="2"
														fill={COLORS[s.key]}
														opacity={s.key === 'Nepal' ? 1 : 1 - view.nepal * 0.6}
														role="presentation"
														onpointerenter={(e) => hover(e, s, bar.year)}
														onpointermove={(e) => hover(e, s, bar.year)}
														onpointerleave={() => (tip = null)}
													/>
												{/if}
											{/each}
										</g>
									{/if}
								{/each}

								<!-- the line: dashed while the estimates aren't comparable -->
								<path d={earlyPath} class="line early" />
								<path d={latePath} class="line" />
							</g>

							<!-- country labels beside the bars (the latest bar, or both when there's room) -->
							{#each countries.bars as bar (bar.year)}
								{@const g = bar.year === 2016 ? view.b16 : view.b23}
								{@const latest = bar.year === 2023 ? view.b23 > 0.5 : view.b23 <= 0.5}
								{#if wide && g > 0.6 && (latest || labelBoth)}
									<g opacity={(g - 0.6) / 0.4} class="seg-labels">
										{#each bar.segments as s (s.key)}
											{@const mid = y(((s.y0 + s.y1) / 2) * g)}
											{@const h = y(s.y0 * g) - y(s.y1 * g)}
											{#if h >= 13 || (s.key === 'Nepal' && view.nepal > 0)}
												<text
													x={x(bar.year) + bw / 2 + 8}
													y={mid}
													dy="0.32em"
													opacity={s.key === 'Nepal' ? 1 : 1 - view.nepal * 0.6}
												>
													<tspan font-weight="600"
														>{s.key === OTHERS
															? wide
																? '9 other countries'
																: 'Others'
															: s.key}</tspan
													>
													<tspan class="num" dx="6">{fmt(s.value)}</tspan>
													{#if s.key === 'Nepal' && bar.year === 2023 && view.nepal > 0}
														<tspan class="nepal" opacity={view.nepal}> → 429 in 2026</tspan>
													{/if}
												</text>
											{/if}
										{/each}
									</g>
								{/if}
							{/each}

							{#if tiger}
								<g
									transform={`translate(${tiger.x},${tiger.y}) rotate(${tiger.angle}) scale(${(running && dir < 0) || tiger.flip ? -tigerScale : tigerScale},${tigerScale})`}
								>
									<Tiger {pose} {licking} onhover={(on) => (licking = on)} />
								</g>
							{/if}

							<!-- points and their labels -->
							{#each series as d (d.year)}
								{@const o = shown(d.year)}
								{@const px = x(d.year)}
								{@const py = y(d.value)}
								{@const L = LABELS[d.year]}
								{#if o > 0 && px >= M.left - 1 && px <= width - M.right + 1 && py >= M.top - 1}
									<g opacity={o}>
										<circle cx={px} cy={py} r="5.5" class="dot" class:early={!d.comparable} />
										{#if L && labelOpacity(d.year) > 0}
											<!-- left of the point near the right edge, or when the next point is close
											     (the tiger lies between them) -->
											{@const nx = series.find((n) => n.year > d.year && n.year <= view.reveal)}
											{@const anchor =
												px > width - M.right - 90 || (nx && x(nx.year) - px < 140)
													? 'end'
													: 'start'}
											{@const lx = anchor === 'end' ? px - 10 : px + 10}
											<text
												x={lx}
												y={L.below ? py + 22 : labelY(px, py, anchor)}
												text-anchor={anchor}
												class="point-label"
												opacity={labelOpacity(d.year)}
											>
												<tspan x={lx} class="big">{L.text}</tspan>
												<tspan x={lx} dy="1.25em" class="sub">{L.sub}</tspan>
											</text>
										{/if}
									</g>
								{/if}
							{/each}
						</svg>

						{#if tip}
							<div
								class="tooltip"
								style:left={`${tip.x + 14}px`}
								style:top={`${tip.y - 10}px`}
								style:transform={tip.x > width * 0.6 ? 'translateX(calc(-100% - 28px))' : null}
							>
								<p class="font-bold">
									{tip.seg.key === OTHERS ? 'Other range countries' : tip.seg.key}, {tip.year}
								</p>
								{#each tip.seg.members as m (m.country)}
									<p class="flex justify-between gap-4">
										{#if tip.seg.members.length > 1}<span>{m.country}</span>{/if}
										<span class="num">{m.value == null ? 'no data' : fmt(m.value)}</span>
									</p>
								{/each}
							</div>
						{/if}
					{/if}
				</div>

				<!-- phones: the country breakdown as a key under the chart -->
				{#if !wide && countries && view.b16 > 0.6}
					{@const bar = countries.bars[view.b23 > 0.5 ? 1 : 0]}
					<ul class="key" style:opacity={(view.b16 - 0.6) / 0.4}>
						{#each [...bar.segments].reverse() as s (s.key)}
							<li style:opacity={s.key === 'Nepal' ? 1 : 1 - view.nepal * 0.6}>
								<span class="swatch" style:background={COLORS[s.key]}></span>
								<span class="font-semibold">{s.key === OTHERS ? '9 others' : s.key}</span>
								<span class="num text-(--ink-soft)">{fmt(s.value)}</span>
								{#if s.key === 'Nepal' && bar.year === 2023 && view.nepal > 0}
									<span class="nepal" style:opacity={view.nepal}>→ 429 in 2026</span>
								{/if}
							</li>
						{/each}
						<li class="text-(--ink-soft)">in {bar.year}</li>
					</ul>
				{/if}

				<!-- where you are in the story; each dot jumps to its step -->
				<nav class="dots" aria-label="Story steps">
					{#each STEPS as _, i (i)}
						<button
							type="button"
							class:on={i === step}
							aria-label={`Step ${i + 1} of ${N}`}
							aria-current={i === step ? 'step' : undefined}
							onclick={() => go(i)}
						></button>
					{/each}
				</nav>
			</div>
		</section>

		{#if series.length && countries}
			<details class="mt-6 text-md">
				<summary class="cursor-pointer">Show the data as a table</summary>
				<div class="mt-3 grid gap-8 overflow-x-auto md:grid-cols-2">
					<table class="w-full font-secondary text-sm">
						<thead>
							<tr>
								<th class="text-left">Year</th>
								<th class="text-right">Wild tigers</th>
								<th class="pl-3 text-left font-body">Note</th>
							</tr>
						</thead>
						<tbody>
							{#each series as d (d.year)}
								<tr class="border-t border-current/10">
									<td class="align-top">{d.year}</td>
									<td class="text-right align-top">{fmt(d.value)}</td>
									<td class="pl-3 font-body">{d.note}</td>
								</tr>
							{/each}
						</tbody>
					</table>
					<table class="w-full font-secondary text-sm">
						<thead>
							<tr>
								<th class="text-left font-body">Country</th>
								<th class="text-right">2016</th>
								<th class="text-right">2023</th>
							</tr>
						</thead>
						<tbody>
							{#each countries.rows as r (r.country)}
								<tr class="border-t border-current/10">
									<td class="font-body">{r.country}</td>
									<td class="text-right">{r[2016] == null ? '–' : fmt(r[2016])}</td>
									<td class="text-right">{r[2023] == null ? '–' : fmt(r[2023])}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			</details>
		{/if}
	{/if}
</div>

<style>
	/* cards: above the chart on phones; over its top right corner on wide screens */
	.cards {
		position: relative;
		overflow: hidden;
		flex: none;
		margin-bottom: 12px;
	}
	.wide .cards {
		position: absolute;
		z-index: 2;
		top: 24px;
		right: 32px;
		width: min(30rem, 42%);
		margin: 0;
	}
	/* each card fits its text; on phones the strip still keeps the tallest card's height
	   (the space under a shorter card stays empty), so the chart below doesn't jump */
	.strip {
		display: flex;
		align-items: flex-start;
		will-change: transform;
	}
	.key {
		display: flex;
		flex-wrap: wrap;
		gap: 2px 12px;
		margin: 8px 0 0;
		padding: 0;
		list-style: none;
		font-size: 12px;
	}
	.key li {
		display: flex;
		align-items: center;
		gap: 5px;
	}
	.key .swatch {
		width: 10px;
		height: 10px;
		border-radius: 2px;
	}
	.key .nepal {
		color: var(--color-pistachio);
		font-weight: 600;
	}
	.card {
		flex: 0 0 100%;
		box-sizing: border-box;
		padding: 14px 16px;
		border-radius: 8px;
		background: var(--panel);
		border: 1px solid rgb(243 239 230 / 0.12);
		backdrop-filter: blur(4px);
	}
	.axis text {
		font-family: var(--font-secondary);
		font-size: 12px;
		fill: var(--ink-soft);
	}
	.grid {
		stroke: var(--ink);
		stroke-opacity: 0.1;
	}
	.base {
		stroke: var(--ink);
		stroke-opacity: 0.4;
	}
	.line {
		fill: none;
		stroke: var(--color-caramel);
		stroke-width: 3;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.line.early {
		stroke-width: 2;
		stroke-dasharray: 2 6;
	}
	.dot {
		fill: var(--color-caramel);
		stroke: var(--gap);
		stroke-width: 2;
	}
	.dot.early {
		fill: var(--gap);
		stroke: var(--color-caramel);
	}
	.whisker {
		stroke: var(--color-caramel);
		stroke-width: 2;
		stroke-linecap: round;
		stroke-opacity: 0.6;
	}
	.goal {
		stroke: var(--ink);
		stroke-opacity: 0.7;
		stroke-dasharray: 6 5;
	}
	.goal-dot {
		fill: none;
		stroke: var(--ink);
		stroke-width: 1.5;
	}
	.goal-label {
		font-size: 13px;
		fill: var(--ink-soft);
	}
	.point-label .big {
		font-family: var(--font-secondary);
		font-size: 20px;
		font-weight: 700;
		fill: var(--ink);
	}
	.point-label .sub {
		font-size: 12px;
		fill: var(--ink-soft);
	}
	.seg-labels text {
		font-size: 13px;
		fill: var(--ink);
	}
	.num {
		font-family: var(--font-secondary);
	}
	.seg-labels .num {
		fill: var(--ink-soft);
	}
	.seg-labels .nepal {
		fill: var(--color-pistachio);
		font-weight: 600;
	}
	.dots {
		display: flex;
		justify-content: center;
		gap: 10px;
		padding-top: 8px;
	}
	.dots button {
		width: 10px;
		height: 10px;
		padding: 0;
		border-radius: 50%;
		border: 1.5px solid var(--ink);
		background: transparent;
		opacity: 0.6;
		cursor: pointer;
	}
	.dots button.on {
		background: var(--ink);
		opacity: 1;
	}
	.tooltip {
		position: absolute;
		z-index: 3;
		pointer-events: none;
		min-width: 10rem;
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
