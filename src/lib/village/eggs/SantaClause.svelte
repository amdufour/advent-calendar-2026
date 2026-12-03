<svelte:options namespace="svg" />

<script>
	// A nod to The Santa Clause: when `active` Santa is up on the roof by his
	// sleigh, Scott Calvin leans out of a top window shouting "Hey!", Santa
	// startles, slips off the edge and tumbles down, vanishing in a puff as he
	// lands: only his suit is left in the snow, and the card ("If something
	// should happen to me, put on my suit") flutters down beside it.
	// House coordinates: roof = y of the roof top, stand = x where Santa stands,
	// edge = x where he goes over (and falls, in front of the house's own wall,
	// so the houses next door never hide him), sleigh = x of the sleigh, win = { cx, cy, wh }
	// Scott's window, glass = its outline around (0, 0).
	import Speech from './Speech.svelte';

	let { roof, stand, edge, sleigh, win, glass, active = false } = $props();
	const uid = $props.id();
	const K = 1.85; // characters are drawn bigger than life, at the same scale on every house
</script>

<g aria-hidden="true" class:active style:--edge={`${edge - stand}px`} style:--drop={`${-roof}px`}>
	<!-- the sleigh, parked on the roof -->
	<g transform={`translate(${sleigh},${roof}) scale(${K})`} class="show">
		<path d="M-10,0H8Q11,0 11,-3" class="runner" />
		<path d="M-8,-1.4H-6V-0.2M5,-1.4V-0.2" class="runner" />
		<circle cx="-4.6" cy="-6.6" r="3.2" class="sack" />
		<path d="M-9,-1.4H6Q9.4,-1.4 9.4,-6.4H6.6Q5.6,-4 2.6,-4H-6.8Q-9,-4 -9,-1.4Z" class="sleigh" />
		<path d="M-8.6,-2.8H6.8" class="trim-gold" />
	</g>

	<!-- Scott Calvin at the window: "Hey!" -->
	<g transform={`translate(${win.cx},${win.cy})`}>
		<!-- he leans out, so he's only cut off at the sill -->
		<clipPath id={`sc-${uid}`}
			><rect x="-30" y="-60" width="60" height={60 + win.wh / 2} /></clipPath
		>
		<path d={glass} class="room" />
		<g clip-path={`url(#sc-${uid})`}>
			<g transform={`translate(0,${win.wh / 2}) scale(${K})`}>
				<g class="scott">
					<path d="M-5,0V-4Q-5,-7 0,-7Q5,-7 5,-4V0Z" class="robe" />
					<path d="M-1.6,-7L0,-3L1.6,-7" class="robe-edge" />
					<circle cx="0" cy="-10.2" r="2.8" class="skin" />
					<path
						d="M-2.8,-10.4Q-3,-13.4 0,-13.4Q3,-13.4 2.8,-10.4Q2,-12 0,-12Q-2,-12 -2.8,-10.4Z"
						class="hair"
					/>
					<circle cx="-0.9" cy="-10.4" r="0.3" class="eye" />
					<circle cx="0.9" cy="-10.4" r="0.3" class="eye" />
					<ellipse cx="0" cy="-8.8" rx="0.7" ry="0.6" class="mouth" />
				</g>
			</g>
		</g>
		<g transform={`translate(0,${win.wh / 2 - 13.6 * K - 2})`}>
			<g class="say"><Speech lines={['Hey!']} /></g>
		</g>
	</g>

	<!-- Santa: startles, slips, goes over the edge and tumbles down -->
	<g transform={`translate(${stand},${roof})`}>
		<g class="path">
			<g class="tumble">
				<g class="santa" transform={`scale(${K})`}>
					<rect x="-3" y="-1.6" width="2.6" height="1.6" rx="0.4" class="boot" />
					<rect x="0.4" y="-1.6" width="2.6" height="1.6" rx="0.4" class="boot" />
					<rect x="-2.6" y="-6" width="2.2" height="4.6" class="suit" />
					<rect x="0.4" y="-6" width="2.2" height="4.6" class="suit" />
					<path d="M-4.4,-5.6L-3.8,-14Q0,-15.6 3.8,-14L4.4,-5.6Z" class="suit" />
					<path d="M-3.8,-13.4L-6.4,-10M3.8,-13.4L6.4,-10" class="arm" />
					<rect x="-4.6" y="-6.6" width="9.2" height="1.4" rx="0.6" class="fur" />
					<rect x="-4.1" y="-10" width="8.2" height="1.3" class="belt" />
					<rect x="-0.9" y="-10.2" width="1.8" height="1.7" class="buckle" />
					<circle cx="0" cy="-16.6" r="2.5" class="skin" />
					<path
						d="M-2.6,-16.4Q-2.8,-12.6 0,-12.2Q2.8,-12.6 2.6,-16.4Q1.4,-15.2 0,-15.4Q-1.4,-15.2 -2.6,-16.4Z"
						class="fur"
					/>
					<path d="M-2.8,-18Q-0.8,-22.6 3.4,-21.4Q2,-20 2.8,-18Z" class="suit" />
					<rect x="-3" y="-18.8" width="6" height="1.4" rx="0.7" class="fur" />
					<circle cx="3.6" cy="-21.2" r="0.9" class="fur" />
					<circle cx="-0.9" cy="-17" r="0.3" class="eye" />
					<circle cx="0.9" cy="-17" r="0.3" class="eye" />
				</g>
			</g>
		</g>
	</g>

	<!-- where he lands: a puff, then only the suit is left, and the card drifts down -->
	<g transform={`translate(${edge - 6},-1) scale(${K})`}>
		<g class="poof">
			<circle cx="-3" cy="-5" r="3.4" class="puff" />
			<circle cx="3" cy="-6" r="3" class="puff" />
			<circle cx="0" cy="-9" r="3.2" class="puff" />
			<circle cx="0" cy="-4" r="3.6" class="puff" />
		</g>
		<g class="suit-left">
			<!-- an empty suit in a crumpled heap, hat on top, boots sticking out -->
			<ellipse cx="-5.6" cy="-0.7" rx="1.6" ry="0.8" class="boot" />
			<ellipse cx="6" cy="-0.7" rx="1.6" ry="0.8" class="boot" />
			<path d="M-6.4,0Q-6.6,-4.8 -1.8,-5.6Q3,-6.2 5.8,-2.6Q6.8,-1 6.6,0Z" class="suit" />
			<path d="M-5.8,-1.4Q0,-3 6.2,-1.2" class="trim" />
			<path d="M-2.8,-5.2L-1.8,-0.6" class="belt-line" />
			<path d="M-1.4,-5.4L3.6,-9.4L3.4,-5.6Z" class="suit" />
			<rect x="-2" y="-6.4" width="6.2" height="1.4" rx="0.7" class="fur" />
			<circle cx="3.8" cy="-9.6" r="0.9" class="fur" />
		</g>
	</g>
	<g transform={`translate(${edge - 11},-6) scale(1.6)`}>
		<g class="card" style:--from={`${(roof + 12) / 1.6}px`}>
			<rect x="-1.8" y="-1.4" width="3.6" height="2.4" rx="0.2" class="paper" />
			<path d="M-1.1,-0.6H1.1M-1.1,0.2H0.6" class="writing" />
		</g>
	</g>
