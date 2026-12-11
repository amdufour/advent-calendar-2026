<svelte:options namespace="svg" />

<script>
	// Christmas Vacation (house 17), kept subtle: a generic dad in glasses and a tan
	// parka, two extension-cord plugs, and a squirrel. The bulbs themselves are
	// LightShow.svelte; they wait for him (its delay, set in House.svelte).
	// On hover: he pops up at the middle top window holding a plug in each hand high
	// over his head; he pushes them together... nothing. His face falls, he pulls
	// them apart and shakes his head, tries again... nothing again, another shake of
	// the head, and a third time: a spark, and the house blazes (the
	// neighbours' windows flicker out). Then a squirrel bursts out of the garland near
	// the top of the roof, scurries down the slope, leaps down onto the sill of the
	// top-left window, turns to stare at him and sits there flicking its tail.
	// cols: window x's; cy: top floor's window y; wh: window height;
	// roofAt(x): y of the roof top at x (over the snow).
	let { w, cols, cy, wh, roofAt, active = false } = $props();

	const K = 1.85; // characters are drawn bigger than life, at the same scale on every house
	const uid = $props.id();

	const cx = $derived(cols[Math.floor(cols.length / 2)]);
	// the squirrel: out of the garland just left of the peak, down the slope to above
	// the top-left window, then a leap down onto that window's sill
	const from = $derived({ x: w / 2 - 6, y: roofAt(w / 2 - 6) + 1.5 });
	const to = $derived({ x: cols[0] + 4, y: roofAt(cols[0] + 4) + 1.5 });
	const land = $derived({ x: cols[0] - 1, y: cy + wh / 2 });
	const tilt = $derived((Math.atan2(to.y - from.y, from.x - to.x) * 180) / Math.PI);
</script>

