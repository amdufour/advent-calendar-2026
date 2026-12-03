<svelte:options namespace="svg" />

<script>
	// A nod to Klaus: when `active` the mailbox on the wall bursts open and
	// letters stream out into the sky; three of them fly up over the roof and
	// unfold into children's crayon drawings. Jesper, the frazzled postman,
	// pops up at a top window, cap askew, a letter in his hand. Then a wooden
	// toy horse comes arcing in from the sky and drops down the chimney, puffing
	// out soot.
	// House coordinates: box = { x, y } the mailbox's centre (it's drawn by the
	// house, closed; here only its open flap), chimney = { x, top } its top
	// centre, sky = y just above the roof's peak, w = house width,
	// jesper = { cx, cy, wh } his window, glass = a window's outline around (0, 0).
	// margu = { cx, cy, wh } a window for Márgu, when there's no snowman on
	// screen for her to play with (null = she's out at the snowman).
	import Margu from './Margu.svelte';

	let { box, chimney, sky, w, jesper, margu = null, glass, active = false } = $props();
	const uid = $props.id();
	const K = 1.85; // Jesper (and Márgu) drawn bigger than life, like the Friends at house 7

	// letters streaming out of the slot: where each drifts to (relative to the
	// slot), its spin, and when it leaves
	const LETTERS = [
		[-6, -46, -40],
		[14, -58, 30],
		[4, -64, -20],
		[26, -50, 50],
		[-8, -60, 25],
		[20, -70, -35],
		[8, -52, 15],
		[32, -62, -45]
	].map(([dx, dy, r], i) => ({ dx, dy, r, at: 0.3 + i * 0.26 }));

	// the children's drawings, hung in the sky above the roof
	const sheets = $derived(
		[
			{ x: w * 0.16, y: sky - 10, at: 0.6 },
			{ x: w * 0.5, y: sky - 17, at: 0.85 },
			{ x: w * 0.84, y: sky - 10, at: 1.1 }
		].map((s) => ({ ...s, fx: box.x - s.x, fy: box.y - s.y }))
	);
</script>

