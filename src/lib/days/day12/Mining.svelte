<script>
	// Mining, along the whole strip: nodule collectors crawling over the abyssal plain (near ones
	// big, far ones small and faint), each with its riser pipe up to a ship out of sight and a
	// cloud of silt behind it; metal nodules everywhere; and a dumbo octopus (a deep-sea octopus
	// of these plains, with ear-like fins) watching the one in the middle.
	// Same style as the village's easter eggs; it moves while `active`.
	let { active = false } = $props();
	const uid = $props.id();

	function random(seed = 7) {
		return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
	}
	const rnd = random(5);

	// nodules on the seabed: x, size; near ones lower and bigger
	const NODULES = Array.from({ length: 170 }, () => {
		const near = rnd();
		return { x: -1000 + rnd() * 2200, y: 79 + near * 9, r: 1.2 + near * 1.8 };
	}).sort((a, b) => a.y - b.y);
	// collectors: x, track line y, scale, crawl delay; far ones higher up the plain, smaller
	const MACHINES = [
		[-820, 78.5, 0.5],
		[-560, 83, 0.85],
		[-300, 78, 0.45],
		[-110, 82, 0.7],
		[0, 83, 1],
		[300, 78.5, 0.5],
		[470, 84, 0.9],
		[700, 78, 0.45],
		[900, 83, 0.8]
	]
		.map(([x, y, s], i) => ({ x, y, s, d: -(i * 2.3) % 9 }))
		.sort((a, b) => a.s - b.s);
	const PUFFS = [0, 1, 2, 3];
</script>

