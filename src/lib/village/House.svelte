<svelte:options namespace="svg" />

<script>
	import { G, THEME_COLORS, WINDOW, WALL, flowerLevel } from './encoding.js';
	import Tree from './Tree.svelte';
	import Prop from './Prop.svelte';
	import Simpsons from './eggs/Simpsons.svelte';
	import NotYet from './eggs/NotYet.svelte';
	import PizzaCar from './eggs/PizzaCar.svelte';
	import WetBandits from './eggs/WetBandits.svelte';
	import Nutcracker from './eggs/Nutcracker.svelte';
	import MaryPoppins from './eggs/MaryPoppins.svelte';
	import MiracleOn34th from './eggs/MiracleOn34th.svelte';
	import LightShow from './eggs/LightShow.svelte';
	import ChristmasVacation from './eggs/ChristmasVacation.svelte';
	import PolarExpress from './eggs/PolarExpress.svelte';
	import Grinch from './eggs/Grinch.svelte';
	import Gremlins from './eggs/Gremlins.svelte';
	import Elf from './eggs/Elf.svelte';
	import Festivus from './eggs/Festivus.svelte';
	import Nightmare from './eggs/Nightmare.svelte';
	import DieHard from './eggs/DieHard.svelte';
	import LoveActually from './eggs/LoveActually.svelte';
	import MrBean from './eggs/MrBean.svelte';
	import BeanMini from './eggs/BeanMini.svelte';
	import LoveWindows from './eggs/LoveWindows.svelte';
	import Friends from './eggs/Friends.svelte';
	import SantaClause from './eggs/SantaClause.svelte';
	import Klaus from './eggs/Klaus.svelte';
	import Garfield from './eggs/Garfield.svelte';
	import ChristmasCarol from './eggs/ChristmasCarol.svelte';
	import Rudolph from './eggs/Rudolph.svelte';
	import EdwardScissorhands from './eggs/EdwardScissorhands.svelte';
	import PigeonLady from './eggs/PigeonLady.svelte';
	import CharlieBrown from './eggs/CharlieBrown.svelte';
	import ElfBuddy from './eggs/ElfBuddy.svelte';

	/** @type {{ house: any, snow?: number, decor?: {tree?: number, lamp?: number}, roofTree?: number | null, poleAt?: number | null, egg?: string | null, hovered?: boolean, hush?: boolean, awake?: boolean, zoom?: boolean, front?: boolean,brownout?: boolean, finaleAt?: number | null, finaleSide?: number, onhover?: (day: number | null) => void, shoe?: boolean, nopePreview?: boolean, covered?: (x: number, y: number) => boolean, nopeUp?: boolean, subject?: string, unlocked: boolean, openable?: boolean, wake?: number | null, floorStep?: number, wreathAt?: number | null, bounceAt?: number | null, chimneyAt?: number | null, marguHere?: boolean, today: boolean, href: string }} */
	let {
		house,
		snow = 0,
		decor = {},
		roofTree = null,
		poleAt = 0.5, // the Festivus pole on the roof, at this fraction of the width
		egg = null, // easter egg on this house: car, nutcracker, poppins, miracle, lights, polar, grinch, gremlins, elf, festivus, nightmare, diehard, love, bean, friends, santaclause, klaus, garfield, simpsons
		hovered = false,
		hush = false, // a neighbour's egg is playing: this house's egg steps back
		awake = true, // false while the page-load intro hasn't lit this house yet: its egg waits
		zoom = false, // its easter egg is playing: the house grows
		front = false, // drawn in front of the others (while growing, grown or shrinking)
		onhover,
		shoe = false, // St Nicholas: a boot on the windowsill, filled with treats once open
		nopePreview = false, // dev: show the "Not yet!" hand without clicking
		covered = () => false, // is a scene point hidden behind a house in front?
		nopeUp = false, // "Not yet!" lady at the first upper floor window instead
		brownout = false, // the light-show house next door is draining the power: windows flicker
		finaleAt = null, // the finale on house 24: this house lights up brighter after this many seconds
		finaleSide = 1, // ...and which side of house 24 its star shines
		subject = undefined, // the door's subject, once released (sent by the server)
		unlocked, // looks open (at the date shown)
		wake = null, // page-load intro: ms before this house's ground floor lights up
		floorStep = 100, // page-load intro: ms between one floor lighting up and the next
		wreathAt = null, // page-load intro: ms before today's wreath pops in
		bounceAt = null, // page-load intro: ms before today's house bounces
		chimneyAt = null, // a brick chimney on the roof, at this fraction of the width
		marguHere = false, // Klaus: no snowman on screen, so Márgu comes to the window instead
		openable = unlocked, // really open today, so it can be clicked even when the village shows an earlier date
		today,
		href
	} = $props();

	// the easter egg plays on hover, but only once the house is lit
	const play = $derived(hovered && awake);

	const d = $derived(house.d);
	const w = $derived(house.w);
	const wallH = $derived(house.wallH);
	const roof = $derived(house.roof);
	const color = $derived(THEME_COLORS[d.theme] ?? '#ddd');
	const shape = $derived(WINDOW[d.measure] ?? 'square');
	const texture = $derived(WALL[d.certainty]);
	const flowers = $derived(flowerLevel(d.change));

	// window size per shape
	const WIN = { square: [12, 13], tall: [11, 19], arched: [12, 19], round: [14, 14] };
	const win = $derived(WIN[shape]);

	const perFloor = $derived(w >= 90 ? 3 : 2);
	const cols = $derived(Array.from({ length: perFloor }, (_, k) => (w * (k + 1)) / (perFloor + 1)));

	// upper floor window rows, floor 1 = just above ground
	const floorsY = $derived(
		Array.from({ length: house.floors }, (_, i) => -(G.ground + (i + 0.5) * G.floor))
	);
	// ground floor: windows either side of the door
	const groundWins = $derived([w * 0.2, w * 0.8]);
	const groundY = -24;

	function windowPath(s, cx, cy) {
		const [ww, wh] = WIN[s];
		const x = cx - ww / 2;
		const y = cy - wh / 2;
		if (s === 'round') {
			const r = ww / 2;
			return `M${cx - r},${cy}a${r},${r} 0 1,0 ${2 * r},0a${r},${r} 0 1,0 ${-2 * r},0Z`;
		}
		if (s === 'arched') {
			const r = ww / 2;
			return `M${x},${y + wh}V${y + r}a${r},${r} 0 0,1 ${ww},0V${y + wh}Z`;
		}
		return `M${x},${y}h${ww}v${wh}h${-ww}Z`;
	}

	function roofPath(r) {
		const top = -wallH;
		if (r.shape === 'pointy') return `M-4,${top}L${w / 2},${top - r.h}L${w + 4},${top}Z`;
		if (r.shape === 'arch') return `M0,${top}A${w / 2},${r.h} 0 0,1 ${w},${top}Z`;
		return `M0,${top}h${w}v${-r.h}h${-w}Z`; // flat parapet
	}

	// which windows get a flower box
	function hasBox(floorIdx, colIdx) {
		if (flowers === 0) return false;
		if (flowers === 3) return true;
		if (floorIdx !== 0) return false;
		if (flowers === 2) return true;
		return colIdx === Math.floor(perFloor / 2);
	}

	// Deterministic per-door pseudo-random numbers in [0, 1)
	const hash = (n) => (((n * 2654435761) >>> 0) % 1000) / 1000;
	const rnd = (k) => {
		const s = Math.sin(d.day * 127.1 + k * 311.7) * 43758.5453;
		return s - Math.floor(s);
	};

	// Snow on the roof. Each house starts collecting a little earlier or later
	// and at its own rate, so neighbouring roofs don't match.
	const houseSnow = $derived(
		Math.min(1, Math.max(0, (snow - (rnd(1) - 0.5) * 0.3) * (0.7 + rnd(2) * 0.6)))
	);

	/** Top surface of the roof at local x (same shapes as roofPath). */
	function roofTopAt(x) {
		const top = -wallH;
		if (roof.shape === 'flat') return top - roof.h;
		if (roof.shape === 'pointy') {
			const reach = w / 2 + 4;
			return top - roof.h * Math.max(0, 1 - Math.abs(x - w / 2) / reach);
		}
		const t = (x - w / 2) / (w / 2);
		return top - roof.h * Math.sqrt(Math.max(0, 1 - t * t));
	}

	// Lumpy layer: thickness varies along the roof and thins towards the eaves
	const roofSnow = $derived.by(() => {
		const t = 1.5 + 6 * houseSnow;
		const [x0, x1] =
			roof.shape === 'pointy' ? [-4, w + 4] : roof.shape === 'flat' ? [-2, w + 2] : [0, w];
		const n = Math.max(6, Math.round((x1 - x0) / 7));
		const xs = Array.from({ length: n + 1 }, (_, i) => x0 + ((x1 - x0) * i) / n);
		if (roof.shape === 'pointy' && !xs.includes(w / 2)) xs.push(w / 2);
		xs.sort((a, b) => a - b);

		const upper = xs.map((x, i) => {
			const u = (x - x0) / (x1 - x0);
			const taper = 0.35 + 0.65 * Math.sin(Math.PI * u); // thinner at the ends
			const lump = 0.55 + rnd(10 + i) * 0.9;
			return [x, roofTopAt(x) - t * taper * lump];
		});
		// smooth through midpoints so the lumps read as soft drifts
		let p = `M${x0},${roofTopAt(x0)}L${upper[0][0]},${upper[0][1]}`;
		for (let i = 1; i < upper.length - 1; i++) {
			const [x, y] = upper[i];
			const [nx, ny] = upper[i + 1];
			p += `Q${x},${y} ${(x + nx) / 2},${(y + ny) / 2}`;
		}
		p += `L${upper.at(-1)[0]},${upper.at(-1)[1]}`;
		// back along the roof surface
		for (let i = xs.length - 1; i >= 0; i--) p += `L${xs[i]},${roofTopAt(xs[i])}`;
		return `${p}Z`;
	});

	// About half the houses get a bush beside the door (fixed per door)
	const bush = $derived.by(() => {
		if (hash(d.day * 3 + 1) > 0.55) return null;
		const side = hash(d.day * 7 + 2) < 0.5 ? -1 : 1;
		if (side === Math.sign(decor.tree ?? 0) || side === Math.sign(decor.lamp ?? 0)) return null; // side taken
		const r = 5 + hash(d.day * 11 + 3) * 2;
		return { x: w / 2 + side * (13 + r * 1.3), r };
	});

	// Which side of the door is free (no bush, tree or lamp): 1 right, -1 left
	const freeSide = $derived.by(() => {
		const taken = [
			bush ? Math.sign(bush.x - w / 2) : 0,
			Math.sign(decor.tree ?? 0),
			Math.sign(decor.lamp ?? 0)
		];
		return taken.includes(1) && !taken.includes(-1) ? -1 : 1;
	});

	// Easter egg (Christmas Vacation): strands of bulbs all over the house
	const lightStrands = $derived.by(() => {
		if (egg !== 'lights') return [];
		const strand = (pts) => ({
			d: pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(''),
			bulbs: pts
		});
		const along = (x0, x1, step) => {
			const n = Math.max(2, Math.round((x1 - x0) / step));
			return Array.from({ length: n + 1 }, (_, i) => x0 + ((x1 - x0) * i) / n);
		};
		const [rx0, rx1] = roof.shape === 'pointy' ? [-3, w + 3] : [0.5, w - 0.5];
		const out = [
			strand(along(rx0, rx1, 3.2).map((x) => [x, roofTopAt(x) + 0.6])),
			// a second, sagging row just under the eaves
			strand(along(1, w - 1, 3.4).map((x) => [x, -wallH + 3 + 1.6 * Math.abs(Math.sin(x / 9))]))
		];
		// down both corners, and drapes between the window columns
		const drapes = cols.slice(0, -1).map((cx, i) => (cx + cols[i + 1]) / 2);
		for (const x of [1.4, w - 1.4, ...drapes])
			out.push(strand(along(-wallH + 5, -3, 3.6).map((y) => [x, y])));
		// every window outlined
		const [ww, wh] = win;
		const frame = (cx, cy) => {
			const l = cx - ww / 2 - 2.2;
			const r = cx + ww / 2 + 2.2;
			const t = cy - wh / 2 - 2.2;
			const b = cy + wh / 2;
			return [
				...along(b, t, 3.2).map((y) => [l, y]),
				...along(l, r, 3.2)
					.slice(1)
					.map((x) => [x, t]),
				...along(t, b, 3.2)
					.slice(1)
					.map((y) => [r, y])
			];
		};
		for (const cy of floorsY) for (const cx of cols) out.push(strand(frame(cx, cy)));
		for (const cx of groundWins) out.push(strand(frame(cx, groundY)));
		// swags across each floor line
		for (let k = 0; k <= house.floors; k++) {
			const yb = -G.ground - k * G.floor + (k === 0 ? 3 : 2);
			const swags = Math.max(2, Math.round(w / 26));
			out.push(
				strand(
					along(3, w - 3, 3).map((x) => [
						x,
						yb + 3.2 * Math.abs(Math.sin((Math.PI * swags * (x - 3)) / (w - 6)))
					])
				)
			);
		}
		return out;
	});

	// Easter egg (the Grinch): the first-floor window nearest above the door
	const grinchWin = $derived.by(() => {
		const cx = cols.reduce((a, b) => (Math.abs(b - w / 2) < Math.abs(a - w / 2) ? b : a));
		return { cx, cy: floorsY[0], side: cx <= w / 2 ? 1 : -1 };
	});

	// Easter egg (Gremlins): the windows they pop up in, the cute one first
	const gremlinWins = $derived.by(() => {
		if (egg !== 'gremlins') return [];
		const mid = Math.floor(perFloor / 2);
		const upper = floorsY.flatMap((cy) => cols.map((cx) => [cx, cy]));
		const first = [cols[mid], floorsY[0]];
		const rest = [
			...upper.filter(([x, y]) => x !== first[0] || y !== first[1]),
			...groundWins.map((x) => [x, groundY])
		];
		return [first, ...rest.slice(0, 5)].map(([cx, cy]) => ({
			cx,
			cy,
			clip: windowPath(shape, cx, cy)
		}));
	});

	// Easter egg (Die Hard): a hose reel on the roof; he swings off the right-hand
	// corner (over the neighbour drawn underneath) into a window one floor below the top
	const dieHard = $derived.by(() => {
		if (egg !== 'diehard') return null;
		const lift = houseSnow > 0 ? 1 + 3 * houseSnow : 0;
		const at = (x) => ({ x, y: roofTopAt(x) - lift });
		const cx = cols.at(-1);
		const cy = floorsY[Math.max(0, house.floors - 2)];
		return {
			reel: at(w * 0.2),
			pivot: { x: w + 1, y: roofTopAt(w) - lift },
			stand: at(w - 11),
			win: { cx, cy, ww: win[0], wh: win[1] },
			glass: windowPath(shape, cx, cy)
		};
	});

	// A brick chimney on the roof (the roof covers its foot)
	const chimney = $derived.by(() => {
		if (chimneyAt == null) return null;
		const x = w * chimneyAt;
		const cw = 9;
		const [a, b] = [roofTopAt(x - cw / 2), roofTopAt(x + cw / 2)];
		return { x, w: cw, top: Math.min(a, b) - 10, bottom: Math.max(a, b) + 1 };
	});

	// Easter egg (Klaus): a mailbox on the wall left of the top floor (always
	// there), Jesper at the top-right window, a toy down the chimney
	const klaus = $derived.by(() => {
		if (egg !== 'klaus' || !chimney) return null;
		const lift = houseSnow > 0 ? 1 + 3 * houseSnow : 0;
		return {
			box: { x: (cols[0] - win[0] - 1) / 2, y: floorsY.at(-1) },
			sky: roofTopAt(w / 2) - lift,
			jesper: { cx: cols.at(-1), cy: floorsY.at(-1), wh: win[1] },
			margu: { cx: cols[0], cy: floorsY.at(-1), wh: win[1] }
		};
	});

	// Easter egg (A Garfield Christmas): Garfield naps on the left of the roof (clear of
	// the chimney), tilted to its slope; Odie leans out of the top-left window
	const garfield = $derived.by(() => {
		if (egg !== 'garfield') return null;
		const lift = houseSnow > 0 ? 1 + 3 * houseSnow : 0;
		const x = w * 0.36;
		const slope = (roofTopAt(x + 1) - roofTopAt(x - 1)) / 2;
		return {
			garf: { x, y: roofTopAt(x) - lift + 0.6, angle: (Math.atan(slope) * 180) / Math.PI },
			odie: { cx: cols[0], cy: floorsY.at(-1), wh: win[1] }
		};
	});

	// Where the "Not yet!" lady appears: at the door, or (when houses in front hide
	// the door, and always on house 24) at a window one floor up
	const nopeSpot = $derived.by(() => {
		if (nopeUp)
			return { cx: cols[Math.floor(perFloor / 2)], cy: floorsY[0], ww: win[0], wh: win[1] };
		const at = (x, y) => covered(house.sx + x, house.sy + y);
		const doorPts = [-6, 0, 6].flatMap((dx) => [-6, -14, -22].map((dy) => [w / 2 + dx, dy]));
		if (doorPts.filter(([x, y]) => at(x, y)).length < 5) return null; // door is fine
		// door hidden: she comes up one floor, to the first upper floor (middle window
		// first); higher floors only if those windows are hidden too
		const mid = Math.floor(perFloor / 2);
		const byMiddle = [...cols.keys()].sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid));
		const wins = floorsY.flatMap((cy) => byMiddle.map((i) => [cols[i], cy]));
		const visible = (cx, cy) =>
			!at(cx, cy) && !at(cx, cy - 12) && !at(cx - win[0], cy) && !at(cx + win[0], cy);
		const [cx, cy] = wins.find(([x, y]) => visible(x, y)) ?? wins[0];
		return { cx, cy, ww: win[0], wh: win[1] };
	});

	// Locked house clicked or tapped: an old lady comes out, "Not yet!"
	let nope = $state(false);
	let nopeTimer;
	// Touch: the first tap wakes the house up (lift + easter egg), a second tap
	// on the same house opens the day's page. `armed` is read at pointerdown,
	// before the tap's focus event marks the house as hovered.
	let el = $state();
	// when the house last came to the front or went back (moved in the DOM)
	let movedAt = -Infinity;
	$effect.pre(() => {
		void front;
		movedAt = performance.now();
	});
	// grow a couple of frames after coming to the front: a node moved in the DOM
	// skips its CSS transition, so it would jump to full size
	let grown = $state(false);
	$effect(() => {
		if (!zoom) return void (grown = false);
		let raf = requestAnimationFrame(() => (raf = requestAnimationFrame(() => (grown = true))));
		return () => cancelAnimationFrame(raf);
	});
	let pointer = 'mouse';
	let armed = false;
	function handleClick(e) {
		if (!openable) {
			nope = true;
			clearTimeout(nopeTimer);
			nopeTimer = setTimeout(() => (nope = false), 4300); // NotYet runs 4.2s
			return;
		}
		if (pointer === 'touch' && !armed) {
			e.preventDefault();
			onhover?.(d.day);
		}
	}

	const label = $derived(
		openable
			? `December ${d.day}: ${subject ?? 'open'}`
			: `December ${d.day}: opens on December ${d.day}`
	);
