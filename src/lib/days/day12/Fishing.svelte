<script>
	// Fishing, along the whole strip: a fleet on the swell (a longliner in the middle with its
	// line on floats and baited hooks, more boats around it, small ones on the horizon) and tuna
	// at every depth, the far ones smaller and fainter. Same drawing style as the village's
	// easter eggs (flat fills, thin brown outlines); it moves while `active`.
	// The viewBox is the middle 200 x 100; the scene runs far to either side, for wide screens.
	let { active = false } = $props();
	const uid = $props.id();

	/** a repeatable random sequence, so the scene is the same on every visit */
	function random(seed = 7) {
		return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
	}
	const rnd = random(12);

	const FLOATS = [104, 136, 168];
	// boats: x, waterline y, scale, facing (1 left, -1 right), far (on the horizon)
	const INDUSTRIAL = [-640, -470, 330, 520, 1000];
	const BOATS = /** @type {[number, number, number, number, boolean][]} */ ([
		[-860, 46.6, 0.34, 1, true],
		[-640, 46.8, 0.4, -1, true],
		[-470, 50, 0.72, 1, false],
		[-300, 46.6, 0.36, -1, true],
		[-170, 50.5, 0.8, -1, false],
		[-60, 46.7, 0.38, 1, true],
		[250, 46.6, 0.36, -1, true],
		[330, 50.5, 0.78, 1, false],
		[520, 46.8, 0.4, 1, true],
		[660, 50, 0.7, -1, false],
		[820, 46.6, 0.34, -1, true],
		[1000, 50.2, 0.74, 1, false]
	]).map(([x, y, s, dir, far], i) => ({
		x,
		y,
		s,
		dir,
		far,
		// some are industrial: factory trawlers, bigger
		trawler: INDUSTRIAL.includes(x),
		d: (i * 0.37) % 1.6
	}));
	// fish: tuna, squid, swordfish, blue sharks and little schools of mackerel, spread along the
	// strip at every depth; smaller and fainter further away
	const KINDS = ['tuna', 'tuna', 'squid', 'squid', 'swordfish', 'shark', 'mackerel'];
	const FISH = Array.from({ length: 30 }, (_, i) => {
		const depth = rnd();
		return {
			x: -1000 + (i + rnd() * 0.8) * (2200 / 30),
			y: 62 + depth * 32,
			s: 0.45 + depth * 0.6,
			far: depth < 0.4,
			dir: rnd() < 0.5 ? 1 : -1,
			dur: 9 + rnd() * 9,
			d: -rnd() * 18,
			kind: KINDS[Math.floor(rnd() * KINDS.length)]
		};
	}).sort((a, b) => a.s - b.s);
	const wave = (/** @type {number} */ y) => {
		let d = `M-2000,${y}`;
		for (let x = -2000; x < 2200; x += 20) d += ` q5,-2.4 10,0 t10,0`;
		return d;
	};
</script>

