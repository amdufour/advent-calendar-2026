<svelte:options namespace="svg" />

<script>
	// The Nutcracker (house 19, flat roof), kept subtle: a wooden soldier, a crowned
	// mouse and a girl in her nightgown.
	// On hover: the girl pops up at the top-left window; a nutcracker soldier marches up
	// onto the roof, and a mouse king with a crown rises on the other side. They cross
	// swords three times (sparks); then she throws her slipper, which knocks the mouse
	// king off the roof. The nutcracker salutes and clacks his jaw; she twirls.
	// w: house width; roof: y of the roof top (over the snow); cols: window x's;
	// cy: top floor's window y; wh: window height.
	let { w, roof, cols, cy, wh, active = false } = $props();

	const K = 1.85; // characters are drawn bigger than life, at the same scale on every house
	const uid = $props.id();

	const nx = $derived(w * 0.28); // the nutcracker, facing right
	const mx = $derived(w * 0.76); // the mouse king, facing left
	// their sword tips (house coordinates) and how far each lunges for them to meet
	const tipN = $derived(nx + 8.6 * K);
	const tipM = $derived(mx - 8.2 * K);
	const reach = $derived(Math.max(0, (tipM - tipN) / (2 * K)) + 0.3);
	const clash = $derived({ x: (tipN + tipM) / 2, y: roof - 8.6 * K });

	// the girl, and the slipper she throws: from her raised hand to the mouse's head
	const gx = $derived(cols[0]);
	const sill = $derived(cy + wh / 2);
	const launch = $derived({ x: gx + 4.05 * K, y: sill - 8.56 * K });
	const target = $derived({ x: mx - 0.4 * K, y: roof - 10.4 * K });
	const dx = $derived(target.x - launch.x);
	const dy = $derived(target.y - launch.y);
	const peak = $derived(Math.min(0, dy) - 12);

	const SPARKS = [0, 1, 2];
</script>