<g aria-hidden="true" class:active>
	<!-- the mailbox flap swings up, and the letters pour out -->
	<g transform={`translate(${box.x},${box.y - 3})`}>
		{#each LETTERS as l, i (i)}
			<g
				class="letter"
				style:--dx={`${l.dx}px`}
				style:--dy={`${l.dy}px`}
				style:--r={`${l.r}deg`}
				style:--at={`${l.at}s`}
			>
				<rect x="-2.2" y="-1.5" width="4.4" height="3" rx="0.3" class="envelope" />
				<path d="M-2.2,-1.5L0,0.3L2.2,-1.5" class="flap-line" />
			</g>
		{/each}
		<rect x="-3" y="-0.7" width="6" height="1.4" rx="0.5" class="slot" />
		<g class="flap"><rect x="-3.4" y="-1" width="6.8" height="1.6" rx="0.5" class="box-red" /></g>
	</g>

	<!-- three letters fly up over the roof and unfold into crayon drawings -->
	{#each sheets as s, i (i)}
		<g transform={`translate(${s.x},${s.y})`}>
			<g class="fly" style:--fx={`${s.fx}px`} style:--fy={`${s.fy}px`} style:--at={`${s.at}s`}>
				<g class="bob" style:--b={`${i * 0.4}s`}>
					<g class="unfold">
						<rect x="-6" y="-5" width="12" height="10" rx="0.4" class="paper" />
						{#if i === 0}
							<!-- a house under the sun -->
							<circle cx="3.6" cy="-2.6" r="1.4" class="sun" />
							<path d="M-4.4,3.6V0.2H0.6V3.6Z" class="crayon red" />
							<path d="M-5,0.4L-1.9,-2.6L1.2,0.4" class="crayon brown" />
							<path d="M-2.4,3.6V1.8H-1.2V3.6" class="crayon brown" />
						{:else if i === 1}
							<!-- Klaus himself: huge, red hood, white beard, a sack -->
							<path d="M-2.6,4V-0.6Q-2.6,-2.4 0,-2.4Q2.6,-2.4 2.6,-0.6V4Z" class="fill-red" />
							<circle cx="0" cy="-2.9" r="1.3" class="fill-skin" />
							<path d="M-1.3,-2.6Q0,0.6 1.3,-2.6" class="fill-beard" />
							<path d="M-1.6,-3.4Q0,-5.6 1.6,-3.4" class="crayon red" />
							<circle cx="4" cy="1.6" r="1.6" class="fill-sack" />
							<path d="M-4.6,4.4H5" class="crayon green" />
						{:else}
							<!-- a Christmas tree with a star -->
							<path d="M0,-3L-3.6,3H3.6Z" class="crayon green fill-green" />
							<path d="M-0.5,3V4.4H0.5V3" class="crayon brown" />
							<path d="M0,-4.6l0.5,1h-1Z" class="sun" />
							<circle cx="-1" cy="0.8" r="0.4" class="dot-red" />
							<circle cx="1.2" cy="1.8" r="0.4" class="dot-blue" />
						{/if}
					</g>
				</g>
			</g>
		</g>
	{/each}

	<!-- Jesper, the postman, frazzled at the window: he leans out, so he's only cut off at the sill -->
	<g transform={`translate(${jesper.cx},${jesper.cy})`}>
		<clipPath id={`kl-${uid}-jesper`}
			><rect x="-30" y="-60" width="60" height={60 + jesper.wh / 2} /></clipPath
		>
		<path d={glass} class="room" />
		<g clip-path={`url(#kl-${uid}-jesper)`}>
			<g transform={`translate(0,${jesper.wh / 2}) scale(${K})`}>
				<g class="pop">
					<g class="fluster">
						<!-- navy postal coat with brass buttons, a red scarf -->
						<path d="M-5,0V-4Q-5,-7 0,-7Q5,-7 5,-4V0Z" class="coat" />
						<path d="M-2.4,-6.8Q0,-5.6 2.4,-6.8L2,-5.6Q0,-4.8 -2,-5.6Z" class="scarf" />
						<circle cx="0" cy="-3.8" r="0.35" class="brass" />
						<circle cx="0" cy="-2" r="0.35" class="brass" />
						<circle cx="0" cy="-0.4" r="0.35" class="brass" />
						<!-- a letter held up in one hand -->
						<path d="M3.6,-5L5.4,-8.4" class="sleeve" />
						<g transform="translate(5.8,-9.6) rotate(12)">
							<rect x="-1.9" y="-1.3" width="3.8" height="2.6" rx="0.25" class="envelope" />
							<path d="M-1.9,-1.3L0,0.2L1.9,-1.3" class="flap-line" />
						</g>
						<!-- head: messy hair sticking out, wide eyes, mouth open -->
						<circle cx="0" cy="-10.4" r="2.7" class="skin" />
						<path
							d="M-2.9,-10.6L-3.9,-11.4L-2.8,-11.8L-3.4,-12.9L-2.2,-12.6Q-1.6,-13.6 -0.4,-13.1L2.6,-11.2Q2.9,-10.6 2.8,-10.2Q2.2,-11.6 0,-11.8Q-1.6,-11.6 -2.9,-10.6Z"
							class="hair"
						/>
						<circle cx="-0.95" cy="-10.5" r="0.7" class="eye-white" />
						<circle cx="0.95" cy="-10.5" r="0.7" class="eye-white" />
						<circle cx="-0.85" cy="-10.4" r="0.3" class="eye" />
						<circle cx="1.05" cy="-10.4" r="0.3" class="eye" />
						<ellipse cx="0" cy="-8.7" rx="0.6" ry="0.7" class="mouth" />
						<!-- postman's cap, knocked askew -->
						<g transform="rotate(-16 0 -12.6)">
							<path d="M-2.6,-12.4Q-2.4,-14.8 0,-14.9Q2.4,-14.8 2.6,-12.4Z" class="coat" />
							<path d="M-3.2,-12.4H2.6" class="visor" />
							<circle cx="0" cy="-13.6" r="0.5" class="brass" />
						</g>
					</g>
				</g>
			</g>
		</g>
	</g>

	{#if margu}
		<!-- Márgu, waving from the other window -->
		<g transform={`translate(${margu.cx},${margu.cy})`}>
			<clipPath id={`kl-${uid}-margu`}
				><rect x="-30" y="-60" width="60" height={60 + margu.wh / 2} /></clipPath
			>
			<path d={glass} class="room" />
			<g clip-path={`url(#kl-${uid}-margu)`}>
				<g transform={`translate(0,${margu.wh / 2 + 3 * K}) scale(${K})`}>
					<g class="pop late"><Margu {active} mode="wave" /></g>
				</g>
			</g>
		</g>
	{/if}

	<!-- the wooden toy horse, tossed in from the sky, drops down the chimney -->
	<g transform={`translate(${chimney.x},${chimney.top})`}>
		<clipPath id={`kl-${uid}-flue`}><rect x="-120" y="-200" width="240" height="200" /></clipPath>
		<g clip-path={`url(#kl-${uid}-flue)`}>
			<g class="toss-x">
				<g class="toss-y">
					<g class="spin">
						<g transform="scale(2)">
							<path d="M3.4,-4.4Q5,-4 4.6,-2.4" class="tail" />
							<path d="M-1.8,-3.4V-1.6M1.8,-3.4V-1.6" class="leg" />
							<rect x="-3.8" y="-1.8" width="7.6" height="1" rx="0.3" class="wood-dark" />
							<circle cx="-2.6" cy="-0.5" r="0.9" class="wheel" />
							<circle cx="2.6" cy="-0.5" r="0.9" class="wheel" />
							<ellipse cx="0" cy="-4.2" rx="3.2" ry="1.5" class="wood" />
							<path d="M-2,-4.6L-3.4,-7.6" class="neck" />
							<ellipse cx="-4" cy="-7.8" rx="1.5" ry="0.9" class="wood" />
							<path d="M-2.4,-5.4L-3.2,-7.8L-2.4,-8.4" class="mane" />
							<rect x="-0.8" y="-5.8" width="2" height="1.2" rx="0.3" class="saddle" />
						</g>
					</g>
				</g>
			</g>
		</g>
		<!-- the puff of soot as it lands -->
		<g class="puff">
			<circle cx="-2.4" cy="-2.6" r="2.4" class="soot" />
			<circle cx="2" cy="-3.6" r="2.8" class="soot light" />
			<circle cx="0" cy="-6.4" r="2.2" class="soot" />
		</g>
	</g>
</g>

<style>
	/* Timeline: the flap swings up (0.2s) and letters stream out from 0.3s
	   (and keep coming); three drawings fly over the roof and unfold
	   (0.6–2s); Jesper pops up (1.6s) and keeps fretting; the toy horse is
	   tossed in (2.6s) and drops down the chimney (3.4s) in a puff of soot. */
	.room {
		fill: #6b5a48;
		opacity: 0;
	}
	.active .room {
		animation: room-on 0.2s ease 1.4s both;
	}
	@keyframes room-on {
		to {
			opacity: 1;
		}
	}
	.skin,
	.fill-skin {
		fill: #e8b98f;
	}
	.eye {
		fill: #2a2a30;
	}
	.eye-white {
		fill: #fffbf3;
	}
	.mouth {
		fill: #5a2a22;
	}
	.hair {
		fill: #4a3020;
	}
	.coat {
		fill: #2c3e66;
	}
	.scarf {
		fill: #c0392b;
	}
	.brass {
		fill: #e0b54a;
	}
	.visor {
		stroke: #1a2540;
		stroke-width: 0.9;
		stroke-linecap: round;
	}
	.sleeve {
		stroke: #2c3e66;
		stroke-width: 1.3;
		stroke-linecap: round;
	}
	.envelope {
		fill: #fbf6ea;
		stroke: #b9ad94;
		stroke-width: 0.2;
	}
	.flap-line {
		fill: none;
		stroke: #b9ad94;
		stroke-width: 0.25;
	}
	.slot {
		fill: #2a1e1c;
		opacity: 0;
	}
	.active .slot {
		opacity: 1;
	}
	.box-red {
		fill: #b8322a;
		stroke: #7e1f1a;
		stroke-width: 0.25;
	}
	.paper {
		fill: #fffdf6;
		stroke: #d8cfb8;
		stroke-width: 0.25;
	}
	.crayon {
		fill: none;
		stroke-width: 0.6;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.crayon.red {
		stroke: #d94a3a;
	}
	.crayon.brown {
		stroke: #8a5a32;
	}
	.crayon.green {
		stroke: #3f8a45;
	}
	.fill-green {
		fill: #7cc27a;
	}
	.fill-red {
		fill: #d94a3a;
	}
	.fill-beard {
		fill: #fffbf3;
		stroke: #c9c2b2;
		stroke-width: 0.2;
	}
	.fill-sack {
		fill: #b98a5a;
	}
	.sun {
		fill: #ffc93c;
	}
	.dot-red {
		fill: #d94a3a;
	}
	.dot-blue {
		fill: #3c7fd0;
	}
	.wood {
		fill: #d39a5a;
		stroke: #9a6532;
		stroke-width: 0.25;
	}
	.wood-dark {
		fill: #9a6532;
	}
	.wheel {
		fill: #c0392b;
	}
	.neck,
	.leg {
		stroke: #b87c40;
		stroke-width: 1;
		stroke-linecap: round;
	}
	.mane,
	.tail {
		fill: none;
		stroke: #c0392b;
		stroke-width: 0.6;
		stroke-linecap: round;
	}
	.saddle {
		fill: #2f6b3a;
	}
	.soot {
		fill: #7d7a80;
	}
	.soot.light {
		fill: #b5b2b8;
	}

	/* the flap swings up and stays open */
	.flap {
		transform-box: fill-box;
		transform-origin: 50% 0%;
	}
	.active .flap {
		animation: flap 0.25s ease-out 0.2s forwards;
	}
	@keyframes flap {
		to {
			transform: translateY(-1.4px) scaleY(-0.6);
		}
	}
	/* letters stream out of the slot, spinning up into the sky */
	.letter {
		opacity: 0;
	}
	.active .letter {
		animation: stream 2.1s ease-out var(--at) infinite;
	}
	@keyframes stream {
		0% {
			opacity: 1;
			transform: translate(0, 0) rotate(0) scale(0.6);
		}
		15% {
			opacity: 1;
			transform: translate(calc(var(--dx) * 0.15), calc(var(--dy) * 0.2)) rotate(0) scale(1);
		}
		75% {
			opacity: 1;
		}
		100% {
			opacity: 0;
			transform: translate(var(--dx), var(--dy)) rotate(var(--r)) scale(1);
		}
	}
	/* the drawings fly up from the mailbox, folded, then open out */
	.fly {
		opacity: 0;
	}
	.active .fly {
		animation: fly 0.9s cubic-bezier(0.3, 0.6, 0.4, 1) var(--at) both;
	}
	@keyframes fly {
		0% {
			opacity: 1;
			transform: translate(var(--fx), var(--fy)) scale(0.35) rotate(-30deg);
		}
		100% {
			opacity: 1;
			transform: none;
		}
	}
	.unfold {
		transform-box: fill-box;
		transform-origin: 50% 50%;
		transform: scaleY(0.12);
	}
	.active .unfold {
		animation: unfold 0.35s ease-out calc(var(--at) + 0.85s) forwards;
	}
	@keyframes unfold {
		to {
			transform: scaleY(1);
		}
	}
	.active .bob {
		animation: bob 1.4s ease-in-out calc(2s + var(--b)) infinite alternate;
	}
	@keyframes bob {
		from {
			transform: translateY(0) rotate(-3deg);
		}
		to {
			transform: translateY(-1.5px) rotate(3deg);
		}
	}
	/* Jesper pops up, then keeps fretting: a quick shake now and then */
	.pop {
		transform: translateY(18px);
	}
	.active .pop {
		animation: pop 0.35s cubic-bezier(0.3, 1.4, 0.6, 1) 1.6s forwards;
	}
	.active .pop.late {
		animation-delay: 1s;
	}
	@keyframes pop {
		to {
			transform: translateY(0);
		}
	}
	.fluster {
		transform-box: fill-box;
		transform-origin: 50% 100%;
	}
	.active .fluster {
		animation: fluster 1.6s ease-in-out 2s infinite;
	}
	@keyframes fluster {
		0%,
		40%,
		100% {
			transform: rotate(0);
		}
		8%,
		24% {
			transform: rotate(-5deg);
		}
		16%,
		32% {
			transform: rotate(5deg);
		}
	}
	/* the toy horse: across from the right, up, then down into the chimney */
	.toss-x,
	.toss-y {
		opacity: 0;
	}
	.active .toss-x {
		animation: toss-x 0.9s linear 2.6s forwards;
	}
	.active .toss-y {
		animation: toss-y 0.9s linear 2.6s forwards;
	}
	@keyframes toss-x {
		0% {
			opacity: 1;
			transform: translateX(56px);
		}
		75% {
			transform: translateX(0);
		}
		100% {
			opacity: 1;
			transform: translateX(0);
		}
	}
	@keyframes toss-y {
		0% {
			opacity: 1;
			transform: translateY(-30px);
			animation-timing-function: ease-out;
		}
		30% {
			transform: translateY(-40px);
			animation-timing-function: ease-in;
		}
		100% {
			opacity: 1;
			transform: translateY(16px);
		}
	}
	.spin {
		transform-box: fill-box;
		transform-origin: 50% 50%;
	}
	.active .spin {
		animation: spin 0.9s linear 2.6s forwards;
	}
	@keyframes spin {
		from {
			transform: rotate(-200deg);
		}
		to {
			transform: rotate(0);
		}
	}
	.puff {
		opacity: 0;
		transform-box: fill-box;
		transform-origin: 50% 100%;
	}
	.active .puff {
		animation: puff 0.9s ease-out 3.35s forwards;
	}
	@keyframes puff {
		0% {
			opacity: 0.95;
			transform: scale(0.3);
		}
		100% {
			opacity: 0;
			transform: translateY(-6px) scale(1.5);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		/* no movement: flap open, the drawings up, Jesper at the window */
		.active .room,
		.active .flap,
		.active .letter,
		.active .fly,
		.active .unfold,
		.active .bob,
		.active .pop,
		.active .fluster,
		.active .toss-x,
		.active .toss-y,
		.active .spin,
		.active .puff {
			animation: none;
		}
		.active .room,
		.active .fly {
			opacity: 1;
		}
		.active .flap {
			transform: translateY(-1.4px) scaleY(-0.6);
		}
		.active .unfold,
		.active .pop {
			transform: none;
		}
	}
</style>
