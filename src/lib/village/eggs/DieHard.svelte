<svelte:options namespace="svg" />

<script>
	import Speech from './Speech.svelte';

	// A nod to Die Hard: a hose reel sits on the roof. When `active`, McClane
	// (white vest, bare feet, fire hose tied round his waist) stands at the roof
	// edge, the roof blows up behind him and he leaps off the corner, swings
	// down on the hose and crashes through a window: "Yippee-ki-yay!".
	// All coordinates are the house's: reel = hose reel on the roof, pivot =
	// roof corner the hose runs over, stand = where his feet are on the roof,
	// win = { cx, cy, ww, wh } window he crashes into, glass = its outline path.
	let { reel, pivot, stand, win, glass, active = false } = $props();

	const uid = $props.id();

	const WAIT = 0.45; // s on the roof before he jumps
	// gravity in scene units: a floor (34 units) is about 3.4 m, so 10 units/m.
	// SPEED plays it a touch faster than life: the same path, with gravity and
	// the take-off scaled together (gravity by SPEED², speeds by SPEED).
	const SPEED = 1.3;
	const G = 98 * SPEED ** 2;
	// take-off: about 3.8 m/s out and 3 m/s up (at real speed)
	const JUMP = { vx: 38 * SPEED, vy: -30 * SPEED };
	const WAIST = 9; // his waist (where the hose is tied) above his feet
	const deg = (a) => (a * 180) / Math.PI;

	// Simulated, relative to the roof corner the hose runs over: a free jump
	// until the hose (just long enough to reach the window) goes taut, the jerk
	// takes away his speed along the hose, then a pendulum swing into the window.
	// Angles θ put him at (-r sinθ, r cosθ), i.e. CSS rotate() of "straight down".
	const flight = $derived.by(() => {
		const L = Math.hypot(win.cx - pivot.x, win.cy - pivot.y);
		const target = Math.atan2(pivot.x - win.cx, win.cy - pivot.y);
		const dt = 1 / 240;
		let [x, y] = [stand.x - pivot.x, stand.y - WAIST - pivot.y];
		let [vx, vy] = [JUMP.vx, JUMP.vy];
		let t = 0;
		const pts = []; // [t, x, y, taut]
		while (Math.hypot(x, y) < L && t < 3) {
			pts.push([t, x, y, false]);
			vy += G * dt;
			x += vx * dt;
			y += vy * dt;
			t += dt;
		}
		let th = Math.atan2(-x, y);
		let w = (-vx * Math.cos(th) - vy * Math.sin(th)) / L; // only the speed across the hose survives
		const dir = Math.sign(target - th) || 1;
		while ((target - th) * dir > 0 && t < 6) {
			pts.push([t, -L * Math.sin(th), L * Math.cos(th), true]);
			w -= (G / L) * Math.sin(th) * dt;
			th += w * dt;
			t += dt;
		}
		pts.push([t, -L * Math.sin(target), L * Math.cos(target), true]);
		return { pts, T: t, L };
	});

	// keyframes for the hose (rotated and stretched from the corner) and for him
	// (moved, and turned to hang along the hose as it tightens)
	const frames = $derived.by(() => {
		const { pts, T, L } = flight;
		const r0 = Math.hypot(pts[0][1], pts[0][2]);
		const hose = [];
		const man = [];
		let prev = null;
		pts.forEach(([t, x, y], i) => {
			if (i % 4 && i !== pts.length - 1) return; // 60 per second is plenty
			const r = Math.hypot(x, y);
			const a = deg(Math.atan2(-x, y));
			// unwrap so the hose turns the short way past straight up
			let u = a;
			if (prev != null) while (u - prev > 180) u -= 360;
			if (prev != null) while (u - prev < -180) u += 360;
			prev = u;
			const k = Math.min(1, Math.max(0, (r - r0) / (L - r0))) ** 2;
			const offset = t / T;
			hose.push({ offset, transform: `rotate(${u}deg) scaleY(${r})` });
			man.push({ offset, transform: `translate(${x}px, ${y}px) rotate(${a * k}deg)` });
		});
		return { hose, man };
	});
	const hit = $derived((WAIT + flight.T) * 1000); // ms from hover to the crash

	/** @type {SVGElement | undefined} */
	let hoseEl = $state();
	/** @type {SVGElement | undefined} */
	let manEl = $state();
	$effect(() => {
		if (!active || !hoseEl || !manEl) return;
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		const opts = { duration: flight.T * 1000, delay: WAIT * 1000, fill: 'forwards' };
		const anims = [hoseEl.animate(frames.hose, opts), manEl.animate(frames.man, opts)];
		return () => anims.forEach((a) => a.cancel());
	});

	// the roof explosion (relative to where it goes off, y up is negative)
	// fireball puffs: x, y, radius, colour
	const FIRE = [
		[-7, -1, 3.2, 'fire'],
		[7, -2, 3, 'fire'],
		[-5, -4, 4.5, 'fire'],
		[5, -5, 4.6, 'fire'],
		[0, -6, 6, 'fire-hot'],
		[-2, -11, 4.4, 'fire'],
		[3, -10, 4, 'fire-hot'],
		[0, -15, 3.4, 'fire'],
		[0, -6, 3.2, 'fire-core'],
		[-2, -10, 2, 'fire-core']
	];
	// smoke that rolls up after: x, y, radius
	const SMOKE = [
		[-9, -6, 5],
		[9, -8, 5],
		[-6, -12, 6],
		[5, -14, 6.5],
		[0, -20, 7]
	];
	// bits of roof thrown out: sideways, how high, where they fall to, spin
	const DEBRIS = [
		[-26, 18, 30, -300],
		[-14, 26, 40, 240],
		[10, 24, 36, -200],
		[22, 16, 28, 320],
		[-4, 30, 44, 180],
		[30, 12, 22, -260]
	];
	const SPARKS = Array.from({ length: 9 }, (_, i) => {
		const a = -Math.PI * (0.05 + (0.9 * i) / 8);
		const r = 16 + (i % 3) * 5;
		return [Math.cos(a) * r, Math.sin(a) * r];
	});
	// a jagged starburst for the flash
	const FLASH =
		Array.from({ length: 24 }, (_, i) => {
			const a = (Math.PI * 2 * i) / 24;
			const r = i % 2 ? 7 : 15 + (i % 4) * 2;
			return `${i ? 'L' : 'M'}${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r * 0.85).toFixed(1)}`;
		}).join('') + 'Z';

	// glass shards: where each one lands, relative to the window centre
	const SHARDS = [
		[-9, 14, 120],
		[-4, 20, -200],
		[3, 18, 160],
		[8, 12, -90],
		[12, 22, 240],
		[-12, 6, -150]
	];