<g class="nut" class:active aria-hidden="true">
	<clipPath id={`${uid}-roof`}>
		<rect x="-20" y={roof - 80} width={w + 40} height="80" />
	</clipPath>

	<g clip-path={`url(#${uid}-roof)`}>
		<!-- the nutcracker: red coat, white trousers, tall black hat, white beard -->
		<g transform={`translate(${nx},${roof}) scale(${K})`}>
			<g class="rise rise-n">
				<g class="lunge" style:--reach={`${reach}px`}>
					<g class="hop">
						<rect x="-1.5" y="-5" width="1.2" height="3.6" class="trousers" />
						<rect x="0.3" y="-5" width="1.2" height="3.6" class="trousers" />
						<rect x="-1.6" y="-1.7" width="1.4" height="1.7" rx="0.3" class="boot" />
						<rect x="0.2" y="-1.7" width="1.4" height="1.7" rx="0.3" class="boot" />
						<path d="M-2.2,-9.2L-2.8,-6" class="sleeve-red" />
						<circle cx="-2.8" cy="-5.8" r="0.55" class="glove" />
						<path d="M-2.2,-4.6V-9.2Q-2.2,-10 -1.4,-10H1.4Q2.2,-10 2.2,-9.2V-4.6Z" class="coat" />
						<rect x="-2.2" y="-5.6" width="4.4" height="0.7" class="belt" />
						<circle cx="0" cy="-6.8" r="0.28" class="gold" />
						<circle cx="0" cy="-7.9" r="0.28" class="gold" />
						<circle cx="0" cy="-9" r="0.28" class="gold" />
						<ellipse cx="-2.1" cy="-9.6" rx="0.8" ry="0.45" class="gold" />
						<ellipse cx="2.1" cy="-9.6" rx="0.8" ry="0.45" class="gold" />
						<!-- the blocky wooden face; the jaw drops to show the dark mouth -->
						<rect x="-1.6" y="-13" width="3.2" height="3.2" rx="0.3" class="skin" />
						<rect x="-0.9" y="-11.6" width="1.8" height="1.2" class="mouth" />
						<g class="jaw">
							<path
								d="M-1.7,-11.4V-10.2Q0,-9.1 1.7,-10.2V-11.4Q0,-10.7 -1.7,-11.4Z"
								class="beard"
							/>
						</g>
						<path d="M-1.2,-11.7Q0,-11.1 1.2,-11.7Q0,-12.2 -1.2,-11.7Z" class="beard" />
						<circle cx="-0.7" cy="-12.3" r="0.25" class="ink" />
						<circle cx="0.7" cy="-12.3" r="0.25" class="ink" />
						<circle cx="-1.15" cy="-11.7" r="0.3" class="cheek" />
						<circle cx="1.15" cy="-11.7" r="0.3" class="cheek" />
						<!-- the tall black hat, gold band and badge, red plume -->
						<path d="M-1.8,-12.8L-1.6,-16.6H1.6L1.8,-12.8Z" class="hat" />
						<rect x="-1.75" y="-13.5" width="3.5" height="0.5" class="gold" />
						<circle cx="0" cy="-15" r="0.45" class="gold" />
						<path d="M0,-16.6Q-0.7,-18.4 0.4,-19.1Q0.9,-17.6 0,-16.6Z" class="plume" />
						<!-- the sword arm -->
						<g class="arm arm-n">
							<path d="M1.9,-9L3.4,-6.8" class="sleeve-red" />
							<path d="M3.5,-6.6L8.6,-8.8" class="blade" />
							<path d="M3,-7.4L4,-5.8" class="hilt" />
							<circle cx="3.5" cy="-6.6" r="0.55" class="glove" />
						</g>
					</g>
				</g>
			</g>
		</g>

		<!-- the mouse king: drawn facing right, then turned round to face the nutcracker -->
		<g transform={`translate(${mx},${roof}) scale(${-K},${K})`}>
			<g class="rise rise-m">
				<g class="knock">
					<g class="lunge" style:--reach={`${reach}px`}>
						<g class="tail">
							<path d="M-2,-1.5Q-5,-1 -5.5,-4Q-5.8,-6.5 -4,-7" class="tail-line" />
						</g>
						<ellipse cx="-0.9" cy="-0.3" rx="0.9" ry="0.35" class="fur-dark" />
						<ellipse cx="1.2" cy="-0.3" rx="0.9" ry="0.35" class="fur-dark" />
						<path d="M-1.8,-8Q-3.6,-4 -3,-0.6L-1.6,-1Q-2.2,-4.6 -0.6,-7.8Z" class="cape" />
						<path d="M-2.4,-1Q-2.8,-7 0,-8.6Q2.6,-7.6 2.4,-1Q0,-0.2 -2.4,-1Z" class="fur" />
						<ellipse cx="0.7" cy="-4" rx="1.1" ry="2.1" class="belly" />
						<ellipse cx="0" cy="-8.2" rx="1.9" ry="0.55" class="ermine" />
						<!-- head: round ears, long snout, pink nose, whiskers -->
						<circle cx="-1.2" cy="-12.2" r="1.2" class="fur" />
						<circle cx="-1.2" cy="-12.2" r="0.65" class="ear-in" />
						<ellipse cx="0.4" cy="-10.4" rx="2.1" ry="1.9" class="fur" />
						<path d="M1.8,-11.2Q4.2,-10.5 4.3,-10.1Q3.6,-9.3 1.8,-9.4Z" class="fur" />
						<circle cx="4.3" cy="-10.1" r="0.38" class="nose" />
						<path d="M3.2,-10L4.9,-10.7M3.2,-9.8L5,-9.6" class="whisker" />
						<circle cx="1.2" cy="-12.4" r="1.1" class="fur" />
						<circle cx="1.2" cy="-12.4" r="0.6" class="ear-in" />
						<circle cx="2" cy="-10.9" r="0.3" class="ink" />
						<g class="crown">
							<path
								d="M-1.2,-12.3L-1.3,-14.2L-0.6,-13.3L0,-14.5L0.6,-13.3L1.3,-14.2L1.2,-12.3Z"
								class="crown-gold"
							/>
						</g>
						<!-- the sword arm -->
						<g class="arm arm-m">
							<path d="M1.4,-7.2L3.2,-5.8" class="sleeve-fur" />
							<path d="M3.3,-5.7L8.2,-8" class="blade" />
							<path d="M2.9,-6.4L3.8,-5" class="hilt" />
							<circle cx="3.3" cy="-5.7" r="0.5" class="fur" />
						</g>
					</g>
				</g>
			</g>
		</g>
	</g>

	<!-- sparks where the swords meet -->
	<g transform={`translate(${clash.x},${clash.y}) scale(${K})`}>
		{#each SPARKS as i (i)}
			<g class="spark" style:--d={`${1.9 + i * 0.6}s`}>
				<path
					d="M0,-1.8L0.4,-0.4L1.8,0L0.4,0.4L0,1.8L-0.4,0.4L-1.8,0L-0.4,-0.4Z"
					class="spark-star"
				/>
			</g>
		{/each}
	</g>

	<!-- the girl at the top-left window, in her nightgown, a red bow in her hair -->
	<g transform={`translate(${gx},${cy})`}>
		<clipPath id={`${uid}-sill`}>
			<rect x="-30" y="-60" width="60" height={60 + wh / 2} />
		</clipPath>
		<g clip-path={`url(#${uid}-sill)`}>
			<g transform={`translate(0,${wh / 2}) scale(${K})`}>
				<g class="pop">
					<g class="twirl">
						<ellipse cx="0" cy="-9.2" rx="2.7" ry="2.9" class="girl-hair" />
						<path d="M-2.6,0V-4.6Q-2.6,-6.8 0,-6.9Q2.6,-6.8 2.6,-4.6V0Z" class="gown" />
						<path d="M-1,-6.8Q0,-6 1,-6.8" class="lace" />
						<path d="M-2.2,-6.2L-3.4,-3.6" class="sleeve-white" />
						<circle cx="-3.5" cy="-3.4" r="0.6" class="skin" />
						<circle cx="0" cy="-9" r="2.2" class="skin" />
						<path
							d="M-2.3,-9.2Q-2.4,-11.6 0,-11.6Q2.4,-11.6 2.3,-9.2Q1.4,-10.4 0,-10.3Q-1.4,-10.4 -2.3,-9.2Z"
							class="girl-hair"
						/>
						<path d="M1.6,-11.2L3,-12.3L2.8,-10.6ZM1.6,-11.2L0.8,-12.7L0.4,-11.4Z" class="bow" />
						<circle cx="1.6" cy="-11.2" r="0.35" class="bow" />
						<circle cx="-0.75" cy="-9.1" r="0.26" class="ink" />
						<circle cx="0.75" cy="-9.1" r="0.26" class="ink" />
						<ellipse cx="0" cy="-7.8" rx="0.35" ry="0.45" class="oh" />
						<path d="M-0.9,-8.1Q0,-7.1 0.9,-8.1Z" class="smile" />
						<!-- the throwing arm, holding her slipper -->
						<g class="throw">
							<path d="M2.2,-6.4L4,-4.2" class="sleeve-white" />
							<g class="held">
								<ellipse cx="4.4" cy="-4.5" rx="1.1" ry="0.5" class="slipper" />
							</g>
							<circle cx="4" cy="-4.2" r="0.6" class="skin" />
						</g>
					</g>
				</g>
			</g>
		</g>
	</g>

	<!-- the slipper, flying to the mouse king's head -->
	<g transform={`translate(${launch.x},${launch.y})`}>
		<g class="sx" style:--dx={`${dx}px`}>
			<g class="sy" style:--dy={`${dy}px`} style:--peak={`${peak}px`}>
				<g class="sdrop">
					<g class="sshow">
						<g transform={`scale(${K})`}>
							<g class="spin">
								<ellipse cx="0" cy="0" rx="1.1" ry="0.5" class="slipper" />
								<path d="M-0.4,-0.4Q0,-1.2 0.5,-0.4" class="ribbon" />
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
	.trousers {
		fill: #f4f1ea;
		stroke: #2a1a10;
		stroke-width: 0.2;
	}
	.boot,
	.hat {
		fill: #1d1a1a;
	}
	.coat {
		fill: #c0272d;
		stroke: #2a1a10;
		stroke-width: 0.25;
	}
	.belt {
		fill: #f4f1ea;
	}
	.gold {
		fill: #e0b13a;
	}
	.sleeve-red {
		fill: none;
		stroke: #c0272d;
		stroke-width: 1.2;
		stroke-linecap: round;
	}
	.glove {
		fill: #f4f1ea;
		stroke: #2a1a10;
		stroke-width: 0.2;
	}
	.mouth {
		fill: #2a1a10;
	}
	.beard {
		fill: #f4f1ea;
		stroke: #b8b2a6;
		stroke-width: 0.15;
	}
	.cheek {
		fill: #e88a8a;
	}
	.plume {
		fill: #c0272d;
	}
	.blade {
		fill: none;
		stroke: #dfe4ea;
		stroke-width: 0.45;
		stroke-linecap: round;
	}
	.hilt {
		fill: none;
		stroke: #e0b13a;
		stroke-width: 0.45;
		stroke-linecap: round;
	}
	.fur {
		fill: #8d8a92;
		stroke: #3a3640;
		stroke-width: 0.22;
	}
	.fur-dark {
		fill: #5f5c66;
	}
	.sleeve-fur {
		fill: none;
		stroke: #8d8a92;
		stroke-width: 1;
		stroke-linecap: round;
	}
	.belly {
		fill: #c9c5cc;
	}
	.ear-in,
	.nose {
		fill: #e8a0a8;
	}
	.whisker {
		fill: none;
		stroke: #3a3640;
		stroke-width: 0.12;
	}
	.tail-line {
		fill: none;
		stroke: #c99aa2;
		stroke-width: 0.45;
		stroke-linecap: round;
	}
	.cape {
		fill: #6b2d7a;
	}
	.ermine {
		fill: #f4f1ea;
	}
	.crown-gold {
		fill: #f0c23a;
		stroke: #8a6414;
		stroke-width: 0.15;
		stroke-linejoin: round;
	}
	.spark-star {
		fill: #fff6c8;
	}
	.girl-hair {
		fill: #8a5a2e;
	}
	.gown {
		fill: #f6f1ff;
		stroke: #2a1a10;
		stroke-width: 0.22;
	}
	.lace {
		fill: none;
		stroke: #c9b8e0;
		stroke-width: 0.3;
	}
	.sleeve-white {
		fill: none;
		stroke: #f6f1ff;
		stroke-width: 1.2;
		stroke-linecap: round;
	}
	.bow {
		fill: #d23a3a;
	}
	.oh {
		fill: #5a1e1e;
	}
	.smile {
		fill: #5a1e1e;
		opacity: 0;
	}
	.slipper {
		fill: #f4b6c2;
		stroke: #b0606e;
		stroke-width: 0.18;
	}
	.ribbon {
		fill: none;
		stroke: #b0606e;
		stroke-width: 0.18;
	}

	/* hidden until hovered: behind the roof, below the sill */
	.rise {
		transform: translateY(21px);
	}
	.pop {
		transform: translateY(18px);
	}
	.spark,
	.sshow {
		opacity: 0;
	}

	/* the girl pops up; the nutcracker marches up, then the mouse king */
	.active .pop {
		animation: pop 0.4s cubic-bezier(0.3, 1.5, 0.5, 1) 0.2s both;
	}
	.active .rise-n {
		animation: pop 0.7s ease-out 0.5s both;
	}
	.active .rise-m {
		animation: pop 0.7s ease-out 1s both;
	}
	@keyframes pop {
		to {
			transform: none;
		}
	}
	.tail {
		transform-origin: -2px -1.5px;
	}
	.active .tail {
		animation: swish 0.5s ease-in-out 1s infinite alternate;
	}
	@keyframes swish {
		from {
			transform: rotate(-12deg);
		}
		to {
			transform: rotate(14deg);
		}
	}

	/* three lunges: the swords meet in the middle (sparks) */
	.active .lunge {
		animation: lunge 0.6s ease-in-out 1.6s 3;
	}
	@keyframes lunge {
		0%,
		100% {
			transform: none;
		}
		25% {
			transform: translateX(-0.8px);
		}
		50%,
		62% {
			transform: translateX(var(--reach));
		}
	}
	.arm-n {
		transform-origin: 1.9px -9px;
	}
	.arm-m {
		transform-origin: 1.4px -7.2px;
	}
	.active .arm-m {
		animation: swing 0.6s ease-in-out 1.6s 3;
	}
	.active .arm-n {
		animation:
			swing 0.6s ease-in-out 1.6s 3,
			salute 0.35s ease-out 4.9s forwards;
	}
	@keyframes swing {
		0%,
		100% {
			transform: none;
		}
		30% {
			transform: rotate(-35deg);
		}
		50% {
			transform: rotate(6deg);
		}
	}
	@keyframes salute {
		to {
			transform: rotate(-58deg);
		}
	}
	.active .spark {
		animation: spark 0.4s ease-out var(--d) both;
	}
	@keyframes spark {
		0% {
			opacity: 1;
			transform: scale(0.3);
		}
		40% {
			opacity: 1;
			transform: scale(1.3) rotate(20deg);
		}
		100% {
			opacity: 0;
			transform: scale(0.8) rotate(40deg);
		}
	}

	/* she throws her slipper... */
	.throw {
		transform-origin: 2.2px -6.4px;
	}
	.active .throw {
		animation: throw 0.55s ease-in-out 3.15s both;
	}
	@keyframes throw {
		0% {
			transform: none;
		}
		50% {
			transform: rotate(40deg);
		}
		82% {
			transform: rotate(-100deg);
		}
		100% {
			transform: rotate(-80deg);
		}
	}
	.active .held {
		animation: hide 0.01s linear 3.6s forwards;
	}
	.active .sshow {
		animation: show 0.01s linear 3.6s forwards;
	}
	.active .sx {
		animation: sx 0.6s linear 3.6s forwards;
	}
	@keyframes sx {
		from {
			transform: none;
		}
		to {
			transform: translateX(var(--dx));
		}
	}
	.active .sy {
		animation: sy 0.6s linear 3.6s forwards;
	}
	@keyframes sy {
		0% {
			transform: none;
			animation-timing-function: ease-out;
		}
		50% {
			transform: translateY(var(--peak));
			animation-timing-function: ease-in;
		}
		100% {
			transform: translateY(var(--dy));
		}
	}
	.active .spin {
		animation: spin 0.6s linear 3.6s 2;
	}
	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}
	/* ...it bounces off his head and falls away */
	.active .sdrop {
		animation: sdrop 0.7s ease-in 4.2s forwards;
	}
	@keyframes sdrop {
		from {
			opacity: 1;
			transform: none;
		}
		to {
			opacity: 0;
			transform: translate(-6px, 30px) rotate(-200deg);
		}
	}

	/* ...and the mouse king topples off the roof, crown flying */
	.active .knock {
		animation: knock 0.9s ease-in 4.2s forwards;
	}
	@keyframes knock {
		0% {
			transform: none;
		}
		18% {
			transform: translate(-1.5px, -2px) rotate(-18deg);
		}
		100% {
			transform: translate(-6px, 24px) rotate(-80deg);
		}
	}
	.crown {
		transform-origin: 0 -13px;
	}
	.active .crown {
		animation: crown 0.5s ease-out 4.2s forwards;
	}
	@keyframes crown {
		to {
			transform: translate(-2.5px, -4px) rotate(-60deg);
		}
	}

	/* the nutcracker salutes, gives a little hop and clacks his jaw */
	.active .hop {
		animation: hop 0.35s ease-out 4.9s 2 alternate;
	}
	@keyframes hop {
		to {
			transform: translateY(-1.2px);
		}
	}
	.active .jaw {
		animation: jaw 0.13s ease-in-out 5.2s 8 alternate;
	}
	@keyframes jaw {
		to {
			transform: translateY(0.75px);
		}
	}

	/* she beams, and twirls */
	.active .oh {
		animation: hide 0.01s linear 4.3s forwards;
	}
	.active .smile {
		animation: show 0.01s linear 4.3s forwards;
	}
	.active .twirl {
		animation: twirl 0.28s ease-in-out 5.3s 6 alternate;
	}
	@keyframes twirl {
		to {
			transform: scaleX(-1);
		}
	}
	@keyframes show {
		to {
			opacity: 1;
		}
	}
	@keyframes hide {
		to {
			opacity: 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.active .pop,
		.active .rise-n,
		.active .rise-m {
			animation: show 0.01s linear both;
			transform: none;
		}
		.active .lunge,
		.active .arm-n,
		.active .arm-m,
		.active .tail,
		.active .spark,
		.active .throw,
		.active .held,
		.active .sshow,
		.active .sx,
		.active .sy,
		.active .spin,
		.active .sdrop,
		.active .knock,
		.active .crown,
		.active .hop,
		.active .jaw,
		.active .twirl {
			animation: none;
		}
	}
</style>