{#snippet boat(/** @type {boolean} */ main)}
	<!-- drawn with its waterline's middle at 0,0, bow to the left -->
	<g transform="translate(-49,-47)">
		<path d="M62,42 V16 M62,20 L50,30 M62,20 L76,32" class="rig" />
		<path d="M58,22 H66" class="rig" />
		<circle cx="62" cy="15" r="1.3" fill="#ffc857" class:light={main} />
		<path d="M26,42 V30 Q26,28 28,28 H46 L50,34 V42 Z" fill="#f2fbfc" class="edge" />
		<rect x="29" y="31" width="5" height="3.6" rx="0.6" fill="#21bdc2" class="edge" />
		<rect x="36" y="31" width="5" height="3.6" rx="0.6" fill="#21bdc2" class="edge" />
		<path d="M25,28 H47" stroke="#2a1a10" stroke-width="0.8" />
		<path d="M33,28 V23 M31,24 H35" class="rig" />
		<circle cx="80" cy="40" r="2.6" fill="#7d8080" class="edge" />
		{#if main}<path d="M80,40 Q84,42 87,47" class="line" />{/if}
		<path d="M10,40 H88 L84,53 Q60,56 22,53 Z" fill="#d36135" class="edge" />
		<path d="M13,44 H86.6" stroke="#f2fbfc" stroke-width="1.6" />
	</g>
{/snippet}

{#snippet trawler()}
	<!-- a factory trawler, drawn with its waterline's middle at 0,0, bow to the left: a long dark
	     hull, the bridge forward, a funnel, deck cranes, a net drum and the stern gantry, its
	     trawl wires running down into the sea -->
	<path d="M51,-30 L76,10 M55,-30 L82,10" class="wire" />
	<path d="M-62,-10 L-54,-12 H58 L55,4 Q0,8 -50,4 Z" fill="#2f4a6b" class="edge" />
	<path d="M-56,0 H56.4 L55,4 Q0,8 -50,4 Z" fill="#d8315b" class="edge" />
	<path d="M-56,-7 H57" stroke="#f2fbfc" stroke-width="1.2" />
	<!-- bridge and accommodation -->
	<path d="M-46,-12 V-30 H-20 L-16,-24 V-12 Z" fill="#f2fbfc" class="edge" />
	<path d="M-46,-24 H-17" stroke="#2a1a10" stroke-width="0.5" />
	{#each [-43, -38, -33, -28, -23] as wx (wx)}
		<rect x={wx} y="-29" width="3.4" height="3" rx="0.4" fill="#21bdc2" class="edge" />
	{/each}
	<path d="M-32,-30 V-42 M-37,-38 H-27" class="rig" />
	<rect x="-36" y="-44" width="8" height="1.6" fill="#7d8080" class="edge" />
	<!-- funnel -->
	<path d="M-12,-12 V-32 H-3 V-12 Z" fill="#d36135" class="edge" />
	<rect x="-12" y="-34" width="9" height="3" fill="#2a1a10" />
	<!-- deck cranes -->
	<path d="M10,-12 V-34 L24,-24 M30,-12 V-30 L42,-22" class="rig" />
	<path d="M24,-24 V-16 M42,-22 V-15" class="line thin" />
	<!-- net drum -->
	<circle cx="38" cy="-15" r="3.2" fill="#7d8080" class="edge" />
	<circle cx="38" cy="-15" r="1.2" fill="#2a1a10" />
	<!-- stern gantry -->
	<path d="M46,-12 L49,-32 H56 L57,-12" fill="none" stroke="#ffc857" stroke-width="2.4" />
	<path d="M46,-12 L49,-32 H56 L57,-12" fill="none" stroke="#2a1a10" stroke-width="0.5" />
{/snippet}

{#snippet squid()}
	<!-- swims mantle first: the pointed mantle leads, the arms trail -->
	<g class="tail">
		<path
			d="M4,-1.6 q4,-1 8,0.4 M4,-0.4 q5,0 9,1.4 M4,0.6 q4,1 8,2.6 M4,1.4 q3,1.6 6,3.6"
			fill="none"
			stroke="#f87575"
			stroke-width="0.9"
			stroke-linecap="round"
		/>
	</g>
	<path
		d="M-12,0 Q-8,-3.2 0,-2.6 Q4,-2.2 5,0 Q4,2.2 0,2.6 Q-8,3.2 -12,0 Z"
		fill="#f87575"
		class="edge"
	/>
	<path d="M-12,0 L-9,-3.4 L-7,-1.8 Z M-12,0 L-9,3.4 L-7,1.8 Z" fill="#d8315b" class="edge" />
	<circle cx="2.6" cy="-0.6" r="1" fill="#f2fbfc" />
	<circle cx="2.4" cy="-0.6" r="0.55" fill="#2a1a10" />
{/snippet}

{#snippet swordfish()}
	<path d="M-11,-0.6 L-25,0 L-11,0.6 Z" fill="#7d8080" class="edge" />
	<g class="tail">
		<path d="M12,0 L18,-6 L16,0 L18,6 Z" fill="#3d5566" class="edge" />
	</g>
	<path d="M-4,-3.4 Q-2,-11 4,-9 Q4,-6 6,-3 Z" fill="#3d5566" class="edge" />
	<path
		d="M-11,0 Q-6,-4.4 4,-3.6 Q10,-2 12,0 Q10,2 4,3 Q-6,3.6 -11,0 Z"
		fill="#7c97ab"
		class="edge"
	/>
	<path
		d="M-10,-0.4 Q0,-3.6 11.6,-0.4"
		fill="none"
		stroke="#3d5566"
		stroke-width="2.2"
		opacity="0.7"
	/>
	<circle cx="-7.6" cy="-0.8" r="0.9" fill="#2a1a10" />
{/snippet}

{#snippet shark()}
	<g class="tail">
		<path d="M13,0 L21,-8 L18,0 L19,4 Z" fill="#5b7a96" class="edge" />
	</g>
	<path
		d="M-15,0 Q-12,-4 -2,-4 Q8,-3.4 13,0 Q8,2.6 -2,3.2 Q-12,3 -15,0 Z"
		fill="#6f8eab"
		class="edge"
	/>
	<path d="M-14,0.6 Q-4,3.2 10,0.8" fill="none" stroke="#dfe8ee" stroke-width="1.6" opacity="0.8" />
	<path d="M-3,-3.8 L1,-10 L4,-3.6 Z" fill="#5b7a96" class="edge" />
	<path d="M-5,2.4 L-1,8 L0,2.6 Z" fill="#5b7a96" class="edge" />
	<path d="M-9,-1.6 v2 M-8,-1.6 v2 M-7,-1.6 v2" stroke="#2a1a10" stroke-width="0.4" />
	<circle cx="-11.6" cy="-1" r="0.8" fill="#2a1a10" />
{/snippet}

{#snippet mackerel()}
	<!-- a little school -->
	{#each [[0, 0], [7, -3.4], [8, 3.2], [15, 0.4]] as [mx, my], i (i)}
		<g transform={`translate(${mx},${my})`}>
			<path d="M3,0 L6,-2 L5.4,0 L6,2 Z" fill="#7d8080" class="edge" />
			<path d="M-4,0 Q-1,-2.2 3,-1 Q4,0 3,1 Q-1,2.2 -4,0 Z" fill="#a9c4c9" class="edge" />
			<path
				d="M-2,-1.4 l0.6,1 M0,-1.6 l0.6,1 M2,-1.2 l0.4,0.8"
				stroke="#3d5566"
				stroke-width="0.4"
			/>
		</g>
	{/each}
{/snippet}

{#snippet tuna()}
	<g class="tail">
		<path d="M9,0 L15,-5 L13.5,0 L15,5 Z" fill="#7d8080" class="edge" />
	</g>
	<path d="M-9,0 Q-4,-5.5 4,-4 Q9,-2 10,0 Q9,2 4,4 Q-4,5.5 -9,0 Z" fill="#9fb3bf" class="edge" />
	<path
		d="M-8,-0.6 Q0,-4.6 9.6,-0.4"
		fill="none"
		stroke="#3d5566"
		stroke-width="2.4"
		opacity="0.7"
	/>
	<path d="M-2,-4.4 L1,-8 L3,-4.2 Z" fill="#7d8080" class="edge" />
	<path d="M4,3.6 l1,1.6 M6,3 l1,1.6 M8,2 l1,1.4" stroke="#ffc857" stroke-width="0.9" />
	<circle cx="-5.6" cy="-0.8" r="0.9" fill="#2a1a10" />
{/snippet}

<!-- the middle of a band as wide as the screen: everything runs on either side (drawn wider
     than the viewBox) -->
<svg
	viewBox="0 0 200 100"
	preserveAspectRatio="xMidYMid meet"
	class="scene"
	class:active
	aria-hidden="true"
>
	<defs>
		<linearGradient id={`${uid}-sea`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#1d5578" />
			<stop offset="1" stop-color="#0c2a45" />
		</linearGradient>
	</defs>
	<rect x="-2000" width="4200" height="100" fill="#0f2a47" />
	<!-- a moon, low -->
	<circle cx="176" cy="16" r="7" fill="#f1f3cf" opacity="0.9" />
	<circle cx="179" cy="14" r="6.2" fill="#0f2a47" />

	<!-- the far fleet, on the horizon, hazy -->
	{#each BOATS.filter((b) => b.far) as b, i (i)}
		<g transform={`translate(${b.x},${b.y}) scale(${b.s * b.dir},${b.s})`} opacity="0.6">
			<g class="bob" style:--d={`${b.d}s`}
				>{#if b.trawler}{@render trawler()}{:else}{@render boat(false)}{/if}</g
			>
		</g>
	{/each}

	<!-- the sea -->
	<rect x="-2000" y="48" width="4200" height="52" fill={`url(#${uid}-sea)`} />
	<g class="swell back"><path d={`${wave(47)} V100 H-2000 Z`} fill="#1d5578" /></g>

	<!-- the longline of the boat in the middle: along the surface on floats, a hook under each -->
	<path d="M86,47 Q95,49 104,47.5 T136,47.5 T168,47.5 T210,47.5" class="line" />
	{#each FLOATS as fx, i (fx)}
		<g class="float" style:--d={`${i * 0.35}s`}>
			<path d={`M${fx},48 V${72 + (i % 2) * 6}`} class="line thin" />
			<path d={`M${fx},${72 + (i % 2) * 6} v3.2 a1.6,1.6 0 0 1 -3.2,0`} class="hook" />
			<path
				d={`M${fx - 1.2},${73.5 + (i % 2) * 6} l-2.4,1.2 l2.4,1.2 z`}
				fill="#cacf85"
				class="edge"
			/>
			<circle cx={fx} cy="47" r="2.6" fill="#ffc857" class="edge" />
		</g>
	{/each}

	<!-- the near fleet, and the longliner in the middle -->
	{#each BOATS.filter((b) => !b.far) as b, i (i)}
		<g transform={`translate(${b.x},${b.y}) scale(${b.s * b.dir},${b.s})`}>
			<g class="bob" style:--d={`${b.d}s`}
				>{#if b.trawler}{@render trawler()}{:else}{@render boat(false)}{/if}</g
			>
		</g>
	{/each}
	<g transform="translate(49,47)">
		<g class="bob">{@render boat(true)}</g>
	</g>

	<!-- front swell, over the waterlines -->
	<g class="swell front">
		<path d={`${wave(53)} V100 H-2000 Z`} fill="#1a4c6d" opacity="0.92" />
	</g>
	<!-- tuna, the far ones first, in front of the swell (it would veil them) -->
	{#each FISH as f, i (i)}
		<g
			transform={`translate(${f.x},${f.y}) scale(${f.s * f.dir},${f.s})`}
			opacity={f.far ? 0.55 : 1}
		>
			<g class="fish" style:--dur={`${f.dur}s`} style:--d={`${f.d}s`}
				>{#if f.kind === 'squid'}{@render squid()}{:else if f.kind === 'swordfish'}{@render swordfish()}{:else if f.kind === 'shark'}{@render shark()}{:else if f.kind === 'mackerel'}{@render mackerel()}{:else}{@render tuna()}{/if}</g
			>
		</g>
	{/each}
</svg>

<style>
	.scene {
		display: block;
		width: 100%;
		height: 100%;
	}
	.edge {
		stroke: #2a1a10;
		stroke-width: 0.6;
		stroke-linejoin: round;
	}
	.line {
		fill: none;
		stroke: #f2fbfc;
		stroke-width: 0.6;
		opacity: 0.8;
	}
	.line.thin {
		stroke-width: 0.45;
		opacity: 0.6;
	}
	.hook {
		fill: none;
		stroke: #ded3de;
		stroke-width: 0.8;
		stroke-linecap: round;
	}
	.wire {
		fill: none;
		stroke: #ded3de;
		stroke-width: 0.5;
		opacity: 0.7;
	}
	.rig {
		fill: none;
		stroke: #2a1a10;
		stroke-width: 0.9;
		stroke-linecap: round;
	}
	.swell,
	.bob,
	.float,
	.fish,
	.tail {
		transform-box: fill-box;
	}
	.bob {
		transform-origin: 50% 90%;
	}
	.tail {
		transform-origin: 0% 50%;
	}

	@media (prefers-reduced-motion: no-preference) {
		.active .swell.back {
			animation: roll 6s linear infinite;
		}
		.active .swell.front {
			animation: roll 4.2s linear infinite reverse;
		}
		.active .bob {
			animation: bob 3.2s ease-in-out var(--d, 0s) infinite alternate;
		}
		.active .float {
			animation: float 1.6s ease-in-out var(--d) infinite alternate;
		}
		/* each fish swims its own stretch, head first (its scale turns it), fading in and out */
		.active .fish {
			animation: swim var(--dur) linear var(--d) infinite;
		}
		.active .tail {
			animation: wag 0.45s ease-in-out infinite alternate;
		}
		.active .light {
			animation: blink 2.4s steps(1) infinite;
		}
	}
	/* one wavelength (20 units), so the loop is seamless */
	@keyframes roll {
		to {
			transform: translateX(20px);
		}
	}
	@keyframes bob {
		from {
			transform: translateY(-0.8px) rotate(-1.6deg);
		}
		to {
			transform: translateY(0.8px) rotate(1.4deg);
		}
	}
	@keyframes float {
		to {
			transform: translateY(1.2px);
		}
	}
	@keyframes swim {
		0% {
			opacity: 0;
			transform: translate(60px, 0);
		}
		10% {
			opacity: 1;
		}
		50% {
			transform: translate(0, -2px);
		}
		90% {
			opacity: 1;
		}
		100% {
			opacity: 0;
			transform: translate(-60px, 1px);
		}
	}
	@keyframes wag {
		from {
			transform: scaleY(0.8) rotate(-8deg);
		}
		to {
			transform: scaleY(1) rotate(8deg);
		}
	}
	@keyframes blink {
		50% {
			opacity: 0.3;
		}
	}
</style>