</script>

<g
	class="diehard"
	class:active
	aria-hidden="true"
	style:--hit={`${hit}ms`}
	style:--hose-end={frames.hose.at(-1).transform}
>
	<!-- the roof blows up behind him as he jumps: a flash, a fireball that
	     billows up and burns out into rolling smoke, debris and sparks -->
	<g transform={`translate(${(reel.x + stand.x) / 2},${reel.y}) scale(1.35)`} class="boom">
		<circle cy="-6" r="30" class="blast-light" />
		{#each SMOKE as [x, y, r], i (i)}
			<circle
				cx={x}
				cy={y}
				{r}
				class="smoke"
				style:--d={`${0.42 + i * 0.06}s`}
				style:--dx={`${x * 0.5}px`}
			/>
		{/each}
		{#each FIRE as [x, y, r, c], i (i)}
			<circle
				cx={x}
				cy={y}
				{r}
				class={`puff ${c}`}
				style:--d={`${0.3 + (i % 4) * 0.03}s`}
				style:--dx={`${x * 0.5}px`}
			/>
		{/each}
		<path d={FLASH} transform="translate(0,-5)" class="flash" />
		{#each SPARKS as [x, y], i (i)}
			<circle r="0.7" cy="-4" class="spark" style:--dx={`${x}px`} style:--dy={`${y}px`} />
		{/each}
		{#each DEBRIS as [dx, up, down, rot], i (i)}
			<rect
				x="-1.2"
				y="-3"
				width={i % 2 ? 2.6 : 1.8}
				height="1.4"
				class="debris"
				style:--dx={`${dx}px`}
				style:--up={`${-up}px`}
				style:--down={`${down}px`}
				style:--rot={`${rot}deg`}
			/>
		{/each}
	</g>

	<!-- fire hose along the roof, from the reel to the corner -->
	<path d={`M${reel.x},${reel.y - 2}L${pivot.x},${pivot.y}`} class="hose-roof" />
	<!-- the hose reel -->
	<g transform={`translate(${reel.x},${reel.y})`}>
		<path d="M-3.4,0L-1.4,-4.6M3.4,0L1.4,-4.6" class="stand" />
		<circle cy="-4.6" r="4" class="reel" />
		<circle cy="-4.6" r="2.6" class="reel-coil" />
		<circle cy="-4.6" r="0.9" class="hub" />
	</g>

	<!-- the leap and swing: the hose and McClane hang from the roof corner -->
	<g transform={`translate(${pivot.x},${pivot.y})`}>
		<g class="rig">
			<rect
				x="-0.7"
				y="0"
				width="1.4"
				height="1"
				class="hose"
				bind:this={hoseEl}
				style:transform={frames.hose[0].transform}
			/>
			<g class="man" bind:this={manEl} style:transform={frames.man[0].transform}>
				<g class="vanish">
					<!-- arms up, holding on -->
					<path d="M-2.6,-6.6L-5.6,-10.6M2.6,-6.6L5.6,-10.6" class="arm" />
					<!-- trousers and bare feet -->
					<path d="M-2.7,0L-3.1,7.6H-1.1L0,2L1.1,7.6H3.1L2.7,0Z" class="trousers" />
					<ellipse cx="-2.1" cy="8" rx="1.3" ry="0.6" class="skin" />
					<ellipse cx="2.1" cy="8" rx="1.3" ry="0.6" class="skin" />
					<!-- the vest, a bit grubby -->
					<path d="M-3,0V-6.4Q-3,-8 -1.4,-8H1.4Q3,-8 3,-6.4V0Z" class="vest" />
					<path d="M-1.4,-8Q0,-6.4 1.4,-8" class="neckline" />
					<circle cx="1.2" cy="-3.4" r="0.7" class="grime" />
					<circle cx="-1.6" cy="-1.4" r="0.5" class="grime" />
					<!-- head: short, slightly receding brown hair -->
					<circle cx="0" cy="-10.4" r="2.5" class="skin" />
					<path
						d="M-2.5,-10.6Q-2.6,-13.2 0,-13.2Q2.6,-13.2 2.5,-10.6Q1.8,-12 0.6,-12.1Q-0.4,-11.6 -1.2,-12.1Q-2,-11.8 -2.5,-10.6Z"
						class="hair"
					/>
					<!-- the hose knotted round his waist -->
					<rect x="-3.4" y="-1" width="6.8" height="1.8" rx="0.6" class="hose-fill" />
				</g>
			</g>
		</g>
	</g>

	<!-- the window he crashed through -->
	<clipPath id={`${uid}-win`}><path d={glass} /></clipPath>
	<g class="broken" clip-path={`url(#${uid}-win)`}>
		<path d={glass} class="hole" />
		<path
			d={`M${win.cx - 7},${win.cy - 9}L${win.cx - 2},${win.cy - 3}L${win.cx - 6},${win.cy + 2}L${win.cx - 1},${win.cy + 10}
				M${win.cx + 7},${win.cy - 6}L${win.cx + 2},${win.cy - 1}L${win.cx + 6},${win.cy + 5}`}
			class="crack"
		/>
	</g>
	<g transform={`translate(${win.cx},${win.cy})`}>
		{#each SHARDS as [dx, dy, rot], i (i)}
			<path
				d="M0,-2.6L2.2,1.8L-1.8,1.5Z"
				class="shard"
				style:--dx={`${dx}px`}
				style:--dy={`${dy}px`}
				style:--rot={`${rot}deg`}
			/>
		{/each}
	</g>

	<g transform={`translate(${win.cx},${win.cy - win.wh / 2 - 2})`}>
		<g class="say"><Speech lines={['Yippee-ki-yay!']} shift={-12} /></g>
	</g>
</g>

<style>
	/* Timeline: he stands on the roof (0–0.45s), the roof explodes (0.3s), he
	   jumps (simulated, animated from the script) and crashes into the window
	   at --hit (about 2.4s): glass flies, "Yippee-ki-yay!" 0.4s later, staying
	   while hovered. */
	.reel {
		fill: #c23b3b;
	}
	.reel-coil {
		fill: none;
		stroke: #8f2626;
		stroke-width: 0.8;
	}
	.hub {
		fill: #d9d4c7;
	}
	.stand {
		stroke: #4a4f5a;
		stroke-width: 1;
		stroke-linecap: round;
	}
	.hose-roof {
		stroke: #c23b3b;
		stroke-width: 1.4;
		stroke-linecap: round;
		opacity: 0;
	}
	.hose,
	.hose-fill {
		fill: #c23b3b;
	}
	.skin {
		fill: #e8b98f;
	}
	.arm {
		stroke: #e8b98f;
		stroke-width: 1.5;
		stroke-linecap: round;
	}
	.trousers {
		fill: #3d4250;
	}
	.vest {
		fill: #efebe0;
	}
	.neckline {
		fill: #e8b98f;
	}
	.grime {
		fill: #8a7a62;
		opacity: 0.5;
	}
	.hair {
		fill: #6b4a32;
	}
	.fire {
		fill: #f08a24;
	}
	.fire-hot {
		fill: #ffb347;
	}
	.fire-core {
		fill: #fff1b8;
	}
	.hole {
		fill: #10131c;
	}
	.crack {
		fill: none;
		stroke: #dff1ff;
		stroke-width: 0.6;
		stroke-linejoin: round;
	}
	.shard {
		fill: #dff1ff;
		stroke: #4f6f8f;
		stroke-width: 0.4;
		stroke-linejoin: round;
		opacity: 0;
	}

	/* hidden until hovered */
	.rig,
	.broken,
	.say {
		opacity: 0;
	}
	.active .rig {
		animation: appear 0.15s ease-out forwards;
	}
	.active .hose-roof {
		animation: appear 0.15s ease-out forwards;
	}
	@keyframes appear {
		to {
			opacity: 1;
		}
	}
	/* the explosion, from 0.3s: everything in it starts hidden */
	.blast-light,
	.smoke,
	.puff,
	.flash,
	.spark,
	.debris {
		opacity: 0;
		transform-box: fill-box;
		transform-origin: center;
	}
	.blast-light {
		fill: #ffb347;
	}
	.smoke {
		fill: #45413d;
	}
	.flash {
		fill: #fff6cf;
	}
	.spark {
		fill: #ffd166;
	}
	.debris {
		fill: #3c3a38;
	}
	.active .blast-light {
		animation: blast-light 0.7s ease-out 0.3s;
	}
	@keyframes blast-light {
		0% {
			opacity: 0.3;
		}
		100% {
			opacity: 0;
		}
	}
	.active .flash {
		animation: flash 0.25s ease-out 0.3s;
	}
	@keyframes flash {
		0% {
			opacity: 1;
			transform: scale(0.2) rotate(0);
		}
		100% {
			opacity: 0;
			transform: scale(1.3) rotate(15deg);
		}
	}
	/* each puff bursts out, billows up and burns out */
	.active .puff {
		animation: puff 0.9s ease-out var(--d) forwards;
	}
	@keyframes puff {
		0% {
			opacity: 1;
			transform: translate(0, 0) scale(0.2);
		}
		25% {
			opacity: 1;
			transform: translate(var(--dx), -3px) scale(1.15);
		}
		70% {
			opacity: 0.9;
			transform: translate(calc(var(--dx) * 1.4), -9px) scale(0.85);
		}
		100% {
			opacity: 0;
			transform: translate(calc(var(--dx) * 1.6), -14px) scale(0.4);
		}
	}
	/* the smoke rolls up and drifts away well after the fire */
	.active .smoke {
		animation: smoke 1.9s ease-out var(--d) forwards;
	}
	@keyframes smoke {
		0% {
			opacity: 0;
			transform: translate(0, 0) scale(0.4);
		}
		20% {
			opacity: 0.92;
			transform: translate(0, -4px) scale(1);
		}
		100% {
			opacity: 0;
			transform: translate(var(--dx), -26px) scale(1.9);
		}
	}
	.active .spark {
		animation: spark 0.5s ease-out 0.3s;
	}
	@keyframes spark {
		0% {
			opacity: 1;
			transform: translate(0, 0);
		}
		100% {
			opacity: 0;
			transform: translate(var(--dx), var(--dy));
		}
	}
	/* bits of roof: thrown up and out, then falling back down */
	.active .debris {
		animation: debris 1.1s linear 0.3s forwards;
	}
	@keyframes debris {
		0% {
			opacity: 1;
			transform: translate(0, 0) rotate(0);
			animation-timing-function: cubic-bezier(0.2, 0.6, 0.4, 1);
		}
		40% {
			transform: translate(calc(var(--dx) * 0.5), var(--up)) rotate(calc(var(--rot) * 0.4));
			animation-timing-function: cubic-bezier(0.5, 0, 0.9, 0.5);
		}
		85% {
			opacity: 1;
		}
		100% {
			opacity: 0;
			transform: translate(var(--dx), var(--down)) rotate(var(--rot));
		}
	}

	/* through the glass: he disappears into the room */
	.vanish {
		transform-box: fill-box;
		transform-origin: center;
	}
	.active .vanish {
		animation: vanish 0.25s ease-in calc(var(--hit) - 50ms) forwards;
	}
	@keyframes vanish {
		to {
			opacity: 0;
			transform: scale(0.6);
		}
	}
	.active .broken {
		animation: appear 0.05s linear calc(var(--hit) - 20ms) forwards;
	}
	.active .shard {
		animation: shard 0.8s ease-in var(--hit) forwards;
	}
	@keyframes shard {
		0% {
			opacity: 1;
			transform: translate(0, 0) rotate(0);
		}
		70% {
			opacity: 1;
		}
		100% {
			opacity: 0;
			transform: translate(var(--dx), var(--dy)) rotate(var(--rot));
		}
	}
	.active .say {
		animation: appear 0.3s ease-out calc(var(--hit) + 400ms) forwards;
	}

	@media (prefers-reduced-motion: reduce) {
		/* no movement: the hose runs into the broken window, and he says it */
		.active .rig,
		.active .hose-roof,
		.active .broken,
		.active .say {
			animation: none;
			opacity: 1;
		}
		.active .boom *,
		.active .shard {
			animation: none;
		}
		.active .vanish {
			animation: none;
			opacity: 0;
		}
		.active .hose {
			transform: var(--hose-end) !important;
		}
	}
</style>
