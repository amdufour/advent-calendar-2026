<svelte:options namespace="svg" />

<script>
	// Rudolph the Red-Nosed Reindeer (1964 special; house 13, pointed roof), kept subtle.
	// On hover: fog rolls over the roof, hiding a young reindeer on the peak; his nose
	// lights up red and the fog parts; a big white furry snow monster rises behind the
	// right of the roof; a sleigh pulled by two reindeer pulls up in the sky, he leaps
	// to the front and they fly off, led by his nose; then the monster reaches over
	// and sets a star on the peak.
	// w: house width; roofAt(x): y of the roof top (over the snow) at x.
	let { w, roofAt, active = false } = $props();

	const K = 1.85; // characters are drawn bigger than life, at the same scale on every house
	const uid = $props.id();

	const peak = $derived({ x: w / 2, y: roofAt(w / 2) });
	// the sleigh pulls up high above the right of the peak (clear of the monster's head);
	// he leaps to the front of the team
	const team = $derived({ x: peak.x + 26, y: peak.y - 32 });
	const FRONT = -23; // the lead spot, ahead of the two reindeer (team units)
	const leap = $derived({ x: team.x + FRONT * K - peak.x, y: team.y - peak.y });

	// the monster stands behind the right of the roof (only what's above it shows)
	const mon = $derived({ x: w * 0.8, y: roofAt(w * 0.8) + 3 });
	const sky = $derived.by(() => {
		const xs = Array.from({ length: 25 }, (_, i) => -6 + ((w + 12) * i) / 24);
		const line = xs.map((x) => `L${x},${roofAt(Math.min(w, Math.max(0, x)))}`).join('');
		return `M-40,${roofAt(0)}${line}L${w + 40},${roofAt(w)}V-400H-40Z`;
	});
	// the star he sets on the peak, and his arm reaching for it (monster units)
	const star = $derived({ x: peak.x, y: peak.y - 6.5 }); // sits on the tip
	const SHOULDER = [-4.2, -12];
	const hand = $derived([(star.x - mon.x) / K, (star.y - mon.y) / K]);
	const STAR = 'M0,-3.2L0.9,-1L3.1,-1L1.4,0.4L2,2.7L0,1.3L-2,2.7L-1.4,0.4L-3.1,-1L-0.9,-1Z';

	// the monster's furry outline: a tall blob with tufts all round
	const FUR = (() => {
		const n = 36;
		const pts = Array.from({ length: n }, (_, i) => {
			const a = (i / n) * Math.PI * 2;
			const r = i % 2 ? 0.9 : 1;
			return [Math.sin(a) * 6.2 * r, -9.5 - Math.cos(a) * 9.5 * r];
		});
		return `M${pts.map((p) => p.map((v) => v.toFixed(2)).join(',')).join('L')}Z`;
	})();
	// fog banks: [x (fraction of w), y offset from the peak, rx, ry]
	const FOG_L = [
		[0.1, -4, 26, 5],
		[0.3, 4, 22, 4.5],
		[0.2, -12, 18, 4],
		[0.42, -12, 16, 8]
	];
	const FOG_R = [
		[0.9, -6, 24, 5],
		[0.72, 3, 22, 4.5],
		[0.8, -13, 18, 4],
		[0.58, -14, 16, 8]
	];
</script>