</script>

{#snippet windowAt(cx, cy, boxed, level)}
	{@const [ww, wh] = win}
	{#if unlocked}
		<!-- warm light spilling out onto the wall -->
		<ellipse
			{cx}
			{cy}
			rx={ww * 1.7}
			ry={wh * 1.3}
			fill="url(#window-glow)"
			class="spill"
			style:--lit={`${(wake ?? 0) + level * floorStep}ms`}
		/>
		<!-- open shutters swung to each side -->
		<rect
			x={cx - ww / 2 - ww / 2 - 1}
			y={cy - wh / 2}
			width={ww / 2}
			height={wh}
			class="shutter side"
		/>
		<rect x={cx + ww / 2 + 1} y={cy - wh / 2} width={ww / 2} height={wh} class="shutter side" />
		<path
			d={windowPath(shape, cx, cy)}
			class="glass"
			style:--lit={`${(wake ?? 0) + level * floorStep}ms`}
		/>
	{:else}
		<path d={windowPath(shape, cx, cy)} class="shutter" />
		<path d={windowPath(shape, cx, cy)} fill="url(#slats)" />
	{/if}
	{#if boxed}
		<rect x={cx - 9} y={cy + wh / 2 + 0.5} width="18" height="4" rx="1" class="box" />
		{#each [-6, -2, 2, 6] as fx, k (k)}
			<circle cx={cx + fx} cy={cy + wh / 2} r="2" class={`fl fl${k % 3}`} />
		{/each}
	{/if}
{/snippet}

<!-- snow on shutters, window tops and flower boxes (drawn outside the darkening) -->
{#snippet windowSnow(cx, cy, boxed)}
	{@const [ww, wh] = win}
	{@const t = 0.6 + 1.6 * houseSnow}
	{#if unlocked}
		<rect
			x={cx - ww - 1.4}
			y={cy - wh / 2 - t}
			width={ww / 2 + 0.8}
			height={t + 0.4}
			rx={t / 2}
			class="snow side"
		/>
		<rect
			x={cx + ww / 2 + 0.6}
			y={cy - wh / 2 - t}
			width={ww / 2 + 0.8}
			height={t + 0.4}
			rx={t / 2}
			class="snow side"
		/>
	{:else}
		<rect
			x={cx - ww / 2 - 0.6}
			y={cy - (shape === 'round' || shape === 'arched' ? wh / 2 - ww * 0.12 : wh / 2) - t}
			width={ww + 1.2}
			height={t + 0.4}
			rx={t / 2}
			class="snow"
		/>
	{/if}
	{#if boxed}
		{#each [-6, -2, 2, 6] as fx, k (k)}
			<ellipse
				cx={cx + fx}
				cy={cy + wh / 2 - 1.6}
				rx="1.9"
				ry={0.4 + 0.8 * houseSnow}
				class="snow"
			/>
		{/each}
	{/if}
{/snippet}

<svelte:element
	this={openable ? 'a' : 'g'}
	href={openable ? href : undefined}
	class="house"
	class:unlocked
	class:openable
	class:waking={wake != null && unlocked}
	style:--wake={`${wake ?? 0}ms`}
	style:--step={`${floorStep}ms`}
	style:--floors={house.floors + 1}
	class:hovered
	class:locked={!unlocked}
	role={openable ? 'link' : 'img'}
	aria-label={label}
	tabindex="0"
	transform={`translate(${house.sx},${house.sy}) rotate(${house.tilt ?? 0},${house.w / 2},0)`}
	onpointerdown={(e) => {
		pointer = e.pointerType;
		armed = hovered;
	}}
	onpointerenter={(e) => e.pointerType !== 'touch' && onhover?.(d.day)}
	onpointerleave={(e) => e.pointerType !== 'touch' && onhover?.(null)}
	onclick={handleClick}
	bind:this={el}
	onfocus={() => onhover?.(d.day)}
	onblur={(e) => {
		// coming to the front moves the house in the DOM, which drops its focus
		// (the blur fires mid-move, so check once the move is done): take it back.
		// But not when focus went to another house (tapped or tabbed to): it then
		// comes to the front and this one goes back, and taking focus back would
		// make the two swap back and forth
		const toOther = e.relatedTarget != null;
		setTimeout(() => {
			const dropped = !document.activeElement || document.activeElement === document.body;
			if (!toOther && dropped && performance.now() - movedAt < 250 && el?.isConnected)
				el.focus({ preventScroll: true });
			// let go of the hover, unless another house has already taken it
			else if (document.activeElement !== el && hovered) onhover?.(null);
		});
	}}
>
	<!-- page-load intro: today's house bounces once its lights are all on -->
	<g
		class="bounce"
		class:intro={bounceAt != null}
		style:--bounce-at={`${bounceAt ?? 0}ms`}
		style:transform-origin={`${house.w / 2}px 0px`}
	>
		<g class="body" class:zoom={grown} style:transform-origin={`${house.w / 2}px 0px`}>
			<!-- darkened until the house opens; the number plaque stays readable -->
			<g
				class="paint"
				class:brownout
				class:finale={finaleAt != null}
				style:--fin={finaleAt != null ? `${finaleAt}s` : null}
			>
				{#if chimney}
					<!-- a brick chimney: the roof covers its foot -->
					{@const c = chimney}
					<rect x={c.x - c.w / 2} y={c.top} width={c.w} height={c.bottom - c.top} class="chimney" />
					<path
						d={`M${c.x - c.w / 2},${c.top + 4}h${c.w}M${c.x - c.w / 2},${c.top + 7}h${c.w}M${c.x},${c.top + 1.5}v2.5M${c.x - 2},${c.top + 4}v3M${c.x + 2.4},${c.top + 4}v3`}
						class="mortar"
					/>
					<rect
						x={c.x - c.w / 2 - 1}
						y={c.top - 1.6}
						width={c.w + 2}
						height="2.2"
						class="chimney-cap"
					/>
				{/if}
				<!-- roof behind wall so the parapet/cornice reads on top -->
				<path d={roofPath(roof)} class={`roof roof-${roof.shape}`} style:--wall={color} />

				<!-- wall -->
				<rect x="0" y={-wallH} width={w} height={wallH} fill={color} />
				{#if texture}
					<rect x="0" y={-wallH} width={w} height={wallH} fill={`url(#tex-${texture})`} />
				{/if}
				<!-- soft side shading -->
				<rect x={w - 5} y={-wallH} width="5" height={wallH} fill="#000" opacity="0.07" />
				{#if roof.shape === 'flat'}
					<rect x="-2" y={-wallH - 2} width={w + 4} height="3" class="cornice" />
				{/if}
				<!-- ground floor string course -->
				<rect x="0" y={-G.ground - 1} width={w} height="2" fill="#000" opacity="0.08" />

				<!-- upper floors -->
				{#each floorsY as cy, fi (fi)}
					{#each cols as cx, ci (ci)}
						{@render windowAt(cx, cy, hasBox(fi, ci), fi + 1)}
					{/each}
				{/each}

				{#if klaus}
					<!-- the mailbox on the wall (Klaus): its flap bursts open on hover -->
					<g transform={`translate(${klaus.box.x},${klaus.box.y})`}>
						<rect x="-4" y="-5" width="8" height="10" rx="1.4" class="mailbox" />
						<rect x="-3" y="-3.7" width="6" height="1.4" rx="0.5" class="mailbox-flap" />
						<circle cx="0" cy="1.6" r="1.2" class="mailbox-horn" />
					</g>
				{/if}

				<!-- ground floor -->
				{#each groundWins as cx, gi (gi)}
					{@render windowAt(cx, groundY, false, 0)}
				{/each}

				{#if egg === 'car' && unlocked}
					<!-- easter egg (Home Alone): the burglars creep past the first-floor windows -->
					<WetBandits
						wins={cols}
						cy={floorsY[0]}
						ww={win[0]}
						wh={win[1]}
						glass={cols.map((cx) => windowPath(shape, cx, floorsY[0]))}
						active={play}
					/>
				{/if}

				{#if egg === 'gremlins' && unlocked}
					<!-- easter egg (Gremlins): creatures pop up in the windows -->
					<Gremlins wins={gremlinWins} wh={win[1]} active={play} />
				{/if}

				{#if egg === 'grinch'}
					<!-- easter egg (the Grinch): a furry green arm snatches presents off the ledge -->
					<g transform={`translate(${grinchWin.cx},${grinchWin.cy + win[1] / 2})`}>
						<Grinch
							active={play && unlocked}
							side={grinchWin.side}
							win={windowPath(shape, 0, -win[1] / 2)}
							ww={win[0]}
						/>
					</g>
				{/if}

				{#if egg === 'festivus'}
					<!-- easter egg (Seinfeld): a Festivus pole and the Airing of Grievances -->
					<Festivus
						pole={{
							x: w * (poleAt ?? 0.5),
							y: roofTopAt(w * (poleAt ?? 0.5)) - (houseSnow > 0 ? 1 + 3 * houseSnow : 0)
						}}
						win={{ cx: cols[Math.floor(perFloor / 2)], cy: floorsY[0], ww: win[0], wh: win[1] }}
						son={cols.at(-1)}
						active={play && unlocked}
					/>
				{/if}

				{#if shoe}
					<!-- St Nicholas: a boot left on the windowsill; treats appear once the house opens.
				     With The Santa Clause egg, the jolt of Santa landing makes it hop. -->
					<g
						transform={`translate(${groundWins[0]},${groundY + win[1] / 2})`}
						class:jolt={egg === 'santaclause' && play && unlocked}
					>
						<rect x="-8" y="0" width="16" height="1.6" rx="0.6" class="sill" />
						<g class="boot-hop">
							{#if unlocked}
								<g class="cane-flip">
									<path
										d="M-2.6,-4.6L-2.2,-12.6Q-2,-14.4 -0.2,-14.2Q1.2,-14 1,-12.6"
										class="cane"
									/>
									<path
										d="M-2.6,-4.6L-2.2,-12.6Q-2,-14.4 -0.2,-14.2Q1.2,-14 1,-12.6"
										class="cane-stripe"
									/>
								</g>
								<circle cx="-0.6" cy="-6.6" r="2.4" class="clementine" />
								<circle cx="2.2" cy="-6" r="1.6" class="coin" />
							{/if}
							<path
								d="M-5,0H5Q6.4,0 6.4,-1.6Q6.4,-3.4 3.4,-3.4H1.6V-7H-4.4Q-5.2,-7 -5.2,-6V0Z"
								class="boot"
							/>
							<path d="M-4.4,-6.6H1.6" class="boot-cuff" />
							{#if houseSnow > 0}
								<ellipse cx="4" cy="-3.4" rx="2.4" ry={0.3 + 0.6 * houseSnow} class="snow" />
							{/if}
						</g>
					</g>
				{/if}

				<!-- door -->
				{#if egg === 'love' && unlocked}
					<!-- easter egg (Love Actually): cue cards at the door -->
					<g transform={`translate(${w / 2},0)`}><LoveActually active={play} side={freeSide} /></g>
				{:else if egg === 'elf'}
					<!-- easter egg (Elf): a revolving door that takes an elf for a spin -->
					<g transform={`translate(${w / 2},0)`}><Elf active={play && unlocked} /></g>
				{:else}
					<path
						d={`M${w / 2 - 9},0V-21a9,9 0 0,1 18,0V0Z`}
						class="door"
						class:door-open={unlocked}
					/>
				{/if}
				<!-- doorstep where the footpath arrives -->
				<rect x={w / 2 - 13} y="-2" width="26" height="3" rx="1" class="step" />
				<!-- a tree and/or a lamp beside the door when it opens onto a square (signed offsets) -->
				{#if decor.tree}
					<Tree
						tree={{ sx: w / 2 + decor.tree, sy: 0, h: 34, w: 18, flip: decor.tree > 0 }}
						progress={0.2 + 0.8 * snow}
					/>
				{/if}
				{#if decor.lamp}
					<Prop prop={{ kind: 'lamp', x: w / 2 + decor.lamp, y: 0 }} {snow} />
				{/if}
				{#if bush}
					<g transform={`translate(${bush.x},0)`}>
						<circle cx={-bush.r * 0.7} cy={-bush.r * 0.8} r={bush.r * 0.8} class="bush" />
						<circle cx={bush.r * 0.7} cy={-bush.r * 0.8} r={bush.r * 0.75} class="bush" />
						<circle cx="0" cy={-bush.r * 1.2} r={bush.r} class="bush" />
						{#if snow > 0}
							<ellipse
								cx="0"
								cy={-bush.r * 1.95}
								rx={bush.r * (0.4 + 0.5 * snow)}
								ry={bush.r * (0.15 + 0.3 * snow)}
								class="snow"
							/>
						{/if}
					</g>
				{/if}
				{#if egg === 'bean' && unlocked}
					<!-- easter egg (Mr. Bean): his Mini drives up with a huge tree tied on the roof -->
					<g transform={`translate(${w / 2 - 27},0)`}><BeanMini active={play} {snow} /></g>
				{/if}
				{#if egg === 'car'}
					<!-- easter egg (Home Alone): a pizza delivery car knocks the statue over -->
					<g transform={`translate(${w / 2 - 18},0)`}
						><PizzaCar active={play && unlocked} {snow} /></g
					>
				{/if}
				{#if egg === 'nightmare'}
					<!-- easter egg (The Nightmare Before Christmas): a spooky present and a ghost dog -->
					<Nightmare
						gift={w / 2 + freeSide * 16}
						win={{ cx: cols[Math.floor(perFloor / 2)], cy: floorsY[0] }}
						active={play && unlocked}
						{snow}
					/>
				{/if}
			</g>

			<!-- snow on the roof: outside the darkening so it stays bright on unopened houses -->
			{#if houseSnow > 0}
				<path d={roofSnow} class="snow" opacity={0.55 + 0.45 * houseSnow} />
			{/if}
			{#if houseSnow > 0}
				{#each floorsY as cy, fi (fi)}
					{#each cols as cx, ci (ci)}
						{@render windowSnow(cx, cy, hasBox(fi, ci))}
					{/each}
				{/each}
				{#each groundWins as cx, gi (gi)}
					{@render windowSnow(cx, groundY, false)}
				{/each}
			{/if}

			{#if today}
				<!-- today's house: a big wreath at the top (in the gable, on the dome or
			     hanging on the parapet), so it shows even when the door is hidden -->
				<g
					transform={`translate(${w / 2},${roof.shape === 'flat' ? -wallH - roof.h / 2 - 1 : -wallH - roof.h * 0.42})`}
				>
					<g class="wreath-pop" class:intro={wreathAt != null} style:--at={`${wreathAt ?? 0}ms`}>
						<circle r="16" class="glow" />
						<circle r="7.4" class="wreath" />
						<circle r="7.4" class="wreath-light" />
						{#each [[-4.6, -5.4], [5.6, -3.6], [-6.4, 2.6], [3.4, 6.2], [0.6, -7.4]] as [bx, by], i (i)}
							<circle cx={bx} cy={by} r="1.1" class="berry" />
						{/each}
						<path d="M0,6.6l-4.4,-2.6v5.6ZM0,6.6l4.4,-2.6v5.6Z" class="bow" />
						<path d="M-0.6,7.4l-2.4,5h1.8l1.2,-3.4ZM0.6,7.4l2.4,5h-1.8l-1.2,-3.4Z" class="bow" />
						<circle cy="6.6" r="1.3" class="bow" />
					</g>
				</g>
			{/if}

			{#if egg === 'lights'}
				<!-- easter egg (Christmas Vacation): far too many lights, once the dad gets
				     his plugs to work; then a squirrel bursts out of the roof garland -->
				<LightShow strands={lightStrands} active={play && unlocked} delay={3.45} />
				{#if unlocked}
					<ChristmasVacation
						{w}
						{cols}
						cy={floorsY.at(-1)}
						wh={win[1]}
						roofAt={(x) => roofTopAt(x) - (houseSnow > 0 ? 1 + 3 * houseSnow : 0)}
						active={play}
					/>
				{/if}
			{/if}

			{#if (nope || nopePreview) && !openable}
				<!-- clicked before its day: "Not yet!" at the door, or at a window if the door is hidden -->
				{#if nopeSpot}
					<NotYet window={nopeSpot} />
				{:else}
					<g transform={`translate(${w / 2},0)`}><NotYet /></g>
				{/if}
			{/if}

			{#if egg === 'santaclause'}
				<!-- easter egg (The Santa Clause): Santa slips off the roof, leaving his suit -->
				<SantaClause
					roof={roofTopAt(w * 0.7) - (houseSnow > 0 ? 1 + 3 * houseSnow : 0)}
					stand={w * 0.6}
					edge={w - 16}
					sleigh={w * 0.2}
					win={{ cx: cols[0], cy: floorsY.at(-1), wh: win[1] }}
					glass={windowPath(shape, 0, 0)}
					active={play && unlocked}
				/>
			{/if}

			{#if chimney}
				{#if houseSnow > 0}
					<!-- snow on the chimney cap -->
					<rect
						x={chimney.x - chimney.w / 2 - 1}
						y={chimney.top - 1.6 - (0.8 + 2 * houseSnow)}
						width={chimney.w + 2}
						height={1 + 2 * houseSnow}
						rx="1"
						class="snow"
						opacity={0.55 + 0.45 * houseSnow}
					/>
				{/if}
				{#if unlocked}
					<!-- a fire's lit inside: wisps of smoke drift up -->
					<g
						transform={`translate(${chimney.x},${chimney.top - 3})`}
						class="smoke"
						aria-hidden="true"
					>
						{#each [0, 1.3, 2.6] as at (at)}
							<circle r="2.2" style:--at={`${at}s`} />
						{/each}
					</g>
				{/if}
			{/if}

			{#if klaus}
				<!-- easter egg (Klaus): letters burst from the mailbox, drawings over the roof,
			     Jesper at the window, a toy down the chimney -->
				<Klaus
					box={klaus.box}
					{chimney}
					sky={klaus.sky}
					{w}
					jesper={klaus.jesper}
					margu={marguHere ? klaus.margu : null}
					glass={windowPath(shape, 0, 0)}
					active={play && unlocked}
				/>
			{/if}

			{#if egg === 'simpsons' && unlocked}
				<!-- easter egg (The Simpsons): the greyhound race on the roof, Homer's D'oh!,
				     Marge's beehive, and Santa's Little Helper leaping into Bart's arms -->
				<Simpsons
					{w}
					roof={roofTopAt(w / 2) - (houseSnow > 0 ? 1 + 3 * houseSnow : 0)}
					homer={{ cx: cols[0], cy: floorsY.at(-1), wh: win[1] }}
					bart={{ cx: cols.at(-1), cy: floorsY.at(-1), wh: win[1] }}
					active={play}
				/>
			{/if}

			{#if egg === 'carol' && unlocked}
				<!-- easter egg (A Christmas Carol): a grumpy old man with a candle at the middle
				     top window, and the three spirits coming for him -->
				<ChristmasCarol
					win={{ cx: cols[Math.floor(cols.length / 2)], cy: floorsY.at(-1), wh: win[1] }}
					active={play}
				/>
			{/if}

			{#if egg === 'rudolph' && unlocked}
				<!-- easter egg (Rudolph the Red-Nosed Reindeer, 1964): fog, a glowing nose, the
				     sleigh, and the snow monster setting a star on the peak -->
				<Rudolph
					{w}
					roofAt={(x) => roofTopAt(x) - (houseSnow > 0 ? 1 + 3 * houseSnow : 0)}
					active={play}
				/>
			{/if}

			{#if egg === 'edward' && unlocked}
				<!-- easter egg (Edward Scissorhands): he carves an ice angel on the roof, the
				     shavings fall as snow, and a girl twirls in it at the top window -->
				<EdwardScissorhands
					{w}
					roofAt={(x) => roofTopAt(x) - (houseSnow > 0 ? 1 + 3 * houseSnow : 0)}
					win={{ cx: cols.at(-1), cy: floorsY.at(-1), wh: win[1] }}
					active={play}
				/>
			{/if}

			{#if egg === 'polar' && unlocked}
				<!-- easter egg (The Polar Express): a kid in a dressing gown catches a golden
				     ticket and a silver bell (the train and the cocoa are the village's) -->
				<PolarExpress {cols} cy={floorsY.at(-1)} wh={win[1]} active={play} />
			{/if}
			{#if egg === 'pigeons' && unlocked}
				<!-- easter egg (Home Alone 2): a woman scatters crumbs from the middle top
				     window and pigeons flock in, onto the roof, the sills, her arm and her hat -->
				<PigeonLady
					{w}
					roofAt={(x) => roofTopAt(x) - (houseSnow > 0 ? 1 + 3 * houseSnow : 0)}
					{cols}
					cy={floorsY.at(-1)}
					wh={win[1]}
					ground={groundWins.map((x) => [x, groundY])}
					active={play}
				/>
			{/if}

			{#if egg === 'elf' && unlocked}
				<!-- easter egg (Elf), up top where it's always visible: he decorates the
				     whole front in a flash, then a raccoon leaps onto his head -->
				<ElfBuddy
					{w}
					{cols}
					{floorsY}
					{win}
					eave={-wallH}
					ground={groundWins.map((x) => [x, groundY])}
					active={play}
				/>
			{/if}

			{#if egg === 'nutcracker' && unlocked}
				<!-- easter egg (The Nutcracker): a soldier and a mouse king duel on the roof -->
				<Nutcracker
					{w}
					roof={roofTopAt(w / 2) - (houseSnow > 0 ? 1 + 3 * houseSnow : 0)}
					{cols}
					cy={floorsY.at(-1)}
					wh={win[1]}
					active={play}
				/>
			{/if}
			{#if egg === 'poppins' && unlocked && chimney}
				<!-- easter egg (Mary Poppins): sweeps dance on the roof, she floats down -->
				<MaryPoppins
					{w}
					roof={roofTopAt(w / 2) - (houseSnow > 0 ? 1 + 3 * houseSnow : 0)}
					{chimney}
					{cols}
					cy={floorsY.at(-1)}
					wh={win[1]}
					active={play}
				/>
			{/if}
			{#if egg === 'miracle' && unlocked}
				<!-- easter egg (Miracle on 34th Street): the finale, letters to Santa become a star -->
				<MiracleOn34th
					{w}
					peak={roofTopAt(w / 2) - (houseSnow > 0 ? 1 + 3 * houseSnow : 0)}
					{cols}
					{floorsY}
					wh={win[1]}
					side={finaleSide}
					active={play}
				/>
			{/if}
			{#if egg === 'charliebrown' && unlocked}
				<!-- easter egg (A Charlie Brown Christmas): the little tree on the roof, the
				     one red ball, the blanket, and the dance -->
				<CharlieBrown
					{w}
					roof={roofTopAt(w / 2) - (houseSnow > 0 ? 1 + 3 * houseSnow : 0)}
					active={play}
				/>
			{/if}

			{#if garfield && unlocked}
				<!-- easter egg (A Garfield Christmas): Garfield on the roof, lasagna, Odie's back scratcher -->
				<Garfield
					{...garfield}
					active={play}
					shadow={hush}
					litAt={wake != null ? wake + house.floors * floorStep + 160 : null}
				/>
			{/if}

			{#if egg === 'friends'}
				<!-- easter egg (Friends): the Holiday Armadillo, Santa and Superman at the top windows
			     (drawn over the window snow) -->
				<Friends
					wins={cols.map((cx) => ({ cx, cy: floorsY.at(-1), wh: win[1] }))}
					glass={windowPath(shape, 0, 0)}
					active={play && unlocked}
				/>
			{/if}

			{#if egg === 'love'}
				<!-- easter egg (Love Actually): a Billy Mack poster and the first lobster at the
			     top-floor windows (drawn over the window snow) -->
				<LoveWindows
					lobster={{ cx: cols[0], cy: floorsY.at(-1), wh: win[1] }}
					poster={{ cx: cols.at(-1), cy: floorsY.at(-1), wh: win[1] }}
					glass={windowPath(shape, 0, 0)}
					active={play && unlocked}
				/>
			{/if}

			{#if egg === 'bean'}
				<!-- easter egg (Mr. Bean): the turkey on his head, leaning out of the middle top-floor
		     window (drawn over the window snow) -->
				<MrBean
					win={{
						cx: cols[Math.floor(perFloor / 2)],
						cy: floorsY.at(-1),
						ww: win[0],
						wh: win[1]
					}}
					glass={windowPath(shape, 0, 0)}
					active={play && unlocked}
				/>
			{/if}

			{#if dieHard}
				<!-- easter egg (Die Hard): off the roof on a fire hose and through a window -->
				<DieHard {...dieHard} active={play && unlocked} />
			{/if}

			<!-- a decorated Christmas tree on the roof (roofTree = position across it), lit once the house opens -->
			{#if roofTree != null}
				<Prop
					prop={{
						kind: 'xmas',
						x: w * roofTree,
						y: roofTopAt(w * roofTree) - (houseSnow > 0 ? 1 + 3 * houseSnow : 0),
						scale: 1.6
					}}
					{snow}
					lit={unlocked}
				/>
			{/if}

			<!-- door number plaque -->
			<g transform={`translate(${w / 2},-38)`}>
				<rect x="-9" y="-7" width="18" height="13" rx="3" class="plaque" />
				<text y="3.4" text-anchor="middle" class="num">{d.day}</text>
			</g>

			<!-- focus ring -->
			<rect
				x="-3"
				y={-wallH - roof.h - 3}
				width={w + 6}
				height={wallH + roof.h + 3}
				rx="4"
				class="focus"
			/>
		</g>
	</g>
</svelte:element>

<style>
	.house {
		outline: none;
	}
	.house.openable {
		cursor: pointer;
	}
	.body {
		transform: translateY(var(--lift, 0px)) scale(var(--zoom, 1));
		transition: transform 400ms ease-in-out;
	}
	/* playing its easter egg: the house grows from its base so it's easier to see */
	.body.zoom {
		--zoom: 1.5;
	}
	@media (prefers-reduced-motion: reduce) {
		.body {
			transition: none;
		}
	}
	.paint {
		transition: filter 400ms ease;
	}
	.locked .paint {
		filter: url(#dim-house);
	}
	.unlocked .paint {
		filter: brightness(1.06);
	}
	.house.openable:hover .body,
	.house.openable.hovered .body,
	.house.openable:focus-visible .body {
		--lift: -3px;
	}
	.focus {
		fill: none;
		stroke: transparent;
		stroke-width: 2;
	}
	.house:focus-visible .focus {
		stroke: #fff;
	}

	.roof-pointy {
		fill: #9b3d1b;
	}
	.roof-arch {
		fill: #17868a;
	}
	.roof-flat {
		fill: var(--wall);
		filter: brightness(0.9);
	}
	.cornice {
		fill: #fff;
		opacity: 0.55;
	}

	.shutter {
		fill: #3d3239;
	}
	/* the light-show house next door blows the fuses: a few flickers, then a
	   blackout of almost 3s before the lights come back */
	.brownout .glass {
		animation: brownout-glass 3.6s ease-in-out 4.55s;
	}
	.brownout .spill {
		animation: brownout-spill 3.6s ease-in-out 4.55s;
	}
	@keyframes brownout-glass {
		3.6%,
		9.8%,
		15.1%,
		92% {
			fill: #4a3f3a;
		}
		6.7%,
		12.4% {
			fill: #f9dcb3;
		}
	}
	/* ...and the open houses go as dark as the ones not open yet */
	.unlocked .paint.brownout {
		animation: brownout-paint 3.6s ease-in-out 4.55s;
	}
	@keyframes brownout-paint {
		0%,
		6.7%,
		12.4%,
		100% {
			filter: brightness(1.06);
		}
		3.6%,
		9.8%,
		15.1%,
		92% {
			filter: brightness(0.32) saturate(0.6);
		}
	}
	/* the finale (house 24): as the last letters reach the star the whole
	   village goes dark, back to its not-yet-open look; then a wave of light runs
	   up the hill, each open house flaring bright and settling, windows blazing */
	.unlocked .paint.finale {
		animation:
			finale-dark 0.5s ease-in 5.6s forwards,
			finale-paint 1.4s ease-out var(--fin) forwards;
	}
	@keyframes finale-dark {
		from {
			filter: brightness(1.06);
		}
		to {
			filter: brightness(0.32) saturate(0.6);
		}
	}
	@keyframes finale-paint {
		0% {
			filter: brightness(0.32) saturate(0.6);
		}
		30% {
			filter: brightness(1.7) saturate(1.35);
		}
		100% {
			filter: brightness(1.2) saturate(1.12);
		}
	}
	.finale .glass {
		animation:
			finale-glass-off 0.5s ease-in 5.6s forwards,
			finale-glass 1.4s ease-out var(--fin) forwards;
	}
	@keyframes finale-glass-off {
		to {
			fill: #4a3f3a;
		}
	}
	@keyframes finale-glass {
		0% {
			fill: #4a3f3a;
		}
		30% {
			fill: #fffbe8;
		}
		100% {
			fill: #ffe9a8;
		}
	}
	.finale .spill {
		transform-box: fill-box;
		transform-origin: center;
		animation:
			finale-spill-off 0.5s ease-in 5.6s forwards,
			finale-spill 1.4s ease-out var(--fin) forwards;
	}
	@keyframes finale-spill-off {
		to {
			opacity: 0;
		}
	}
	@keyframes finale-spill {
		0% {
			opacity: 0;
			transform: scale(0.6);
		}
		30% {
			opacity: 1;
			transform: scale(1.8);
		}
		100% {
			opacity: 1;
			transform: scale(1.35);
		}
	}
	@keyframes brownout-spill {
		3.6%,
		9.8%,
		15.1%,
		92% {
			opacity: 0;
		}
		6.7%,
		12.4% {
			opacity: 1;
		}
	}
	.glass {
		fill: #f9dcb3;
		stroke: #fffaf0;
		stroke-width: 1.2;
	}
	.box {
		fill: #5a4b55;
	}
	.fl0 {
		fill: #d36135;
	}
	.fl1 {
		fill: #ffb7c3;
	}
	.fl2 {
		fill: #fff;
	}

	.step {
		fill: #d8c8a4;
	}
	.sill {
		fill: #fff;
		opacity: 0.6;
	}
	.boot {
		fill: #8a4b2f;
	}
	.boot-cuff {
		stroke: #fff;
		stroke-width: 1.2;
		stroke-linecap: round;
	}
	.cane {
		fill: none;
		stroke: #fff;
		stroke-width: 1.2;
		stroke-linecap: round;
	}
	.cane-stripe {
		fill: none;
		stroke: #d60028;
		stroke-width: 1.2;
		stroke-dasharray: 1 1;
	}
	.clementine {
		fill: #e6893a;
	}
	.coin {
		fill: #ffd166;
		stroke: #c9a03a;
		stroke-width: 0.4;
	}
	.bush {
		fill: #3f6f4f;
	}
	.snow {
		fill: #f4f7fb;
	}
	.door {
		fill: #4e3a2c;
	}
	.door-open {
		fill: #6e4630;
	}
	.plaque {
		fill: #fffbf3;
		stroke: #000;
		stroke-opacity: 0.15;
	}
	.num {
		font-family: var(--font-secondary);
		font-size: 10px;
		font-weight: 700;
		fill: #0f1f38;
	}
	.locked .num {
		fill: #3a3a39;
		font-weight: 600;
	}

	.wreath {
		fill: none;
		stroke: #2f6b3a;
		stroke-width: 3.8;
	}
	.wreath-light {
		fill: none;
		stroke: #4f8f4a;
		stroke-width: 1.4;
		stroke-dasharray: 2 2.6;
	}
	.berry {
		fill: #e23b3b;
	}
	.bow {
		fill: #e23b3b;
	}
	.glow {
		fill: #ffd166;
		opacity: 0.4;
		animation: pulse 2.4s ease-in-out infinite;
	}
	.chimney {
		fill: #9a4a3a;
	}
	.mortar {
		fill: none;
		stroke: #7a3529;
		stroke-width: 0.5;
	}
	.chimney-cap {
		fill: #6e3226;
	}
	.smoke circle {
		fill: #d9dde4;
		opacity: 0;
		animation: smoke 3.9s ease-out var(--at) infinite;
	}
	@keyframes smoke {
		0% {
			opacity: 0;
			transform: translate(0, 0) scale(0.5);
		}
		15% {
			opacity: 0.55;
		}
		100% {
			opacity: 0;
			transform: translate(7px, -22px) scale(2);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.smoke circle {
			animation: none;
		}
	}
	.mailbox {
		fill: #b8322a;
		stroke: #7e1f1a;
		stroke-width: 0.4;
	}
	.mailbox-flap {
		fill: #8e231d;
	}
	.mailbox-horn {
		fill: #e0b54a;
	}
	/* page-load intro: today's house swells, then springs back to its size */
	.bounce.intro {
		animation: house-bounce 700ms ease-in-out var(--bounce-at);
	}
	@keyframes house-bounce {
		0% {
			transform: scale(1);
		}
		30% {
			transform: scale(1.18);
		}
		55% {
			transform: scale(0.95);
		}
		75% {
			transform: scale(1.04);
		}
		100% {
			transform: scale(1);
		}
	}
	/* page-load intro: the wreath pops in last */
	.wreath-pop.intro {
		animation: wreath-pop 750ms cubic-bezier(0.3, 1.6, 0.5, 1) var(--at) both;
	}
	@keyframes wreath-pop {
		from {
			transform: scale(0);
			opacity: 0;
		}
		to {
			transform: scale(1);
			opacity: 1;
		}
	}

	/* page-load intro: each open house starts dark with its windows unlit; then
	   the lights snap on one floor at a time, ground floor first (--lit), as if
	   someone were walking upstairs flicking the switches, and the house
	   brightens over that time */
	.waking .paint {
		animation: paint-wake calc(var(--floors) * var(--step)) ease-out var(--wake) both;
	}
	@keyframes paint-wake {
		from {
			filter: brightness(0.32) saturate(0.6);
		}
		to {
			filter: brightness(1.06);
		}
	}
	.waking .glass {
		animation: switch-on 160ms linear var(--lit) both;
	}
	@keyframes switch-on {
		0%,
		30% {
			fill: #3d3239;
		}
		45% {
			fill: #f9dcb3;
		}
		60% {
			fill: #8a7a6a;
		}
		100% {
			fill: #f9dcb3;
		}
	}
	.waking .spill {
		animation: fade-in 250ms ease-out calc(var(--lit) + 60ms) both;
	}
	@keyframes fade-in {
		from {
			opacity: 0;
		}
	}
	@keyframes pulse {
		50% {
			opacity: 0.15;
		}
	}
	/* The Santa Clause: when Santa hits the ground (2.45s into the egg) the
	   jolt runs along the house: the boot hops on its sill, the candy cane
	   flips out and drops back in, the clementine wobbles */
	.boot-hop,
	.cane-flip,
	.clementine {
		transform-box: fill-box;
	}
	.boot-hop {
		transform-origin: 50% 100%;
	}
	.cane-flip {
		transform-origin: 50% 50%;
	}
	.clementine {
		transform-origin: 50% 100%;
	}
	.jolt .boot-hop {
		animation: boot-hop 0.55s ease-out 2.45s;
	}
	@keyframes boot-hop {
		0%,
		100% {
			transform: translateY(0) rotate(0);
		}
		30% {
			transform: translateY(-3px) rotate(-6deg);
		}
		55% {
			transform: translateY(0) rotate(3deg);
		}
		75% {
			transform: translateY(-1px) rotate(-1deg);
		}
	}
	.jolt .cane-flip {
		animation: cane-flip 0.9s cubic-bezier(0.3, 0.6, 0.5, 1) 2.5s;
	}
	@keyframes cane-flip {
		0%,
		100% {
			transform: translateY(0) rotate(0);
		}
		45% {
			transform: translateY(-11px) rotate(200deg);
			animation-timing-function: ease-in;
		}
		85% {
			transform: translateY(0.6px) rotate(360deg);
		}
	}
	.jolt .clementine {
		animation: clementine 0.6s ease-in-out 2.5s;
	}
	@keyframes clementine {
		0%,
		100% {
			transform: translateX(0) rotate(0);
		}
		25% {
			transform: translateX(-0.8px) rotate(-12deg);
		}
		50% {
			transform: translateX(0.8px) rotate(10deg);
		}
		75% {
			transform: translateX(-0.4px) rotate(-5deg);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.glow,
		.jolt .boot-hop,
		.jolt .cane-flip,
		.jolt .clementine {
			animation: none;
		}
		.body {
			transition: none;
		}
	}
</style>