</g>

<style>
	/* Timeline: Santa and his sleigh on the roof (0s), Scott pops up (0.4s)
	   and shouts "Hey!" (0.6s); Santa startles (0.9s), slips to the edge and
	   goes over (1.35s), tumbles down and vanishes in a puff as he lands
	   (2.45s); his suit is left, and the card drifts down (2.5–3.6s). */
	.room {
		fill: #6b5a48;
		opacity: 0;
	}
	.active .room {
		opacity: 1;
	}
	.skin {
		fill: #e8b98f;
	}
	.eye {
		fill: #2a2a30;
	}
	.mouth {
		fill: #5a2a22;
	}
	.hair {
		fill: #4a3324;
	}
	.robe {
		fill: #2e3f6b;
	}
	.robe-edge {
		fill: none;
		stroke: #1d2a4a;
		stroke-width: 0.5;
	}
	.suit {
		fill: #b3202a;
		stroke: #5a1010;
		stroke-width: 0.35;
	}
	.arm {
		stroke: #b3202a;
		stroke-width: 1.8;
		stroke-linecap: round;
	}
	.fur {
		fill: #fbf7ef;
	}
	.belt,
	.boot {
		fill: #1d1a18;
	}
	.buckle {
		fill: none;
		stroke: #ffd166;
		stroke-width: 0.45;
	}
	.sleigh {
		fill: #b3202a;
		stroke: #5a1010;
		stroke-width: 0.35;
	}
	.runner,
	.trim-gold {
		fill: none;
		stroke: #d9a93a;
		stroke-width: 0.9;
		stroke-linecap: round;
	}
	.trim-gold {
		stroke-width: 0.6;
	}
	.sack {
		fill: #8a6a4a;
	}
	.trim {
		fill: none;
		stroke: #fbf7ef;
		stroke-width: 1;
		stroke-linecap: round;
	}
	.belt-line {
		stroke: #1d1a18;
		stroke-width: 1;
	}
	.puff {
		fill: #fbf7ef;
	}
	.paper {
		fill: #fffbf3;
		stroke: rgb(0 0 0 / 0.3);
		stroke-width: 0.2;
	}
	.writing {
		stroke: #b3202a;
		stroke-width: 0.3;
	}

	/* hidden until the house is hovered */
	.show,
	.path,
	.say,
	.poof,
	.suit-left,
	.card {
		opacity: 0;
	}
	.active .show {
		animation: appear 0.2s ease-out forwards;
	}
	@keyframes appear {
		to {
			opacity: 1;
		}
	}
	.scott {
		transform: translateY(16px);
	}
	.active .scott {
		animation: rise 0.3s ease-out 0.4s forwards;
	}
	@keyframes rise {
		to {
			transform: translateY(0);
		}
	}
	.active .say {
		animation: appear 0.2s ease-out 0.6s forwards;
	}

	/* where he goes: startle, slip to the edge, then a fall that speeds up
	   like a real one (ease-in) down to the ground */
	.active .path {
		animation: santa-path 2.45s linear forwards;
	}
	@keyframes santa-path {
		0% {
			opacity: 1;
			transform: translate(0, 0);
		}
		37% {
			transform: translate(0, 0);
			animation-timing-function: ease-out;
		}
		41% {
			transform: translate(0, -3px);
			animation-timing-function: ease-in;
		}
		45% {
			transform: translate(0, 0);
			animation-timing-function: ease-in;
		}
		55% {
			transform: translate(var(--edge), 0);
			animation-timing-function: cubic-bezier(0.5, 0, 1, 0.6);
		}
		99.9% {
			opacity: 1;
			transform: translate(var(--edge), var(--drop));
		}
		100% {
			opacity: 0;
			transform: translate(var(--edge), var(--drop));
		}
	}
	/* how he turns: arms up in fright, tips back as he slips, then tumbles */
	.tumble {
		transform-box: fill-box;
		transform-origin: 50% 60%;
	}
	.active .tumble {
		animation: tumble 2.45s linear forwards;
	}
	@keyframes tumble {
		0%,
		45% {
			transform: rotate(0);
		}
		55% {
			transform: rotate(-25deg);
			animation-timing-function: ease-in;
		}
		100% {
			transform: rotate(-400deg);
		}
	}
	.poof {
		transform-box: fill-box;
		transform-origin: 50% 100%;
	}
	.active .poof {
		animation: poof 0.7s ease-out 2.45s forwards;
	}
	@keyframes poof {
		0% {
			opacity: 1;
			transform: scale(0.3);
		}
		40% {
			opacity: 1;
		}
		100% {
			opacity: 0;
			transform: scale(1.6);
		}
	}
	.active .suit-left {
		animation: appear 0.2s ease-out 2.55s forwards;
	}
	/* the card drifts down from the roof, swaying, and lands by the suit */
	.active .card {
		animation: flutter 1.2s ease-in 2.5s forwards;
	}
	@keyframes flutter {
		0% {
			opacity: 1;
			transform: translate(6px, var(--from)) rotate(20deg);
		}
		25% {
			transform: translate(-4px, calc(var(--from) * 0.72)) rotate(-25deg);
		}
		50% {
			transform: translate(5px, calc(var(--from) * 0.45)) rotate(20deg);
		}
		75% {
			transform: translate(-3px, calc(var(--from) * 0.2)) rotate(-15deg);
		}
		100% {
			opacity: 1;
			transform: translate(0, 0) rotate(-12deg);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		/* no movement: the empty suit and the card in the snow, Scott shouting */
		.active .show,
		.active .scott,
		.active .say,
		.active .path,
		.active .tumble,
		.active .poof,
		.active .suit-left,
		.active .card {
			animation: none;
		}
		.active .show,
		.active .say,
		.active .suit-left,
		.active .card {
			opacity: 1;
		}
		.active .scott {
			transform: none;
		}
		.active .card {
			transform: rotate(-12deg);
		}
	}
</style>