<!-- a young reindeer, facing left (feet at 0,0); lead: the one with the nose -->
{#snippet deer(lead)}
	<path d="M3.4,-4.4Q4.2,-4.9 4.1,-4.2" class="tail" />
	<path d="M-2.2,-3L-2.6,0M-1.2,-3L-1,0M1.4,-3L1.2,0M2.4,-3L2.7,0" class="leg" />
	<ellipse cx="0" cy="-4.2" rx="3.6" ry="1.9" class="fur" />
	<path d="M-2.4,-5.2L-3.6,-7.2" class="neck" />
	<path
		d="M-3.4,-9.6L-3.1,-11.2M-3.1,-11.2L-3.8,-11.9M-3.1,-11.2L-2.5,-12M-4.2,-9.6L-4.7,-11M-4.7,-11L-5.3,-11.5"
		class="antler"
	/>
	<ellipse cx="-4.2" cy="-8.1" rx="1.5" ry="1.15" class="fur" />
	<path d="M-3.2,-8.9L-2,-9.5L-2.9,-8.3Z" class="fur" />
	<ellipse cx="-5.4" cy="-7.7" rx="1" ry="0.75" class="fur" />
	<circle cx="-4.4" cy="-8.4" r="0.22" class="ink" />
	<circle cx="-6.3" cy="-7.7" r="0.5" class="nose" />
	{#if lead}
		<circle cx="-6.3" cy="-7.7" r="4.5" fill={`url(#${uid}-glow)`} class="halo" />
		<circle cx="-6.3" cy="-7.7" r="0.62" class="red" />
	{/if}
{/snippet}

<g class="rudolph" class:active aria-hidden="true">
	<defs>
		<radialGradient id={`${uid}-glow`}>
			<stop offset="0" stop-color="#ff3b3b" stop-opacity="0.85" />
			<stop offset="0.35" stop-color="#ff3b3b" stop-opacity="0.35" />
			<stop offset="1" stop-color="#ff3b3b" stop-opacity="0" />
		</radialGradient>
		<radialGradient id={`${uid}-shine`}>
			<stop offset="0" stop-color="#fffbe0" stop-opacity="1" />
			<stop offset="0.4" stop-color="#ffd34d" stop-opacity="0.6" />
			<stop offset="1" stop-color="#ffd34d" stop-opacity="0" />
		</radialGradient>
		<filter id={`${uid}-fog`} x="-50%" y="-100%" width="200%" height="300%">
			<feGaussianBlur stdDeviation="2.2" />
		</filter>
		<clipPath id={`${uid}-sky`}><path d={sky} /></clipPath>
	</defs>

	<!-- the snow monster, rising behind the roof -->
	<g clip-path={`url(#${uid}-sky)`}>
		<g transform={`translate(${mon.x},${mon.y}) scale(${K})`}>
			<g class="monster">
				<g class="sway">
					<path d={FUR} class="mfur" />
					<!-- goofy face: little dark eyes, big grin with two teeth -->
					<path d="M-3.3,-15L-2,-15.6M0.1,-15.2L-1,-15.7" class="mbrow" />
					<circle cx="-2.5" cy="-14.2" r="0.55" class="ink" />
					<circle cx="-0.4" cy="-14.3" r="0.55" class="ink" />
					<ellipse cx="-1.5" cy="-12.6" rx="0.8" ry="0.55" class="mnose" />
					<path d="M-4.4,-11Q-1.6,-7.4 1.4,-11Q-1.5,-10 -4.4,-11Z" class="mouth" />
					<path d="M-3,-10.7L-2.6,-9.8L-2.2,-10.6ZM-0.6,-10.6L-0.2,-9.8L0.2,-10.7Z" class="tooth" />
				</g>
			</g>
		</g>
	</g>
	<!-- his arm, reaching over to set the star on the peak (not cut off by the roof) -->
	<g transform={`translate(${mon.x},${mon.y}) scale(${K})`}>
		<g class="reach" style:transform-origin={`${SHOULDER[0]}px ${SHOULDER[1]}px`}>
			<path d={`M${SHOULDER.join(',')}L${hand.join(',')}`} class="arm-edge" />
			<path d={`M${SHOULDER.join(',')}L${hand.join(',')}`} class="arm" />
			<g transform={`translate(${hand.join(',')})`}>
				<path d={STAR} transform={`scale(${2.6 / K})`} class="star held" />
				<circle cx="0.4" cy="0.9" r="1.3" class="mfur" />
			</g>
		</g>
	</g>
	<!-- the star on the peak -->
	<g transform={`translate(${star.x},${star.y}) scale(2.6)`}>
		<circle r="9" fill={`url(#${uid}-shine)`} class="shine" />
		<path d={STAR} class="star placed" />
	</g>

	<!-- the sleigh and its team, pulling up in the sky, then flying off -->
	<g transform={`translate(${team.x},${team.y})`}>
		<g class="fly">
			<g class="arrive">
				<g class="bob">
					<g transform={`scale(${K})`}>
						<path d="M0.6,-3.4L-9.6,-7.4L-17.6,-7.4" class="reins" />
						<g transform="translate(-7,0)">{@render deer(false)}</g>
						<g transform="translate(-15,0)">{@render deer(false)}</g>
						<!-- a little red sleigh, Santa and his sack -->
						<circle cx="4.2" cy="-5.2" r="1.5" class="sack" />
						<circle cx="7" cy="-6.6" r="1.4" class="santa" />
						<circle cx="7" cy="-8.3" r="0.8" class="face" />
						<path d="M6.2,-8.6Q7,-10.2 7.8,-8.6Z" class="santa" />
						<path
							d="M0,-1.2Q-0.8,-3.2 0.6,-4H6V-6.4Q8.6,-6.6 8.4,-3.6Q8.2,-1.2 6.4,-1.2Z"
							class="sleigh"
						/>
						<path d="M-1.2,0H8Q9.2,0 9,-1.2M1.4,-1.2V0M6.4,-1.2V0" class="runner" />
					</g>
				</g>
			</g>
		</g>
	</g>

	<!-- the young reindeer on the peak: his nose lights up, then he leaps to lead them -->
	<g
		transform={`translate(${peak.x},${peak.y})`}
		style:--lx={`${leap.x}px`}
		style:--ly={`${leap.y}px`}
	>
		<g class="fly">
			<g class="leap-x">
				<g class="leap-y">
					<g class="appear">
						<g transform={`scale(${K})`}>
							<g class="lead">{@render deer(true)}</g>
						</g>
					</g>
				</g>
			</g>
		</g>
	</g>

	<!-- the fog rolls in from both sides, then parts -->
	<g filter={`url(#${uid}-fog)`}>
		<g class="fog fog-l">
			{#each FOG_L as [fx, fy, rx, ry], i (i)}
				<ellipse cx={fx * w} cy={peak.y + fy} {rx} {ry} class="mist" />
			{/each}
		</g>
		<g class="fog fog-r">
			{#each FOG_R as [fx, fy, rx, ry], i (i)}
				<ellipse cx={fx * w} cy={peak.y + fy} {rx} {ry} class="mist" />
			{/each}
		</g>
	</g>
	<!-- his nose shining through the fog -->
	<circle
		cx={peak.x - 6.3 * K}
		cy={peak.y - 7.7 * K}
		r={7 * K}
		fill={`url(#${uid}-glow)`}
		class="beam"
	/>
</g>

<style>
	.ink {
		fill: #2a1a10;
	}
	.fur {
		fill: #9a6a3f;
		stroke: #2a1a10;
		stroke-width: 0.25;
	}
	.leg,
	.neck {
		fill: none;
		stroke: #7a5230;
		stroke-linecap: round;
	}
	.leg {
		stroke-width: 0.6;
	}
	.neck {
		stroke: #9a6a3f;
		stroke-width: 1.3;
	}
	.antler {
		fill: none;
		stroke: #c9a36b;
		stroke-width: 0.35;
		stroke-linecap: round;
	}
	.tail {
		fill: none;
		stroke: #f4efe6;
		stroke-width: 0.7;
		stroke-linecap: round;
	}
	.nose {
		fill: #3a2620;
	}
	.red {
		fill: #e3262f;
		stroke: #ff8a8a;
		stroke-width: 0.15;
	}
	.reins {
		fill: none;
		stroke: #6b4226;
		stroke-width: 0.25;
	}
	.sleigh {
		fill: #c62f2f;
		stroke: #2a1a10;
		stroke-width: 0.25;
	}
	.runner {
		fill: none;
		stroke: #c9a24a;
		stroke-width: 0.4;
		stroke-linecap: round;
	}
	.santa {
		fill: #c62f2f;
	}
	.face {
		fill: #efcaa9;
	}
	.sack {
		fill: #8a6a3f;
	}
	.mfur {
		fill: #f6f8fb;
		stroke: #b9c3cf;
		stroke-width: 0.3;
	}
	.mbrow {
		fill: none;
		stroke: #8a94a3;
		stroke-width: 0.45;
		stroke-linecap: round;
	}
	.mnose {
		fill: #3a3f55;
	}
	.mouth {
		fill: #5a1e2a;
	}
	.tooth {
		fill: #fff;
	}
	.arm,
	.arm-edge {
		fill: none;
		stroke-linecap: round;
	}
	.arm {
		stroke: #f6f8fb;
		stroke-width: 2.4;
	}
	.arm-edge {
		stroke: #b9c3cf;
		stroke-width: 3;
	}
	.star {
		fill: #ffd34d;
		stroke: #c98a1e;
		stroke-width: 0.3;
	}
	.mist {
		fill: #e6edf5;
	}

	/* hidden until hovered */
	.monster {
		transform: translateY(22px);
	}
	.appear,
	.red,
	.halo,
	.reach,
	.placed,
	.fog,
	.beam,
	.arrive {
		opacity: 0;
	}

	/* the fog rolls in, hangs over the roof, then parts */
	.active .fog-l {
		animation: fog-l 2.6s ease-in-out both;
	}
	.active .fog-r {
		animation: fog-r 2.6s ease-in-out both;
	}
	@keyframes fog-l {
		0% {
			opacity: 0;
			transform: translateX(-30px);
		}
		30%,
		65% {
			opacity: 0.92;
			transform: none;
		}
		100% {
			opacity: 0;
			transform: translateX(-45px);
		}
	}
	@keyframes fog-r {
		0% {
			opacity: 0;
			transform: translateX(30px);
		}
		30%,
		65% {
			opacity: 0.92;
			transform: none;
		}
		100% {
			opacity: 0;
			transform: translateX(45px);
		}
	}

	/* the reindeer on the peak, and his nose lighting up */
	.active .appear {
		animation: appear 0.4s ease-out 0.2s both;
	}
	@keyframes appear {
		to {
			opacity: 1;
		}
	}
	.active .red {
		animation: appear 0.3s ease-in 1s forwards;
	}
	.halo {
		transform-box: fill-box;
		transform-origin: 50% 50%;
	}
	.active .halo {
		animation:
			appear 0.4s ease-in 1s forwards,
			pulse 0.7s ease-in-out 1.4s infinite alternate;
	}
	@keyframes pulse {
		from {
			transform: scale(0.85);
		}
		to {
			transform: scale(1.2);
		}
	}

	.beam {
		transform-box: fill-box;
		transform-origin: 50% 50%;
	}
	.active .beam {
		animation: beam 1.6s ease-in-out 1s both;
	}
	@keyframes beam {
		0% {
			opacity: 0;
			transform: scale(0.6);
		}
		25%,
		55% {
			opacity: 1;
			transform: none;
		}
		100% {
			opacity: 0;
			transform: scale(1.2);
		}
	}

	/* the monster rises behind the roof */
	.active .monster {
		animation: rise 0.8s ease-out 2s both;
	}
	@keyframes rise {
		from {
			transform: translateY(22px);
		}
		to {
			transform: none;
		}
	}
	.sway {
		transform-box: fill-box;
		transform-origin: 50% 100%;
	}
	.active .sway {
		animation: sway 1.8s ease-in-out 2.8s infinite alternate;
	}
	@keyframes sway {
		from {
			transform: rotate(-2deg);
		}
		to {
			transform: rotate(2deg);
		}
	}

	/* the sleigh pulls up... */
	.active .arrive {
		animation: arrive 0.8s ease-out 2.2s both;
	}
	@keyframes arrive {
		from {
			opacity: 0;
			transform: translate(60px, -8px);
		}
		25% {
			opacity: 1;
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	.active .bob {
		animation: bob 0.6s ease-in-out 3s infinite alternate;
	}
	@keyframes bob {
		to {
			transform: translateY(-1px);
		}
	}
	/* ...he leaps to the front... */
	.active .leap-x {
		animation: leap-x 0.5s linear 3.1s both;
	}
	@keyframes leap-x {
		to {
			transform: translateX(var(--lx));
		}
	}
	.active .leap-y {
		animation: leap-y 0.5s linear 3.1s both;
	}
	@keyframes leap-y {
		0% {
			transform: none;
			animation-timing-function: ease-out;
		}
		50% {
			transform: translateY(calc(var(--ly) - 6px));
			animation-timing-function: ease-in;
		}
		100% {
			transform: translateY(var(--ly));
		}
	}
	/* ...and they fly off, up and away to the left */
	/* (far enough to leave the screen in every layout, picking up speed as they go) */
	.active .fly {
		animation: fly 4.5s cubic-bezier(0.5, 0, 0.9, 0.6) 3.7s forwards;
	}
	@keyframes fly {
		to {
			transform: translate(-1400px, -420px);
		}
	}

	/* the monster reaches over and sets the star on the peak */
	.reach {
		transform: scale(0.3) rotate(50deg);
	}
	.active .reach {
		animation: reach 1.2s ease-in-out 4.5s both;
	}
	@keyframes reach {
		0% {
			opacity: 1;
			transform: scale(0.3) rotate(50deg);
		}
		45%,
		60% {
			opacity: 1;
			transform: none;
		}
		100% {
			opacity: 0;
			transform: scale(0.3) rotate(50deg);
		}
	}
	.active .held {
		animation: swap-out 0.01s linear 5.1s forwards;
	}
	@keyframes swap-out {
		to {
			opacity: 0;
		}
	}
	/* once on the peak, it glows */
	.shine {
		opacity: 0;
		transform-box: fill-box;
		transform-origin: 50% 50%;
	}
	.active .shine {
		animation:
			appear 0.5s ease-out 5.1s forwards,
			shine 1.6s ease-in-out 5.6s infinite alternate;
	}
	@keyframes shine {
		from {
			transform: scale(0.85);
		}
		to {
			transform: scale(1.15);
		}
	}
	.placed {
		transform-box: fill-box;
		transform-origin: 50% 50%;
	}
	.active .placed {
		animation:
			appear 0.01s linear 5.1s forwards,
			twinkle 1.4s ease-in-out 5.6s infinite alternate;
	}
	@keyframes twinkle {
		from {
			transform: scale(1) rotate(0deg);
		}
		to {
			transform: scale(1.15) rotate(8deg);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.active .fog-l,
		.active .fog-r,
		.active .beam,
		.active .appear,
		.active .red,
		.active .halo,
		.active .monster,
		.active .sway,
		.active .arrive,
		.active .bob,
		.active .leap-x,
		.active .leap-y,
		.active .fly,
		.active .reach,
		.active .held,
		.active .shine,
		.active .placed {
			animation: none;
		}
		/* hovered: his nose aglow on the peak, the monster behind the roof */
		.active .appear,
		.active .red,
		.active .halo {
			opacity: 1;
		}
		.active .monster {
			transform: none;
		}
	}
</style>