<!-- a plug held up in a hand (hand at 0,0), prongs pointing in (+x), a bit of cord -->
{#snippet plug()}
	<path d="M-0.4,0.6Q-1.6,2.4 -1.2,4.4" class="cord" />
	<rect x="-0.3" y="-0.75" width="1.7" height="1.5" rx="0.3" class="plug" />
	<path d="M1.4,-0.4H2.1M1.4,0.4H2.1" class="prong" />
	<circle cx="0" cy="0" r="0.8" class="skin" />
{/snippet}

<g class="vacation" class:active aria-hidden="true">
	<!-- the dad at the middle top window -->
	<g transform={`translate(${cx},${cy})`}>
		<clipPath id={`${uid}-sill`}>
			<rect x="-30" y="-60" width="60" height={60 + wh / 2} />
		</clipPath>
		<g clip-path={`url(#${uid}-sill)`}>
			<g transform={`translate(0,${wh / 2}) scale(${K})`}>
				<g class="pop">
					<!-- tan parka with a fleece collar -->
					<path d="M-3.3,0V-4.6Q-3.3,-6.9 0,-7.1Q3.3,-6.9 3.3,-4.6V0Z" class="parka" />
					<path d="M0,-7V0" class="seam" />
					<path d="M-2.3,-6.9Q0,-5.6 2.3,-6.9" class="fleece" />
					<!-- arms up, a plug in each hand; they swing in to meet over his head -->
					<g class="arm arm-l">
						<path d="M-2.8,-6L-5.4,-12.8" class="sleeve" />
						<g transform="translate(-5.4,-13.1) rotate(-25)">{@render plug()}</g>
					</g>
					<g class="arm arm-r">
						<path d="M2.8,-6L5.4,-12.8" class="sleeve" />
						<g transform="translate(5.4,-13.1) scale(-1,1) rotate(-25)">{@render plug()}</g>
					</g>
					<g class="head">
						<circle cx="0" cy="-9.8" r="2.5" class="skin" />
						<!-- neat side-parted brown hair -->
						<path
							d="M-2.5,-10.1Q-2.7,-12.5 0,-12.5Q2.6,-12.5 2.5,-10.3Q1.4,-11.8 -0.8,-11.6Q-1.8,-11.4 -2.5,-10.1Z"
							class="hair"
						/>
						<!-- glasses -->
						<circle cx="-1" cy="-10" r="0.8" class="glasses" />
						<circle cx="1" cy="-10" r="0.8" class="glasses" />
						<path d="M-0.2,-10.1H0.2" class="glasses" />
						<circle cx="-1" cy="-10" r="0.25" class="ink" />
						<circle cx="1" cy="-10" r="0.25" class="ink" />
						<!-- hopeful grin / let down / beaming -->
						<path d="M-1.2,-8.6Q0,-7.4 1.2,-8.6Z" class="grin" />
						<path d="M-0.9,-8Q0,-8.6 0.9,-8" class="frown" />
					</g>
				</g>
				<!-- the spark when it finally works (in his coordinates, over his head) -->
				<g transform="translate(0,-14.3)">
					<path d="M0,-1.8L0.4,-0.4L1.8,0L0.4,0.4L0,1.8L-0.4,0.4L-1.8,0L-0.4,-0.4Z" class="spark" />
				</g>
			</g>
		</g>
	</g>

	<!-- the squirrel: bursts out of the garland, down the roof, a leap onto the sill -->
	<g transform={`translate(${from.x},${from.y})`}>
		<g class="run" style:--dx={`${to.x - from.x}px`} style:--dy={`${to.y - from.y}px`}>
			<g class="jump-x" style:--jx={`${land.x - to.x}px`}>
				<g class="jump-y" style:--jy={`${land.y - to.y}px`}>
					<g class="tilt" style:--tilt={`${-tilt}deg`}>
						<g transform={`scale(${K})`}>
							<g class="burst">
								<g class="turn">
									<g class="scurry">
										<!-- a big bushy tail curled up behind -->
										<g class="flick">
											<path d="M2,-1.2Q4.6,-1.2 4.4,-3.6Q4.2,-5.4 2.6,-5" class="tail" />
										</g>
										<ellipse cx="0.6" cy="-1.3" rx="2" ry="1.25" class="fur" />
										<circle cx="-1.6" cy="-2.1" r="1.1" class="fur" />
										<path d="M-1.4,-3L-1.1,-3.9L-0.8,-2.9Z" class="fur" />
										<circle cx="-2" cy="-2.3" r="0.22" class="ink" />
										<circle cx="-2.65" cy="-1.95" r="0.16" class="ink" />
										<path d="M-0.9,-0.4L-1.2,0M1.6,-0.4L2,0" class="paws" />
									</g>
								</g>
							</g>
						</g>
					</g>
				</g>
			</g>
		</g>
	</g>
</g>

<style>
	.ink {
		fill: #2a1a10;
	}
	.skin {
		fill: #f3cfa8;
		stroke: #2a1a10;
		stroke-width: 0.25;
	}
	.hair {
		fill: #7a4a26;
	}
	.glasses {
		fill: none;
		stroke: #2a1a10;
		stroke-width: 0.25;
	}
	.parka {
		fill: #c49a62;
		stroke: #2a1a10;
		stroke-width: 0.25;
	}
	.seam {
		stroke: #8a6436;
		stroke-width: 0.25;
	}
	.fleece {
		fill: none;
		stroke: #f4ead8;
		stroke-width: 0.9;
		stroke-linecap: round;
	}
	.sleeve {
		fill: none;
		stroke: #c49a62;
		stroke-width: 1.4;
		stroke-linecap: round;
	}
	.plug {
		fill: #3f7a3a;
		stroke: #1e3a1c;
		stroke-width: 0.2;
	}
	.cord {
		fill: none;
		stroke: #3f7a3a;
		stroke-width: 0.45;
		stroke-linecap: round;
	}
	.prong {
		stroke: #d8d8d8;
		stroke-width: 0.3;
	}
	.grin {
		fill: #5a1e1e;
	}
	.frown {
		fill: none;
		stroke: #2a1a10;
		stroke-width: 0.3;
		stroke-linecap: round;
		opacity: 0;
	}
	.spark {
		fill: #fff3a8;
		stroke: #ffd166;
		stroke-width: 0.2;
		opacity: 0;
		transform-box: fill-box;
		transform-origin: center;
	}
	.fur {
		fill: #9a6b45;
		stroke: #3a2414;
		stroke-width: 0.22;
	}
	.tail {
		fill: none;
		stroke: #9a6b45;
		stroke-width: 1.6;
		stroke-linecap: round;
	}
	.paws {
		stroke: #3a2414;
		stroke-width: 0.35;
		stroke-linecap: round;
	}

	/* hidden until hovered */
	.pop {
		transform: translateY(20px);
	}
	.burst {
		transform: scale(0);
	}

	/* he pops up, plugs held high */
	.active .pop {
		animation: pop 0.4s cubic-bezier(0.3, 1.5, 0.5, 1) 0.2s both;
	}
	@keyframes pop {
		from {
			transform: translateY(20px);
		}
		to {
			transform: none;
		}
	}
	/* in they go (0.85s)... nothing; apart; in again (2.1s)... nothing; apart;
	   a third time (3.4s): it works */
	.arm-l {
		transform-origin: -2.8px -6px;
	}
	.arm-r {
		transform-origin: 2.8px -6px;
	}
	.active .arm-l {
		animation: join-l 2.8s ease-in-out 0.6s both;
	}
	.active .arm-r {
		animation: join-r 2.8s ease-in-out 0.6s both;
	}
	@keyframes join-l {
		0% {
			transform: none;
		}
		9%,
		21% {
			transform: rotate(25deg);
		}
		30%,
		45% {
			transform: none;
		}
		54%,
		68% {
			transform: rotate(25deg);
		}
		77%,
		91% {
			transform: none;
		}
		100% {
			transform: rotate(25deg);
		}
	}
	@keyframes join-r {
		0% {
			transform: none;
		}
		9%,
		21% {
			transform: rotate(-25deg);
		}
		30%,
		45% {
			transform: none;
		}
		54%,
		68% {
			transform: rotate(-25deg);
		}
		77%,
		91% {
			transform: none;
		}
		100% {
			transform: rotate(-25deg);
		}
	}
	/* his face falls and he shakes his head, then beams once it lights up */
	.active .grin {
		animation: fall 2.85s linear 1s both;
	}
	.active .frown {
		animation: frown 2.85s linear 1s both;
	}
	@keyframes frown {
		0%,
		100% {
			opacity: 0;
		}
		1%,
		99% {
			opacity: 1;
		}
	}
	@keyframes fall {
		0% {
			opacity: 1;
		}
		1%,
		99% {
			opacity: 0;
		}
		100% {
			opacity: 1;
		}
	}
	.head {
		transform-origin: 0 -7px;
	}
	.active .head {
		animation:
			shake 0.4s ease-in-out 1.45s,
			shake 0.4s ease-in-out 2.75s;
	}
	@keyframes shake {
		25% {
			transform: rotate(-9deg);
		}
		75% {
			transform: rotate(9deg);
		}
	}
	.active .spark {
		animation: spark 0.45s ease-out 3.4s;
	}
	@keyframes spark {
		0% {
			opacity: 1;
			transform: scale(0.3) rotate(0deg);
		}
		100% {
			opacity: 0;
			transform: scale(1.6) rotate(45deg);
		}
	}

	/* the squirrel bursts out of the garland... */
	.active .burst {
		animation: burst 0.3s cubic-bezier(0.3, 1.8, 0.5, 1) 5s both;
	}
	@keyframes burst {
		from {
			transform: scale(0);
		}
		to {
			transform: none;
		}
	}
	/* ...scurries down the roof, nose down the slope... */
	.tilt {
		transform: rotate(var(--tilt));
	}
	.active .run {
		animation: run 0.55s ease-in-out 5.35s both;
	}
	@keyframes run {
		to {
			transform: translate(var(--dx), var(--dy));
		}
	}
	.active .scurry {
		animation: hop 0.11s ease-in-out 5.35s 5 alternate;
	}
	@keyframes hop {
		to {
			transform: translateY(-0.7px);
		}
	}
	/* ...levels off and leaps up and down onto the window sill... */
	@keyframes level {
		to {
			transform: rotate(-10deg);
		}
	}
	.active .jump-x {
		animation: jump-x 0.6s linear 6s both;
	}
	@keyframes jump-x {
		to {
			transform: translateX(var(--jx));
		}
	}
	.active .jump-y {
		animation: jump-y 0.6s linear 6s both;
	}
	@keyframes jump-y {
		0% {
			transform: none;
			animation-timing-function: ease-out;
		}
		30% {
			transform: translateY(-7px);
			animation-timing-function: ease-in;
		}
		90% {
			transform: translateY(calc(var(--jy) + 1px));
			animation-timing-function: ease-out;
		}
		100% {
			transform: translateY(var(--jy));
		}
	}
	/* ...lands level, turns round to stare at him, and flicks its tail */
	.active .tilt {
		animation:
			level 0.2s ease-out 5.95s both,
			land 0.1s linear 6.55s forwards;
	}
	@keyframes land {
		to {
			transform: none;
		}
	}
	.turn {
		transform-origin: 0.6px 0;
	}
	.active .turn {
		animation: turn 0.2s ease-in-out 6.9s both;
	}
	@keyframes turn {
		to {
			transform: scaleX(-1);
		}
	}
	.flick {
		transform-origin: 2px -1.2px;
	}
	.active .flick {
		animation: flick 0.35s ease-in-out 7.2s infinite alternate;
	}
	@keyframes flick {
		to {
			transform: rotate(-14deg);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.active .pop,
		.active .arm-l,
		.active .arm-r {
			animation: none;
			transform: none;
		}
		.active .head,
		.active .spark,
		.active .scurry,
		.active .flick,
		.active .grin,
		.active .frown {
			animation: none;
		}
	}
</style>
