<svelte:options namespace="svg" />

<script>
	// Miracle on 34th Street (house 24, the top of the hill): the grand finale.
	// Kept subtle: a kindly old man with a white beard, and letters to Santa.
	// On hover: he pops up at the top window, waves and winks. Letters to Santa
	// start flying out of every other window, a trickle then a flood (the sacks of
	// mail in the courtroom), and swirl up into a star above the roof. The star
	// flares and fireworks go off around it. (The light wave through the village and
	// the closing words are in Village.svelte.)
	// w: house width; peak: y of the roof's peak (over the snow); cols: window x's;
	// floorsY: window y's, bottom floor first; wh: window height; side: which side of
	// the tower the star shines (the one with more open sky), 1 right, -1 left.
	let { w, peak, cols, floorsY, wh, side = 1, active = false } = $props();

	const K = 1.85; // characters are drawn bigger than life, at the same scale on every house
	const uid = $props.id();

	const mid = $derived(Math.floor(cols.length / 2));
	const kris = $derived({ x: cols[mid], y: floorsY.at(-1) });
	// in the open sky beside the top of the tower (above it is the page's title)
	const star = $derived({ x: w / 2 + side * 1.7 * w, y: peak + 34 });

	// a steady pseudo-random number in [0, 1) for letter i, property k
	const rnd = (i, k) => (((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1) + 1) % 1;

	// every window but his sends letters; they leave further and further apart at
	// first, then closer and closer together: a trickle, then a flood
	const N = 44;
	const letters = $derived.by(() => {
		const wins = floorsY
			.flatMap((y) => cols.map((x) => ({ x, y })))
			.filter((p) => p.x !== kris.x || p.y !== kris.y);
		return Array.from({ length: N }, (_, i) => {
			const from = wins[Math.floor(rnd(i, 1) * wins.length)];
			const side = from.x < w / 2 ? -1 : 1;
			return {
				i,
				x: from.x,
				y: from.y,
				dx: star.x - from.x + (rnd(i, 2) - 0.5) * 10,
				dy: star.y - from.y + (rnd(i, 3) - 0.5) * 10,
				side: side * (10 + rnd(i, 4) * 18),
				spin: (rnd(i, 5) - 0.5) * 900,
				d: 1 + 3.6 * Math.sqrt(i / N)
			};
		});
	});

	// fireworks around the star: [x in house widths from the star, y below it, delay s]
	const BURSTS = [
		[0.55, -30, 0],
		[-0.6, 25, 0.4],
		[0.75, 45, 0.8],
		[-0.35, -45, 1.2],
		[0.2, 80, 1.6],
		[0.95, 5, 2]
	];
	const COLORS = ['#ffd166', '#F87575', '#21BDC2', '#FFB7C3', '#fffbf3', '#c3acce'];
	const RAYS = 16;
	// the star: 5 points
	const STAR = Array.from({ length: 10 }, (_, i) => {
		const r = i % 2 ? 5.6 : 13;
		const a = (Math.PI / 5) * i - Math.PI / 2;
		return `${(r * Math.cos(a)).toFixed(2)},${(r * Math.sin(a)).toFixed(2)}`;
	}).join(' ');
</script>

<g class="miracle" class:active aria-hidden="true">
	<!-- the kindly old man at the top window -->
	<g transform={`translate(${kris.x},${kris.y})`}>
		<clipPath id={`${uid}-sill`}>
			<rect x="-30" y="-60" width="60" height={60 + wh / 2} />
		</clipPath>
		<g clip-path={`url(#${uid}-sill)`}>
			<g transform={`translate(0,${wh / 2}) scale(${K})`}>
				<g class="pop">
					<!-- a dark grey overcoat, a red scarf -->
					<path d="M-3.4,0V-4.6Q-3.4,-7 0,-7.1Q3.4,-7 3.4,-4.6V0Z" class="coat" />
					<path d="M-2,-7L0,-5.4L2,-7L1.6,-6.2L0,-4.8L-1.6,-6.2Z" class="scarf" />
					<!-- the cane's crook, at his side -->
					<path d="M-4.3,0V-5.4Q-4.3,-6.8 -5.4,-6.8Q-6.4,-6.8 -6.4,-5.8" class="cane" />
					<g class="wave">
						<path d="M3,-5.8L4.8,-8.8" class="sleeve" />
						<circle cx="5" cy="-9.2" r="0.7" class="skin" />
					</g>
					<!-- white hair, a full white beard, round glasses, rosy cheeks -->
					<circle cx="0" cy="-9.6" r="2.3" class="skin" />
					<path
						d="M-2.5,-9.8Q-2.8,-12.2 0,-12.3Q2.8,-12.2 2.5,-9.8Q2,-11.2 0,-11.2Q-2,-11.2 -2.5,-9.8Z"
						class="white"
					/>
					<path
						d="M-2.3,-9.4Q-2.6,-6.6 0,-5.7Q2.6,-6.6 2.3,-9.4Q1.6,-8 0,-8.3Q-1.6,-8 -2.3,-9.4Z"
						class="white"
					/>
					<path d="M-1.3,-8.4Q0,-8.9 1.3,-8.4Q0,-8 -1.3,-8.4Z" class="white" />
					<path d="M-0.6,-7.6Q0,-7.2 0.6,-7.6" class="line" />
					<circle cx="-0.85" cy="-9.9" r="0.7" class="specs" />
					<circle cx="0.85" cy="-9.9" r="0.7" class="specs" />
					<circle cx="-0.85" cy="-9.9" r="0.22" class="ink" />
					<g class="wink-eye">
						<circle cx="0.85" cy="-9.9" r="0.22" class="ink" />
					</g>
					<path d="M0.45,-9.9Q0.85,-9.6 1.25,-9.9" class="line wink" />
					<circle cx="-1.6" cy="-9.1" r="0.4" class="cheek" />
					<circle cx="1.6" cy="-9.1" r="0.4" class="cheek" />
				</g>
			</g>
		</g>
	</g>

	<!-- letters to Santa fly out of the windows and swirl up into the star -->
	{#each letters as l (l.i)}
		<g transform={`translate(${l.x},${l.y})`}>
			<g class="lx" style:--dx={`${l.dx}px`} style:--side={`${l.side}px`} style:--d={`${l.d}s`}>
				<g class="ly" style:--dy={`${l.dy}px`} style:--d={`${l.d}s`}>
					<g class="letter" style:--spin={`${l.spin}deg`} style:--d={`${l.d}s`}>
						<g transform="scale(1.5)">
							<rect x="-2.5" y="-1.7" width="5" height="3.4" rx="0.3" class="env" />
							<path d="M-2.5,-1.7L0,0.2L2.5,-1.7" class="flap" />
							<rect x="1.1" y="-1.3" width="0.9" height="0.9" class="stamp" />
						</g>
					</g>
				</g>
			</g>
		</g>
	{/each}

	<!-- the star they make, above the roof -->
	<g transform={`translate(${star.x},${star.y})`}>
		<g class="star">
			<circle r="46" fill={`url(#${uid}-glow)`} class="halo" />
			<g class="twinkle">
				<polygon points={STAR} class="star-body" />
				<polygon points={STAR} class="star-shine" transform="scale(0.55)" />
			</g>
		</g>
		<!-- the flare when the last letter arrives -->
		<circle r="12" class="flare" />
	</g>

	<!-- fireworks around it -->
	{#each BURSTS as [bx, by, bd], b (b)}
		<g transform={`translate(${star.x + side * bx * w},${star.y + by})`}>
			<g class="burst" style:--d={`${6.4 + bd}s`}>
				{#each Array(RAYS) as _, r (r)}
					<g transform={`rotate(${(360 / RAYS) * r + b * 7})`}>
						<circle
							r={r % 2 ? 1.8 : 2.4}
							class="spark"
							fill={COLORS[(b + r) % COLORS.length]}
							style:--far={`${r % 2 ? 24 : 34}px`}
						/>
					</g>
				{/each}
			</g>
		</g>
	{/each}

	<defs>
		<radialGradient id={`${uid}-glow`}>
			<stop offset="0" stop-color="#fff2c4" stop-opacity="0.9" />
			<stop offset="0.35" stop-color="#ffd166" stop-opacity="0.45" />
			<stop offset="1" stop-color="#ffd166" stop-opacity="0" />
		</radialGradient>
	</defs>
</g>

<style>
	.ink {
		fill: #2a1a10;
	}
	.line {
		fill: none;
		stroke: #2a1a10;
		stroke-width: 0.25;
		stroke-linecap: round;
	}
	.skin {
		fill: #f3cfa8;
		stroke: #2a1a10;
		stroke-width: 0.25;
	}
	.coat {
		fill: #4a4a52;
		stroke: #26262c;
		stroke-width: 0.22;
	}
	.sleeve {
		fill: none;
		stroke: #4a4a52;
		stroke-width: 1.3;
		stroke-linecap: round;
	}
	.scarf {
		fill: #b8322d;
	}
	.cane {
		fill: none;
		stroke: #6b3f22;
		stroke-width: 0.6;
		stroke-linecap: round;
	}
	.white {
		fill: #f7f4ee;
		stroke: #cfc8bc;
		stroke-width: 0.15;
	}
	.specs {
		fill: none;
		stroke: #7a6a50;
		stroke-width: 0.2;
	}
	.cheek {
		fill: #e88a8a;
		opacity: 0.7;
	}
	.wink {
		opacity: 0;
	}
	.env {
		fill: #fffbf3;
		stroke: #b9ab94;
		stroke-width: 0.2;
	}
	.flap {
		fill: none;
		stroke: #b9ab94;
		stroke-width: 0.2;
	}
	.stamp {
		fill: #d36135;
	}
	.star-body {
		fill: #ffd166;
		stroke: #fff2c4;
		stroke-width: 0.8;
		stroke-linejoin: round;
	}
	.star-shine {
		fill: #fff6d8;
		opacity: 0.8;
	}
	.flare {
		fill: #fffbf3;
		opacity: 0;
	}

	/* hidden until hovered */
	.pop {
		transform: translateY(16px);
	}
	.lx,
	.star,
	.spark {
		opacity: 0;
	}

	/* he pops up, waves, and winks */
	.active .pop {
		animation: pop 0.4s cubic-bezier(0.3, 1.5, 0.5, 1) 0.2s both;
	}
	@keyframes pop {
		to {
			transform: none;
		}
	}
	.wave {
		transform-origin: 3px -5.8px;
	}
	.active .wave {
		animation: wave 0.3s ease-in-out 0.6s 4 alternate;
	}
	@keyframes wave {
		to {
			transform: rotate(-28deg);
		}
	}
	.active .wink-eye {
		animation: blink 0.5s linear 1.9s;
	}
	.active .wink {
		animation: blink-line 0.5s linear 1.9s;
	}
	@keyframes blink {
		0%,
		100% {
			opacity: 1;
		}
		10%,
		90% {
			opacity: 0;
		}
	}
	@keyframes blink-line {
		0%,
		100% {
			opacity: 0;
		}
		10%,
		90% {
			opacity: 1;
		}
	}

	/* the letters: out sideways, then up into the star, spinning, shrinking as they
	   arrive */
	.active .lx {
		animation: lx 1.6s ease-in-out var(--d) both;
	}
	@keyframes lx {
		0% {
			opacity: 1;
			transform: none;
		}
		35% {
			transform: translateX(var(--side));
		}
		92% {
			opacity: 1;
		}
		100% {
			opacity: 0;
			transform: translateX(var(--dx));
		}
	}
	.active .ly {
		animation: ly 1.6s cubic-bezier(0.5, 0, 0.7, 1) var(--d) both;
	}
	@keyframes ly {
		0% {
			transform: none;
		}
		100% {
			transform: translateY(var(--dy));
		}
	}
	.active .letter {
		animation: letter 1.6s linear var(--d) both;
	}
	@keyframes letter {
		0% {
			transform: scale(0.4);
		}
		15% {
			transform: scale(1) rotate(calc(var(--spin) * 0.15));
		}
		100% {
			transform: scale(0.35) rotate(var(--spin));
		}
	}

	/* the star gathers as they arrive, flares, then shines on */
	.active .star {
		animation:
			gather 4.6s ease-in 1.8s both,
			flare-star 0.6s ease-out 6.3s;
	}
	@keyframes gather {
		0% {
			opacity: 0;
			transform: scale(0.15);
		}
		100% {
			opacity: 1;
			transform: none;
		}
	}
	@keyframes flare-star {
		40% {
			transform: scale(1.35);
		}
	}
	.active .flare {
		animation: flare 0.9s ease-out 6.3s;
	}
	@keyframes flare {
		0% {
			opacity: 0.95;
			transform: scale(0.4);
		}
		100% {
			opacity: 0;
			transform: scale(4.5);
		}
	}
	.active .twinkle {
		animation: twinkle 1.6s ease-in-out 6.9s infinite alternate;
	}
	@keyframes twinkle {
		from {
			transform: rotate(-6deg) scale(0.96);
		}
		to {
			transform: rotate(6deg) scale(1.05);
		}
	}
	.active .halo {
		animation: halo 1.6s ease-in-out 6.9s infinite alternate;
	}
	@keyframes halo {
		to {
			opacity: 0.6;
		}
	}

	/* fireworks: each burst blooms, then again every 3s while hovered */
	.active .spark {
		animation: spark 3s ease-out var(--d) infinite;
	}
	.active .burst {
		animation: fall 3s ease-in var(--d) infinite;
	}
	@keyframes spark {
		0% {
			opacity: 1;
			transform: none;
		}
		30% {
			opacity: 1;
		}
		45%,
		100% {
			opacity: 0;
			transform: translateX(var(--far));
		}
	}
	@keyframes fall {
		0% {
			transform: none;
		}
		45%,
		100% {
			transform: translateY(6px);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.active .pop,
		.active .star {
			animation: none;
			transform: none;
			opacity: 1;
		}
		.active .wave,
		.active .wink-eye,
		.active .wink,
		.active .lx,
		.active .ly,
		.active .letter,
		.active .flare,
		.active .twinkle,
		.active .halo,
		.active .spark,
		.active .burst {
			animation: none;
		}
	}
</style>
