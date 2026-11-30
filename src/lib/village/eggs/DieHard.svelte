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
	<!-- the roof blows up behind him as he jumps -->
	<g transform={`translate(${(reel.x + stand.x) / 2},${reel.y - 6})`}>
		<g class="boom">
			<circle r="11" class="smoke" />
			<circle r="9" class="fire" />
			<circle cx="-4" cy="2" r="6" class="fire-hot" />
			<circle cx="4" cy="-1" r="5" class="fire-hot" />
			<circle r="3.5" class="fire-core" />
		</g>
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
	.smoke {
		fill: #5d5a57;
		opacity: 0.6;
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
	.boom,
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
	.active .boom {
		transform-box: fill-box;
		transform-origin: center;
		animation: boom 1s ease-out 0.3s forwards;
	}
	@keyframes boom {
		0% {
			opacity: 1;
			transform: scale(0.1);
		}
		30% {
			opacity: 1;
			transform: scale(1);
		}
		100% {
			opacity: 0;
			transform: scale(1.4) translateY(-6px);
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
		.active .boom,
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
