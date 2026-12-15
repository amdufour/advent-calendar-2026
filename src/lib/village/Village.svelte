<script module>
	// set once the page-load intro has played; lasts until a full reload
	let introPlayed = false;
</script>

<script>
	import { SvelteSet } from 'svelte/reactivity';
	import { onMount, untrack } from 'svelte';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import {
		DOORS,
		YEAR,
		isUnlocked,
		isToday,
		resolveToday,
		seasonProgress
	} from '#lib/data/doors.js';
	import { THEME_COLORS } from './encoding.js';
	import { PROFILES, profileFor, stackHouses, plantForest, toScene } from './layout.js';
	import House from './House.svelte';
	import DateSlider from './DateSlider.svelte';
	import Legend from './Legend.svelte';
	import Weather from './Weather.svelte';
	import Tree from './Tree.svelte';
	import Prop from './Prop.svelte';
	import { buildScenery } from './scenery.js';
	import Bird from './eggs/Bird.svelte';
	import Wolf from './eggs/Wolf.svelte';
	import Snowman from './eggs/Snowman.svelte';
	import Train from './eggs/Train.svelte';

	// Easter eggs that live on a house: which house gets which
	const HOUSE_EGGS = {
		11: 'simpsons',
		6: 'santaclause',
		3: 'car',
		19: 'nutcracker',
		17: 'lights',
		23: 'festivus',
		20: 'grinch',
		8: 'gremlins',
		15: 'elf',
		1: 'nightmare',
		2: 'diehard',
		4: 'love',
		5: 'bean',
		7: 'friends',
		9: 'klaus',
		10: 'garfield',
		12: 'carol',
		13: 'rudolph',
		14: 'charliebrown',
		16: 'edward',
		18: 'polar',
		21: 'poppins',
		22: 'pigeons',
		24: 'miracle'
	};
	// houses with a brick chimney on the roof, at this fraction of the width:
	// only where it hides no window of a house behind in any layout, and clear of
	// the roof eggs
	const CHIMNEYS = {
		1: 0.7,
		3: 0.3,
		5: 0.7,
		9: 0.3,
		10: 0.66, // on tablet it just covers the corner of house 13's ground-floor window
		18: 0.26, // on tablet it grazes the edge of a shutter on house 22
		21: 0.7, // on phone it grazes the edge of a shutter on house 22
		22: 0.26,
		24: 0.26
	};
	// a house whose egg turns to a shadow while its neighbour's egg plays
	// (Garfield on 10, while The Simpsons play on 11)
	const HUSHED_BY = { 10: 11 };
	const KLAUS_DAY = 9; // hover → Márgu plays with the snowman (or comes to the window)
	const LIGHTS_DAY = 17; // hover → the house lights up and the neighbours' windows flicker
	const POLAR_DAY = 18; // hover → the train passes along the bottom of the screen
	const FINALE_DAY = 24; // hover → the finale: a wave of light up the village, then the closing words

	let width = $state(0);
	/** @type {Date | null} — set on the client so SSR and visitor timezone never disagree */
	let mounted = $state(false);
	onMount(() => (mounted = true));
	// the real date (dev: ?date=2026-12-12), and the date the village is shown at:
	// the slider can go back to any earlier day in December, never forward
	// subjects of released doors, by day (from the server: stories aren't in the browser code)
	/** @type {{ subjects?: Record<number, string> }} */
	const { subjects = {} } = $props();

	const realToday = $derived(mounted ? resolveToday(page.url) : null);
	const toDecDay = (d) =>
		d < new Date(YEAR, 11, 1) ? 0 : d > new Date(YEAR, 11, 24) ? 24 : d.getDate();
	const maxDay = $derived(realToday ? toDecDay(realToday) : 0);
	/** @type {number | null} chosen day, null = today */
	let viewDay = $state(null);
	const shownDay = $derived(viewDay == null ? maxDay : Math.min(viewDay, maxDay));
	const today = $derived(
		!realToday
			? null
			: viewDay == null || viewDay >= maxDay
				? realToday
				: new Date(YEAR, 11, viewDay)
	);
	// 0 on Dec 1 (rain) → 1 on Dec 24 (snow)
	const progress = $derived(today ? seasonProgress(today) : 0);

	const profile = $derived(profileFor(width));
	const scene = $derived(toScene(stackHouses(DOORS, PROFILES[profile])));
	const scenery = $derived(buildScenery(scene));
	// the tree on house 23's roof stands at the end away from 24's door (24 sits on 23)
	const roofTreeAt = $derived.by(() => {
		const h23 = scene.houses.find((h) => h.d.day === 23);
		const h24 = scene.houses.find((h) => h.d.day === 24);
		return h24.sx + h24.w / 2 < h23.sx + h23.w / 2 ? 0.82 : 0.18;
	});
	// the Festivus pole on house 23's roof: in the gap between the tree and house 24
	const poleAt = $derived.by(() => {
		const h23 = scene.houses.find((h) => h.d.day === 23);
		const h24 = scene.houses.find((h) => h.d.day === 24);
		const TREE = 10; // the tree's half-width
		const [a, b] =
			roofTreeAt < 0.5
				? [h23.w * roofTreeAt + TREE, h24.sx - h23.sx]
				: [h24.sx + h24.w - h23.sx, h23.w * roofTreeAt - TREE];
		return (a + b) / 2 / h23.w;
	});

	// has the door for this day opened yet?
	const opened = (day) => (today ? isUnlocked(DOORS[day - 1], today) : false);

	// which house the pointer (or keyboard focus) is on, and which forest side
	/** @type {number | null} */
	let hoverDay = $state(null);
	/** @type {'left' | 'right' | null} */
	let forestHover = $state(null);
	/** @type {number | null} dev preview of the "Not yet!" hand on a locked house */
	let nopeDay = $state(null);
	// dev-only preview of easter eggs without a mouse: ?hover=18 or ?forest=left
	onMount(() => {
		if (!import.meta.env.DEV) return;
		const q = page.url.searchParams;
		if (q.get('hover')) hoverDay = Number(q.get('hover'));
		if (q.get('nope')) nopeDay = Number(q.get('nope'));
		if (q.get('forest') === 'left' || q.get('forest') === 'right') forestHover = q.get('forest');
	});
	// touch: tapping a forest plays its easter egg for a few seconds
	let forestTimer;
	function tapForest(side) {
		forestHover = side;
		clearTimeout(forestTimer);
		forestTimer = setTimeout(() => (forestHover = null), 3500);
	}
	// date in December (0 before Dec 1, 24 from Christmas Eve on) for the snowman
	const decemberDay = $derived(
		!today
			? 0
			: today < new Date(YEAR, 11, 1)
				? 0
				: today > new Date(YEAR, 11, 24)
					? 24
					: today.getDate()
	);
	// an egg tied to a day plays only on hover, once that house is open (and lit,
	// during the page-load intro)
	const plays = (day) => hoverDay === day && opened(day) && awake(day);

	const depthOrder = $derived(
		[
			...scene.houses.map((h) => ({ key: `h${h.d.day}`, base: h.base, z: h.z, house: h })),
			...scenery.carts.map((c, i) => ({ key: `c${i}`, base: c.base, z: 0, cart: c }))
		].sort((a, b) => b.base - a.base || a.z - b.z)
	);
	// while a house plays its own easter egg it grows and comes to the front...
	const zoomDay = $derived(
		hoverDay != null && HOUSE_EGGS[hoverDay] && plays(hoverDay) ? hoverDay : null
	);
	// the finale (house 24): once the star has formed, a wave of light runs up the
	// hill, the bottom row first (seconds after the hover starts)
	const finale = $derived(plays(FINALE_DAY));
	// ...the page around the village fades out with it (styles in app.css)
	$effect(() => {
		document.body.classList.toggle('finale-on', finale);
		return () => document.body.classList.remove('finale-on');
	});
	const finaleAt = $derived.by(() => {
		const ys = scene.houses.map((h) => h.sy);
		const [lo, hi] = [Math.min(...ys), Math.max(...ys)];
		return Object.fromEntries(
			scene.houses.map((h) => [h.d.day, 6.5 + (1.8 * (hi - h.sy)) / (hi - lo || 1)])
		);
	});
	// the star shines on the side of house 24 with more open sky
	const finaleSide = $derived.by(() => {
		const h = scene.houses.find((d) => d.d.day === FINALE_DAY);
		return h.sx + h.w / 2 < scene.width / 2 ? 1 : -1;
	});
	// the closing words are centred over the hill (% of the stage's width)
	const hillMid = $derived.by(() => {
		const xs = scene.houses.flatMap((h) => [h.sx, h.sx + h.w]);
		return ((Math.min(...xs) + Math.max(...xs)) / 2 / scene.width) * 100;
	});
	// it comes to the front at once, but only goes back once it has shrunk again (400ms)
	/** @type {number | null} */
	let frontDay = $state(null);
	let backTimer;
	$effect(() => {
		const day = zoomDay;
		clearTimeout(backTimer);
		if (day != null) frontDay = day;
		else backTimer = setTimeout(() => (frontDay = null), 420);
	});
	// ...in front of its own row and the rows behind, but still behind the rows
	// further down the hill
	const drawOrder = $derived.by(() => {
		const item = depthOrder.find((i) => i.house?.d.day === frontDay);
		if (!item) return depthOrder;
		// just after the last house of its row or a row behind (row 0 = the front)
		const rest = depthOrder.filter((i) => i !== item);
		const at = rest.findLastIndex((i) => i.house && i.house.row >= item.house.row);
		return [...rest.slice(0, at + 1), item, ...rest.slice(at + 1)];
	});

	// Is a point (scene coords) hidden behind a house drawn after `day`'s house?
	// Used to decide whether the "Not yet!" lady comes to the door or a window.
	function roofTop(o, x) {
		const top = o.sy - o.wallH;
		const half = o.w / 2;
		const t = x - (o.sx + half);
		if (o.roof.shape === 'flat') return top - o.roof.h;
		if (o.roof.shape === 'pointy')
			return top - o.roof.h * Math.max(0, 1 - Math.abs(t) / (half + 4));
		return top - o.roof.h * Math.sqrt(Math.max(0, 1 - (t / half) ** 2));
	}
	const inFront = $derived.by(() => {
		const order = depthOrder.filter((i) => i.house).map((i) => i.house);
		return Object.fromEntries(order.map((h, i) => [h.d.day, order.slice(i + 1)]));
	});
	const coveredFor = (day) => (x, y) =>
		inFront[day].some((o) => x >= o.sx && x <= o.sx + o.w && y <= o.sy && y >= roofTop(o, x));

	// hillside colours: night sage, turning snowy as December goes on
	const snow = $derived(Math.min(1, Math.max(0, (progress - 0.2) / 0.8)));
	const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`;
	// plaza stone between houses: warm and fairly pale, turning a little snowier but
	// capped so it never gets as pale as the snow itself
	const hill = $derived(mix([150, 138, 118], [170, 168, 164], snow));
	// paths and ledges whiten as snow settles
	const pathColor = $derived(mix([216, 200, 164], [234, 239, 244], snow * 0.9));
	const LIGHTS = ['#ffd166', '#F87575', '#21BDC2', '#FFB7C3'];
	// bulbs along a sagging string: points on a quadratic curve
	function bulbs(l) {
		const n = Math.max(3, Math.round((l.x1 - l.x0) / 7));
		return Array.from({ length: n }, (_, i) => {
			const t = (i + 0.5) / n;
			return [l.x0 + (l.x1 - l.x0) * t, l.y + 2 * l.sag * t * (1 - t) * 2 + 1.6];
		});
	}

	// Forest along the bottom of the screen, drawn at the same scale as the houses
	// and spanning the full window width (viewBox in scene units).
	let stageW = $state(0);
	let headH = $state(0);
	let whenH = $state(0); // date slider height: on phone it's fixed to the bottom of the screen
	// where the village starts on the page, measured, so it can fill exactly the
	// rest of the screen whatever sits above it
	/** @type {HTMLDivElement | undefined} */
	let villageEl = $state();
	let villageTop = $state(0);
	function measureTop() {
		if (villageEl) villageTop = villageEl.getBoundingClientRect().top + window.scrollY;
	}
	$effect(() => {
		(void headH, viewportW, width);
		measureTop();
	});
	let viewportW = $state(0);
	const scale = $derived(stageW ? stageW / scene.width : 1);
	const forestH = 140;
	const forest = $derived.by(() => {
		const wu = viewportW / scale;
		const from = scene.width / 2 - wu / 2;
		const trees = plantForest(scene, from, from + wu);
		// free space either side of the waterfront row
		const row0 = scene.houses.filter((h) => h.row === 0);
		const rowL = Math.min(...row0.map((h) => h.sx));
		const rowR = Math.max(...row0.map((h) => h.sx + h.w));
		const to = from + wu;
		// robin: on the tallest front tree on the left, near the houses
		const perch = trees
			.filter((t) => t.depth === 0 && t.x < rowL && t.x > rowL - 160)
			.sort((a, b) => b.h - a.h)[0];
		const bird = perch ? { x: perch.x, y: -perch.base - perch.h * 0.94 + 1 } : null;
		// wolf: in the right-hand trees, out past the snowman (at rowR + 28)
		const room = to - rowR;
		// ...and clear of the "How AI was used" link in the bottom-right corner (~165px wide
		// on screen, plus the wolf's half-width). It must also clear the snowman (at rowR + 28,
		// ~27 units to the tip of its stick arms; the wolf reaches ~13 to its left, + a gap),
		// so at least rowR + 72; if there's no room for that, no wolf.
		const linkEdge = viewportW > 640 ? to - 165 / scale - 22 : to;
		const wolfAt = Math.max(
			rowR + 72,
			Math.min(rowR + Math.min(105, Math.max(room / 2, room - 40)), linkEdge)
		);
		const wolfX = room > 50 && wolfAt <= linkEdge && wolfAt + 22 <= to ? wolfAt : null;
		// snowman: in front of the right-hand trees, close to the houses
		const snowmanX = to - rowR > 60 ? rowR + 28 : null;
		return { from, wu, trees, rowL, rowR, to, bird, wolfX, snowmanX };
	});
	// On hover over the right-hand trees, those near the wolf part to let it through.
	// Only the front trees are drawn over the wolf. The two nearest on each side part
	// together, far enough that the nearest one's lower branches (full width w) clear the
	// wolf: ~13 units to its left, ~22 to its right (the tail). Always at least a little nudge.
	const WOLF_LEFT = 13;
	const WOLF_RIGHT = 22;
	const wolfParting = $derived.by(() => {
		// shift per tree, by its index in forest.trees
		const shifts = forest.trees.map(() => 0);
		if (forest.wolfX == null) return shifts;
		const front = forest.trees.filter((t) => t.depth === 0);
		const sides = [
			{ dir: -1, reach: WOLF_LEFT, trees: front.filter((t) => t.x < forest.wolfX) },
			{ dir: 1, reach: WOLF_RIGHT, trees: front.filter((t) => t.x >= forest.wolfX) }
		];
		for (const { dir, reach, trees } of sides) {
			const near = trees
				.sort((a, b) => Math.abs(a.x - forest.wolfX) - Math.abs(b.x - forest.wolfX))
				.slice(0, 2);
			if (!near.length) continue;
			const clear = near[0].w / 2 + reach - Math.abs(near[0].x - forest.wolfX);
			const shift = dir * Math.max(8, clear);
			for (const t of near) shifts[forest.trees.indexOf(t)] = shift;
		}
		return shifts;
	});
	const treeShift = (t) => (forestHover === 'right' ? wolfParting[forest.trees.indexOf(t)] : 0);

	const themes = Object.entries(THEME_COLORS);

	// Page-load intro: the open houses wake up in calendar order (shutters open,
	// lights on), then the street lamps, string lights and decorated trees
	// flicker on, then today's wreath pops in. Only once per page load: coming
	// back from a day page shows the village already lit. Skipped with reduced
	// motion; never blocks hovering or clicking.
	let intro = $state(false);
	onMount(() => {
		if (introPlayed) return;
		introPlayed = true;
		if (!matchMedia('(prefers-reduced-motion: reduce)').matches) intro = true;
	});
	const INTRO_START = 400; // a short pause, then the first house wakes
	// one house at a time in calendar order, one floor at a time within each
	// house, speeding up as it goes (the last houses light ~3x faster than the
	// first), ~2.2s in all; today's house then bounces
	const introPlan = $derived.by(() => {
		const open = scene.houses.filter((h) => h.d.day <= shownDay).sort((a, b) => a.d.day - b.d.day);
		const pace = (i) => 1 - 0.65 * (open.length > 1 ? i / (open.length - 1) : 0);
		const units = open.reduce((n, h, i) => n + (h.floors + 1.5) * pace(i), 0);
		const base = Math.min(140, 2200 / Math.max(1, units));
		/** @type {Record<number, number>} */
		const wakeAt = {};
		/** @type {Record<number, number>} */
		const stepAt = {};
		let t = INTRO_START;
		open.forEach((h, i) => {
			const step = base * pace(i);
			wakeAt[h.d.day] = t;
			stepAt[h.d.day] = step;
			t += (h.floors + 1) * step + step / 2; // a short beat between houses
		});
		const last = open.at(-1);
		const bounceAt = last ? wakeAt[last.d.day] + (last.floors + 1) * stepAt[last.d.day] : 0;
		return { wakeAt, stepAt, bounceAt, end: Math.max(t, bounceAt + 300) };
	});
	const lampsAt = $derived(introPlan.end + 200);
	const wreathAt = $derived(lampsAt + 600);
	// a house's easter egg waits until the intro has lit it (all its floors)
	const lit = new SvelteSet();
	$effect(() => {
		if (!intro) return;
		untrack(() => lit.clear());
		const timers = scene.houses
			.filter((h) => introPlan.wakeAt[h.d.day] != null)
			.map((h) =>
				setTimeout(
					() => lit.add(h.d.day),
					introPlan.wakeAt[h.d.day] + (h.floors + 1) * introPlan.stepAt[h.d.day] + 160
				)
			);
		return () => timers.forEach(clearTimeout);
	});
	const awake = (day) => !intro || lit.has(day);
	// Coming to the front moves a house in the DOM, which restarts its CSS
	// animations: so a lit house drops its intro timings (its end state is the
	// normal look), and a house that has been in front skips the wreath's pop-in.
	const movedUp = new SvelteSet();
	$effect(() => {
		if (intro && frontDay != null) untrack(() => movedUp.add(frontDay));
	});
	// when everything has played, drop the intro classes (end states match the normal look)
	$effect(() => {
		if (!intro) return;
		const t = setTimeout(() => (intro = false), wreathAt + 900);
		return () => clearTimeout(t);
	});
</script>

<svelte:window
	bind:innerWidth={viewportW}
	onresize={measureTop}
	onpointerdown={(e) => {
		// touch: tapping anywhere but a house puts the woken house back to sleep
		if (e.pointerType === 'touch' && !(e.target instanceof Element && e.target.closest('.house')))
			hoverDay = null;
	}}
/>
<Weather {progress} />

<header class="head" bind:clientHeight={headH}>
	<div class="intro">
		<h1>An Advent Calendar of Good News</h1>
		<p class="lede">
			2026 was rough... Let's at least end it on a positive note. Each house is a piece of good news
			about our world. A new door opens every day until Christmas Eve.
		</p>
		<p class="how">
			<span class="mouse">Hover a house to wake it up, click it to open its story.</span>
			<span class="touch">Tap a house once to wake it up, tap again to open its story.</span>
			Look out for hidden surprises.
		</p>
	</div>
	<!-- right-hand column: date slider, then the colour key (stacked on desktop) -->
	<div class="side">
		{#if maxDay >= 2}
			<div class="when" bind:offsetHeight={whenH}>
				<DateSlider
					bind:value={() => shownDay, (v) => (viewDay = v >= maxDay ? null : v)}
					max={maxDay}
				/>
			</div>
		{/if}
		<div class="keys">
			<ul class="legend" aria-label="Colour key">
				{#each themes as [name, c] (name)}
					<li><span class="dot" style:background={c}></span>{name}</li>
				{/each}
			</ul>
			<Legend />
		</div>
	</div>
</header>

<div
	class="village"
	style:--top={`${villageTop}px`}
	bind:this={villageEl}
	style:--room={`${maxDay >= 2 ? whenH + 16 : 0}px`}
	bind:clientWidth={width}
>
	{#if width}
		<div
			class="stage"
			bind:clientWidth={stageW}
			style:--aspect={scene.width / scene.height}
			class:fit={profile !== 'phone'}
			class:waking={intro}
			class:finale
			style:--lamps-at={`${lampsAt}ms`}
		>
			<svg
				viewBox={`0 0 ${scene.width} ${scene.height}`}
				role="group"
				aria-label="Advent calendar: 24 houses stacked on a hillside, one per day"
			>
				<defs>
					<!-- dimming as SVG filters: iOS Safari ignores CSS brightness()/saturate()
					     on SVG elements, so locked houses looked lit there.
					     Same math as brightness(b) saturate(s), in sRGB like CSS. -->
					{#each [['dim-house', 0.32, 0.6], ['dim-prop', 0.4, 0.15], ['dim-bulb', 0.35, 0.5]] as [id, b, s] (id)}
						<filter {id} color-interpolation-filters="sRGB">
							<feComponentTransfer>
								<feFuncR type="linear" slope={b} />
								<feFuncG type="linear" slope={b} />
								<feFuncB type="linear" slope={b} />
							</feComponentTransfer>
							<feColorMatrix type="saturate" values={s} />
						</filter>
					{/each}
					<radialGradient id="window-glow">
						<stop offset="0" stop-color="#fbe0b8" stop-opacity="0.85" />
						<stop offset="0.45" stop-color="#e6aa68" stop-opacity="0.4" />
						<stop offset="1" stop-color="#e6aa68" stop-opacity="0" />
					</radialGradient>
					<pattern id="tex-courses" width="10" height="7" patternUnits="userSpaceOnUse">
						<path d="M0,6.5H10M5,0V3.5" stroke="#000" stroke-opacity="0.2" stroke-width="1.1" />
					</pattern>
					<pattern id="tex-dots" width="5" height="5" patternUnits="userSpaceOnUse">
						<circle cx="2.5" cy="2.5" r="1.1" fill="#000" fill-opacity="0.26" />
					</pattern>
					<pattern
						id="tex-hatch"
						width="5"
						height="5"
						patternUnits="userSpaceOnUse"
						patternTransform="rotate(45)"
					>
						<path d="M0,0V5" stroke="#000" stroke-opacity="0.2" stroke-width="1.1" />
					</pattern>
					<pattern id="tex-stipple" width="12" height="12" patternUnits="userSpaceOnUse">
						<g fill="#000" fill-opacity="0.26">
							<circle cx="1.5" cy="2" r="0.9" /><circle cx="7" cy="1" r="0.8" />
							<circle cx="10" cy="6" r="1" /><circle cx="4" cy="7.5" r="0.8" />
							<circle cx="8.5" cy="10.5" r="0.9" /><circle cx="2" cy="11" r="0.7" />
						</g>
					</pattern>
					<!-- cobblestones for the plazas between houses -->
					<pattern id="tex-cobble" width="12" height="8" patternUnits="userSpaceOnUse">
						<g fill="none" stroke="#000" stroke-opacity="0.12" stroke-width="0.7">
							<rect x="0.5" y="0.5" width="5" height="3" rx="1.2" />
							<rect x="6.5" y="0.5" width="5" height="3" rx="1.2" />
							<rect x="3.5" y="4.5" width="5" height="3" rx="1.2" />
							<rect x="-2.5" y="4.5" width="5" height="3" rx="1.2" />
							<rect x="9.5" y="4.5" width="5" height="3" rx="1.2" />
						</g>
					</pattern>
					<pattern id="slats" width="4" height="2.4" patternUnits="userSpaceOnUse">
						<path d="M0,2H4" stroke="#000" stroke-opacity="0.25" stroke-width="0.6" />
					</pattern>
				</defs>

				<!-- foundations under each house: the paved plazas seen between houses -->
				{#each scene.houses as h (h.d.door)}
					<rect
						x={h.sx}
						y={h.sy}
						width={h.w}
						height={scene.groundY - h.sy}
						class="rock"
						fill={hill}
					/>
					<rect
						x={h.sx}
						y={h.sy}
						width={h.w}
						height={scene.groundY - h.sy}
						fill="url(#tex-cobble)"
					/>
				{/each}

				<!-- footpath between neighbouring doors -->
				<path d={scenery.walk} class="path" stroke={pathColor} />

				<!-- snow settling on the flat ground between houses -->
				{#if snow > 0}
					{#each scenery.ledges as l, i (i)}
						<rect
							x={l.x0 - 1}
							y={l.y - 1 - 4 * snow}
							width={l.x1 - l.x0 + 2}
							height={2 + 4 * snow}
							rx={1 + 2 * snow}
							class="ground-snow"
						/>
					{/each}
				{/if}

				<!-- trees and village objects in the gaps between houses -->
				{#each scenery.props as p, i (i)}
					{#if p.kind === 'tree'}
						<Tree tree={{ ...p, sx: p.x, sy: p.y }} {progress} />
					{:else}
						<Prop prop={p} {snow} lit={p.day ? opened(p.day) : true} />
					{/if}
				{/each}

				<!-- strings of Christmas lights across the wider gaps -->
				{#each scenery.lights as l, i (i)}
					<path
						d={`M${l.x0},${l.y}Q${(l.x0 + l.x1) / 2},${l.y + l.sag * 2} ${l.x1},${l.y}`}
						class="wire"
					/>
					{#each bulbs(l) as [bx, by], j (j)}
						<circle
							cx={bx}
							cy={by}
							r="3.2"
							fill={LIGHTS[j % LIGHTS.length]}
							fill-opacity="0.25"
							class="glowing"
						/>
						<circle cx={bx} cy={by} r="1.5" fill={LIGHTS[j % LIGHTS.length]} class="glowing" />
					{/each}
				{/each}

				<!-- the higher a house sits on the hill, the further back it is drawn; carts
				     on the roads slot in just in front of the houses their road links -->
				{#each drawOrder as item (item.key)}
					{#if item.cart}
						<Prop prop={item.cart} {snow} />
					{:else}
						{@const h = item.house}
						<House
							house={h}
							{snow}
							decor={scenery.doorDecor[h.d.day]}
							roofTree={h.d.day === 23 ? roofTreeAt : null}
							poleAt={h.d.day === 23 ? poleAt : null}
							egg={HOUSE_EGGS[h.d.day] ?? null}
							hovered={hoverDay === h.d.day}
							hush={HUSHED_BY[h.d.day] != null && zoomDay === HUSHED_BY[h.d.day]}
							awake={awake(h.d.day)}
							zoom={zoomDay === h.d.day}
							front={frontDay === h.d.day}
							brownout={plays(LIGHTS_DAY) && h.d.day !== LIGHTS_DAY}
							finaleAt={finale ? finaleAt[h.d.day] : null}
							{finaleSide}
							shoe={h.d.day === 6}
							nopePreview={nopeDay === h.d.day}
							covered={coveredFor(h.d.day)}
							nopeUp={h.d.day === 24}
							onhover={(day) => (hoverDay = day)}
							unlocked={today ? isUnlocked(h.d, today) : false}
							wake={intro && !lit.has(h.d.day) ? (introPlan.wakeAt[h.d.day] ?? null) : null}
							floorStep={introPlan.stepAt[h.d.day] ?? 100}
							wreathAt={intro && !movedUp.has(h.d.day) ? wreathAt : null}
							chimneyAt={CHIMNEYS[h.d.day] ?? null}
							marguHere={forest.snowmanX == null}
							bounceAt={intro && !movedUp.has(h.d.day) && today && isToday(h.d, today)
								? introPlan.bounceAt
								: null}
							openable={realToday ? isUnlocked(h.d, realToday) : false}
							today={today ? isToday(h.d, today) : false}
							href={resolve('/day/[door]', { door: String(h.d.day) })}
							subject={subjects[h.d.day]}
						/>
					{/if}
				{/each}
			</svg>

			<!-- the finale's closing words, over the hill -->
			<div class="words" class:on={finale} style:--mid={`${hillMid}%`} aria-hidden="true">
				<div class="inner">
					<p class="merry">Merry Christmas</p>
					<p class="next">see you next year</p>
				</div>
			</div>
		</div>

		{#if stageW && viewportW}
			<!-- full-width strip of trees in the free space beside the waterfront row -->
			<svg
				class="forest"
				viewBox={`${forest.from} ${-forestH} ${forest.wu} ${forestH}`}
				style:height={`${forestH * scale}px`}
				aria-hidden="true"
			>
				<!-- back and middle trees, then the wolf, then the front trees so it peeks
				     out from between them; trees near the wolf part when it appears -->
				{#each forest.trees as t, i (i)}
					{#if t.depth > 0}
						<g class="shift" style:transform={`translateX(${treeShift(t)}px)`}>
							<Tree tree={{ ...t, sx: t.x, sy: -t.base }} {progress} />
						</g>
					{/if}
				{/each}
				{#if forest.wolfX != null}
					<Wolf x={forest.wolfX} visible={forestHover === 'right'} hat={decemberDay >= 20} />
				{/if}
				{#each forest.trees as t, i (i)}
					{#if t.depth === 0}
						<g class="shift" style:transform={`translateX(${treeShift(t)}px)`}>
							<Tree tree={{ ...t, sx: t.x, sy: -t.base }} {progress} />
						</g>
					{/if}
				{/each}
				{#if forest.snowmanX != null}
					<Snowman
						x={forest.snowmanX}
						day={decemberDay}
						popAt={intro ? lampsAt + 300 : null}
						margu={plays(KLAUS_DAY)}
					/>
				{/if}
				<!-- The Polar Express: a train chugs along the bottom of the screen -->
				<Train from={forest.from} to={forest.to} active={plays(POLAR_DAY)} />
				{#if forest.bird}
					<Bird x={forest.bird.x} y={forest.bird.y} away={forestHover === 'left'} />
				{/if}

				<!-- invisible hover areas over the trees on each side of the houses -->
				{#if forest.rowL - forest.from > 20}
					<rect
						x={forest.from}
						y={-forestH}
						width={forest.rowL - forest.from - 4}
						height={forestH}
						class="hit"
						role="presentation"
						onpointerenter={(e) => e.pointerType !== 'touch' && (forestHover = 'left')}
						onpointerleave={(e) => e.pointerType !== 'touch' && (forestHover = null)}
						onpointerdown={(e) => e.pointerType === 'touch' && tapForest('left')}
					/>
				{/if}
				{#if forest.to - forest.rowR > 20}
					<rect
						x={forest.rowR + 4}
						y={-forestH}
						width={forest.to - forest.rowR - 4}
						height={forestH}
						class="hit"
						role="presentation"
						onpointerenter={(e) => e.pointerType !== 'touch' && (forestHover = 'right')}
						onpointerleave={(e) => e.pointerType !== 'touch' && (forestHover = null)}
						onpointerdown={(e) => e.pointerType === 'touch' && tapForest('right')}
					/>
				{/if}
				<!-- snow settling on the ground -->
				{#if progress > 0.2}
					<rect
						x={forest.from}
						y={-6 * ((progress - 0.2) / 0.8)}
						width={forest.wu}
						height={6 * ((progress - 0.2) / 0.8)}
						class="ground-snow"
					/>
				{/if}
			</svg>
		{/if}
	{/if}
</div>

{#if maxDay >= 2}
	<!-- phone: keeps the bottom of the village clear of the fixed date slider -->
	<div class="slider-room" style:height={`${whenH + 16}px`} aria-hidden="true"></div>
{/if}

<style>
	/* fill the screen so the first row sits on the bottom edge */
	.village {
		position: relative;
		width: 100%;
		max-width: 72rem;
		margin: 0 auto;
		/* exactly the rest of the screen below wherever the village starts */
		min-height: calc(100svh - var(--top));
		display: flex;
		flex-direction: column;
	}
	.stage {
		position: relative;
		width: 100%;
		margin: auto auto 0;
	}
	/* on tablet/desktop, fit the whole hill in the viewport */
	.stage.fit {
		max-width: min(1200px, calc((100svh - var(--top) - 4px) * var(--aspect)));
	}
	svg {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}
	.forest {
		position: absolute;
		bottom: 0;
		left: 50%;
		width: 100vw;
		transform: translateX(-50%);
		pointer-events: none;
		overflow: visible; /* let the robin fly up over the page */
	}
	.hit {
		fill: transparent;
		pointer-events: all;
	}
	.shift {
		transition: transform 600ms ease;
	}
	/* the finale (house 24): the string lights go out with the houses, then come
	   back twinkling once the wave of light has passed... */
	.finale :global(.glowing) {
		animation:
			lights-off 0.5s ease-in 5.6s forwards,
			twinkle 0.5s ease-in-out 8.2s infinite alternate;
	}
	@keyframes lights-off {
		to {
			opacity: 0.1;
		}
	}
	@keyframes twinkle {
		from {
			opacity: 1;
		}
		to {
			opacity: 0.45;
		}
	}
	/* ...and the closing words rise in, large, over the hill */
	.words {
		position: absolute;
		left: var(--mid);
		width: 0;
		top: 34%;
		display: flex;
		flex-direction: column;
		align-items: center;
		white-space: nowrap;
		text-align: center;
		pointer-events: none;
		opacity: 0;
		color: #ffe9a8;
		font-family: var(--font-body);
		text-shadow:
			0 2px 4px rgba(14, 18, 36, 0.9),
			0 0 18px rgba(14, 18, 36, 0.8),
			0 0 30px rgba(255, 209, 102, 0.45);
	}
	/* a soft dark night-sky plate behind the words, so they read over the lit houses */
	.words .inner {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
	}
	.words .inner::before {
		content: '';
		position: absolute;
		inset: -0.6em -1.4em;
		z-index: -1;
		background: radial-gradient(
			closest-side,
			rgba(12, 16, 34, 0.88),
			rgba(12, 16, 34, 0.7) 55%,
			rgba(12, 16, 34, 0)
		);
		filter: blur(6px);
	}
	.words p {
		margin: 0;
		line-height: 1.05;
	}
	.merry {
		font-family: var(--font-script);
		font-style: italic;
		font-weight: 400;
		font-size: clamp(2.6rem, 9.5vw, 6.5rem);
		line-height: 1.2;
	}
	.words .next {
		margin-top: 0.1em;
		font-size: clamp(1.5rem, 3.8vw, 2.6rem);
		font-weight: 300;
	}
	.words.on {
		animation: words 1.4s ease-out 8.6s forwards;
	}
	@keyframes words {
		from {
			opacity: 0;
			transform: translateY(16px) scale(0.96);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.finale :global(.glowing) {
			animation: none;
		}
		.words.on {
			animation: none;
			opacity: 1;
		}
	}
	/* page-load intro: lamps, string lights and decorated trees flicker on */
	.waking :global(.glowing) {
		animation: flicker-on 900ms linear var(--lamps-at) backwards;
	}
	@keyframes flicker-on {
		0% {
			opacity: 0;
		}
		20% {
			opacity: 0.9;
		}
		30% {
			opacity: 0.1;
		}
		50% {
			opacity: 1;
		}
		60% {
			opacity: 0.3;
		}
		100% {
			opacity: 1;
		}
	}
	.ground-snow {
		fill: #f4f7fb;
	}
	.wire {
		fill: none;
		stroke: #2a2a30;
		stroke-width: 0.6;
	}
	.path {
		fill: none;
		stroke-width: 9;
		stroke-linejoin: round;
		stroke-linecap: round;
	}
	.rock {
		stroke: rgb(0 0 0 / 0.12);
		stroke-width: 1;
	}

	.dot {
		display: inline-block;
		width: 10px;
		height: 10px;
		border-radius: 50%;
		border: 1px solid rgb(0 0 0 / 0.15);
	}

	.legend {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 8px 16px;
		margin: 0;
		padding: 0;
		list-style: none;
		font-family: var(--font-secondary);
		font-size: 13px;
		color: #f3efe6;
	}
	/* title, intro and instructions on the sky; the date slider to their right */
	.head {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(240px, 320px);
		grid-template-areas:
			'intro when'
			'keys keys';
		gap: 12px 32px;
		margin: 12px auto 12px;
		color: #f3efe6;
		max-width: 1600px;
		/* above the village: on desktop the colour key floats down over it */
		position: relative;
		z-index: 2;
	}
	.intro {
		grid-area: intro;
	}
	.when {
		grid-area: when;
		align-self: start;
		padding: 10px 12px 8px;
		border: 1px solid rgb(243 239 230 / 0.15);
		border-radius: 12px;
		background: rgb(15 31 56 / 0.55);
		backdrop-filter: blur(4px);
	}
	.side {
		display: contents;
	}
	.keys {
		grid-area: keys;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 8px 20px;
	}
	/* desktop: the colour key runs down the right side, under the date slider,
	   floating over the sky so it doesn't push the village down */
	@media (min-width: 1024px) {
		.head {
			grid-template-areas: 'intro side';
		}
		.side {
			display: block;
			grid-area: side;
			position: relative;
		}
		.keys {
			position: absolute;
			top: 100%;
			left: 0;
			margin-top: 14px;
			flex-direction: column;
			align-items: flex-start;
			gap: 10px;
		}
		.keys .legend {
			flex-direction: column;
			gap: 8px;
		}
	}
	h1 {
		margin: 5px 0 12px;
		font-weight: 800;
		line-height: 1.1;
	}
	.lede,
	.how {
		max-width: 700px;
		margin: 0 0 10px;
		line-height: 1.6;
	}
	.lede {
		font-size: 16px;
	}
	.how {
		font-size: 13px;
		opacity: 0.7;
		font-family: var(--font-secondary);
	}
	.touch {
		display: none;
	}
	@media (hover: none) {
		.mouse {
			display: none;
		}
		.touch {
			display: inline;
		}
	}
	/* phone: everything stacks, and the date slider sticks to the bottom of the screen */
	.slider-room {
		display: none;
	}
	@media (max-width: 640px) {
		.slider-room {
			display: block;
		}
		/* the village ends above the fixed date slider, so the front row isn't hidden */
		.village {
			min-height: calc(100svh - var(--top) - var(--room));
		}
		.head {
			grid-template-columns: 1fr;
			grid-template-areas:
				'intro'
				'keys';
		}
		.when {
			position: fixed;
			z-index: 10;
			left: 8px;
			right: 8px;
			bottom: 8px;
		}
	}
	.legend li {
		display: flex;
		align-items: center;
		gap: 6px;
	}
</style>