{#snippet collector(/** @type {string} */ id)}
	<!-- drawn with its tracks' middle at 0,0, the intake to the left -->
	<g transform="translate(-104,-83)">
		<path d="M104,62 C104,40 120,30 116,-60" fill="none" stroke="#2a1a10" stroke-width="4.2" />
		<path d="M104,62 C104,40 120,30 116,-60" fill="none" stroke="#7d8080" stroke-width="3" />
		<path d="M78,66 L36,56 L36,80 Z" fill={`url(#${id})`} class="beam" />
		{#each PUFFS as p (p)}
			<circle
				cx={128 + p * 3}
				cy="76"
				r="4"
				fill="#ded3de"
				class="puff"
				style:--p={`${p * 0.6}s`}
			/>
		{/each}
		<rect x="82" y="74" width="44" height="9" rx="4.5" fill="#3a343f" class="edge" />
		<path
			d="M86.5,78.5 H121.5"
			stroke="#7d8080"
			stroke-width="5"
			stroke-dasharray="1.6 1.6"
			class="tread"
		/>
		{#each [87, 96, 105, 114, 121] as wx (wx)}
			<circle cx={wx} cy="78.5" r="2.4" fill="#7d8080" class="edge" />
		{/each}
		<path d="M84,74 V64 Q84,61 87,61 H122 Q125,61 125,64 V74 Z" fill="#ffc857" class="edge" />
		<path d="M86,68 H123" stroke="#2a1a10" stroke-width="0.5" opacity="0.5" />
		<rect x="108" y="63.5" width="8" height="3" rx="0.6" fill="#2a1a10" opacity="0.6" />
		<path d="M84,70 H76 L72,81 H86 Z" fill="#e6aa68" class="edge" />
		<path d="M74,81 v1.6 M77,81 v1.6 M80,81 v1.6 M83,81 v1.6" stroke="#2a1a10" stroke-width="0.7" />
		<circle cx="80" cy="66" r="1.6" fill="#f1f3cf" class="edge" />
	</g>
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
		<linearGradient id={`${uid}-deep`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#0c2a45" />
			<stop offset="1" stop-color="#071a2c" />
		</linearGradient>
		<radialGradient id={`${uid}-beam`} cx="0" cy="0.5" r="1">
			<stop offset="0" stop-color="#ffc857" stop-opacity="0.45" />
			<stop offset="1" stop-color="#ffc857" stop-opacity="0" />
		</radialGradient>
	</defs>
	<rect x="-2000" width="4200" height="100" fill={`url(#${uid}-deep)`} />
	<!-- marine snow -->
	{#each Array.from({ length: 60 }, (_, i) => i) as i (i)}
		<circle
			cx={-1000 + ((i * 397) % 2200)}
			cy={6 + ((i * 53) % 60)}
			r="0.6"
			fill="#f2fbfc"
			opacity="0.35"
			class="snow"
			style:--d={`${-(i % 8)}s`}
		/>
	{/each}

	<!-- the plain, rising a little into the distance -->
	<rect x="-2000" y="76" width="4200" height="24" fill="#4b4450" />
	<path d="M-2000,76 H2200" stroke="#5a525f" stroke-width="1" />
	{#each NODULES as n, i (i)}
		<ellipse cx={n.x} cy={n.y - n.r * 0.3} rx={n.r} ry={n.r * 0.75} fill="#2b2530" class="edge" />
		<ellipse
			cx={n.x - n.r * 0.35}
			cy={n.y - n.r * 0.7}
			rx={n.r * 0.35}
			ry={n.r * 0.2}
			fill="#7c6c77"
		/>
	{/each}

	<!-- the collectors, far ones first, each crawling a little back and forth -->
	{#each MACHINES as m, i (i)}
		<g transform={`translate(${m.x + 104},${m.y}) scale(${m.s})`} opacity={m.s < 0.6 ? 0.6 : 1}>
			<g class="crawl" style:--d={`${m.d}s`}>{@render collector(`${uid}-beam`)}</g>
		</g>
	{/each}

	<!-- a dumbo octopus, hovering over a nodule by the middle collector, watching -->
	<g transform="translate(36,70)">
		<g class="hover">
			<g class="fin fin-l">
				<ellipse cx="-5.4" cy="-5" rx="3.2" ry="1.8" fill="#ffb7c3" class="edge" />
			</g>
			<g class="fin fin-r">
				<ellipse cx="5.4" cy="-5" rx="3.2" ry="1.8" fill="#ffb7c3" class="edge" />
			</g>
			<!-- its webbed arms, the tips curling out -->
			<path
				d="M-4.4,0 Q-6.6,3.6 -7.6,5.2 Q-5,4 -3.4,5.6 Q-1.8,3.8 0,5.8 Q1.8,3.8 3.4,5.6 Q5,4 7.6,5.2 Q6.6,3.6 4.4,0 Z"
				fill="#f4a3b2"
				class="edge"
			/>
			<path d="M-7.6,5.2 q-1,0.8 -0.4,1.6 M7.6,5.2 q1,0.8 0.4,1.6" class="tip" />
			<path
				d="M-4.6,0.6 Q-4.8,-10 0,-10.4 Q4.8,-10 4.6,0.6 Q0,2 -4.6,0.6 Z"
				fill="#ffb7c3"
				class="edge"
			/>
			<circle cx="-1.8" cy="-4" r="0.9" fill="#2a1a10" />
			<circle cx="1.8" cy="-4" r="0.9" fill="#2a1a10" />
			<circle cx="-1.5" cy="-4.3" r="0.3" fill="#f2fbfc" />
			<circle cx="2.1" cy="-4.3" r="0.3" fill="#f2fbfc" />
		</g>
	</g>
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
	.tip {
		fill: none;
		stroke: #2a1a10;
		stroke-width: 0.6;
		stroke-linecap: round;
	}
	.puff {
		opacity: 0;
	}
	.crawl,
	.puff,
	.hover,
	.fin,
	.snow {
		transform-box: fill-box;
		transform-origin: center;
	}
	.fin-l {
		transform-origin: 100% 50%;
	}
	.fin-r {
		transform-origin: 0% 50%;
	}

	@media (prefers-reduced-motion: no-preference) {
		.active .crawl {
			animation: crawl 9s ease-in-out var(--d) infinite alternate;
		}
		.active .tread {
			animation: tread 0.6s linear infinite;
		}
		.active .puff {
			animation: puff 2.4s ease-out var(--p) infinite;
		}
		.active .hover {
			animation: hover 2.6s ease-in-out infinite alternate;
		}
		.active .fin-l {
			animation: flap 0.7s ease-in-out infinite alternate;
		}
		.active .fin-r {
			animation: flap 0.7s ease-in-out infinite alternate-reverse;
		}
		.active .snow {
			animation: sink 8s linear var(--d) infinite;
		}
		.active .beam {
			animation: flicker 3s ease-in-out infinite alternate;
		}
	}
	@keyframes crawl {
		to {
			transform: translateX(-14px);
		}
	}
	@keyframes tread {
		to {
			stroke-dashoffset: 3.2;
		}
	}
	@keyframes puff {
		0% {
			opacity: 0.55;
			transform: translate(0, 0) scale(0.6);
		}
		100% {
			opacity: 0;
			transform: translate(14px, -10px) scale(2.2);
		}
	}
	@keyframes hover {
		to {
			transform: translateY(-2.5px);
		}
	}
	@keyframes flap {
		from {
			transform: rotate(-16deg);
		}
		to {
			transform: rotate(16deg);
		}
	}
	@keyframes sink {
		to {
			transform: translate(-6px, 40px);
		}
	}
	@keyframes flicker {
		to {
			opacity: 0.6;
		}
	}
</style>
