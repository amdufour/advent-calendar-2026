<svelte:options namespace="svg" />

<script>
	// The Simpsons, "Simpsons Roasting on an Open Fire" (house 11, flat roof), kept
	// subtle: hints rather than the cartoon characters.
	// On hover: the track's mechanical rabbit whizzes along the roof with Santa's
	// Little Helper racing after it, until he gives up; a fat man in a cheap Santa
	// suit, beer in hand, pops up at the left window; a tall blue bush
	// rises from behind the roof; a kid in a red T-shirt leans out of the right
	// window and the greyhound leaps down into his arms.
	// roof: y of the roof top (over the snow); homer / bart: { cx, cy, wh } windows.
	let { w, roof, homer, bart, active = false } = $props();

	const K = 1.85; // characters are drawn bigger than life, at the same scale on every house
	const uid = $props.id();

	const startX = -6; // he comes in from just past the left end of the roof
	const stopX = $derived(w * 0.46); // ...and gives up about halfway
	// he lands in Bart's arms (feet just under the sill, body at Bart's chest)
	const land = $derived({ x: bart.cx, y: bart.cy + bart.wh / 2 + 1.5 * K });
	// the bush: a tall stack of round clumps (bottom to top: x, y, r)
	const BUSH = [
		[0, -2.6, 3.3],
		[-1, -6.6, 3],
		[0.9, -10.2, 2.9],
		[-0.5, -13.8, 2.6],
		[0.4, -17.2, 2.2],
		[0, -19.9, 1.6]
	];
	const LEAVES = [
		[-1.6, -4.2],
		[0.9, -8.2],
		[-1.2, -12.4],
		[0.6, -15.9],
		[-0.6, -19.3],
		[1.1, -3]
	];
	const margeX = $derived(w * 0.32); // behind where the dog stops
</script>

{#snippet sill(win, cls, body)}
	<g transform={`translate(${win.cx},${win.cy})`}>
		<clipPath id={`${uid}-${cls}`}>
			<rect x="-30" y="-60" width="60" height={60 + win.wh / 2} />
		</clipPath>
		<g clip-path={`url(#${uid}-${cls})`}>
			<g transform={`translate(0,${win.wh / 2}) scale(${K})`}>
				<g class={`pop ${cls}`}>{@render body()}</g>
			</g>
		</g>
	</g>
{/snippet}

<g class="simpsons" class:active aria-hidden="true">
	<!-- a tall blue bush (Marge's hair, if you know) rising from behind the roof -->
	<clipPath id={`${uid}-roof`}>
		<rect x={margeX - 20} y={roof - 80} width="40" height="80" />
	</clipPath>
	<g clip-path={`url(#${uid}-roof)`}>
		<g transform={`translate(${margeX},${roof}) scale(${K})`}>
			<g class="marge">
				<g class="bush">
					{#each BUSH as [bx, by, br], i (i)}
						<circle cx={bx} cy={by} r={br + 0.35} class="bush-edge" />
					{/each}
					{#each BUSH as [bx, by, br], i (i)}
						<circle cx={bx} cy={by} r={br} class="bush-fill" />
					{/each}
					{#each LEAVES as [lx, ly], i (i)}
						<path d={`M${lx},${ly}q0.6,-0.5 1.2,0`} class="leaf" />
					{/each}
				</g>
			</g>
		</g>
	</g>

	<!-- a fat man in a cheap Santa suit, beer in hand (Homer, if you know) -->
	{#snippet homerBody()}
		<!-- big belly in a red suit, white trim, black belt -->
		<path
			d="M-5.6,0Q-6.4,-3.6 -4.6,-6Q-2.6,-7.8 0,-7.8Q2.6,-7.8 4.6,-6Q6.4,-3.6 5.6,0Z"
			class="suit"
		/>
		<path d="M0,-7.4V0" class="fluff" />
		<rect x="-5.9" y="-2.9" width="11.8" height="0.9" class="belt" />
		<rect x="-0.6" y="-3" width="1.2" height="1.1" class="buckle" />
		<!-- head: round, stubbly, sleepy eyes -->
		<circle cx="0" cy="-10.6" r="2.7" class="skin" />
		<ellipse cx="0" cy="-9.4" rx="2.1" ry="1.3" class="stubble" />
		<path d="M-1.4,-11.3h0.9M0.5,-11.3h0.9" class="line" />
		<circle cx="-0.95" cy="-11" r="0.28" class="ink" />
		<circle cx="0.95" cy="-11" r="0.28" class="ink" />
		<circle cx="0" cy="-10.2" r="0.5" class="skin" />
		<path d="M-0.8,-9.4Q0,-9.1 0.8,-9.4" class="line" />
		<!-- the cheap fake beard, slipping off his chin on its elastic -->
		<path d="M-2.3,-11L-1.9,-8.6M2.3,-11L2.1,-8.4" class="elastic" />
		<path d="M-2,-8.7Q-1.6,-6.2 0.5,-5.9Q2.6,-6.3 2.2,-8.5Q0,-7.8 -2,-8.7Z" class="beard" />
		<!-- floppy hat -->
		<path
			d="M-2.8,-11.9Q-2.4,-14.8 0.6,-14.6Q3.4,-14.3 4.6,-11.2L4.2,-10.4Q3,-12.2 2.8,-11.9Z"
			class="hat"
		/>
		<path d="M-3,-11.8Q0,-12.9 3,-11.8" class="fluff" />
		<circle cx="4.5" cy="-10.2" r="0.75" class="pom" />
		<!-- the other hand holds up his betting slip on #8... then slaps his forehead -->
		<g class="slap">
			<path d="M-4.3,-5.6L-6.6,-9.6" class="sleeve" />
			<g class="ticket">
				<rect x="-7.5" y="-12.6" width="1.8" height="2.4" rx="0.15" class="slip" />
				<path d="M-7.2,-11.9h1.2M-7.2,-11.3h1.2M-7.2,-10.7h0.8" class="slip-line" />
			</g>
			<circle cx="-6.6" cy="-9.7" r="0.9" class="skin" />
		</g>
		<!-- the arm with the beer: he takes a sip now and then -->
		<g class="arm">
			<path d="M4.3,-5.6L6,-8.4" class="sleeve" />
			<rect x="5.2" y="-11.3" width="1.5" height="2.5" rx="0.3" class="can" />
			<rect x="5.2" y="-10.5" width="1.5" height="0.8" class="can-band" />
			<circle cx="6" cy="-8.5" r="0.9" class="skin" />
		</g>
	{/snippet}
	{@render sill(homer, 'homer', homerBody)}
	<!-- ...torn in two, fluttering down past the window -->
	<g transform={`translate(${homer.cx},${homer.cy + homer.wh / 2}) scale(${K})`}>
		<g class="half half-l">
			<path d="M-7.5,-12.6h0.9l0.15,0.8l-0.2,0.7l0.15,0.9h-1Z" class="slip" />
		</g>
		<g class="half half-r">
			<path d="M-6.6,-12.6h0.9v2.4h-0.9l0.15,-0.9l-0.2,-0.7Z" class="slip" />
		</g>
	</g>

	<!-- a kid in a red T-shirt, arms out to catch the dog -->
	{#snippet bartBody()}
		<path d="M-3.4,0V-4.6Q-3.4,-6.6 0,-6.8Q3.4,-6.6 3.4,-4.6V0Z" class="shirt" />
		<circle cx="0" cy="-9.4" r="2.4" class="skin" />
		<path
			d="M-2.4,-9.8L-2.9,-11.6L-1.7,-11.4L-1.3,-12.9L-0.3,-11.9L0.5,-13.2L1.1,-11.9L2,-12.8L2.1,-11.3L2.9,-11.5L2.4,-9.8Q2.2,-11.6 0,-11.7Q-2.2,-11.6 -2.4,-9.8Z"
			class="kid-hair"
		/>
		<circle cx="-0.8" cy="-9.4" r="0.28" class="ink" />
		<circle cx="0.8" cy="-9.4" r="0.28" class="ink" />
		<path d="M-0.9,-8.2Q0,-7.5 0.9,-8.2" class="line" />
		<g class="arms">
			<path d="M-2.9,-5.4L-5.2,-8.4M2.9,-5.4L5.2,-8.4" class="tee" />
			<circle cx="-5.3" cy="-8.6" r="0.8" class="skin" />
			<circle cx="5.3" cy="-8.6" r="0.8" class="skin" />
		</g>
	{/snippet}
	{@render sill(bart, 'bart', bartBody)}

	<!-- the mechanical rabbit, whizzing along the roof -->
	<g transform={`translate(${startX},${roof})`} style:--lure={`${w + 22 - startX}px`}>
		<g class="lure">
			<g transform={`scale(${K})`}>
				<ellipse cx="0" cy="-1.8" rx="1.7" ry="1" class="rabbit" />
				<circle cx="1.5" cy="-2.6" r="0.75" class="rabbit" />
				<path d="M1.3,-3.2L0.9,-5M1.8,-3.2L1.9,-5" class="rabbit-ear" />
				<circle cx="-1.7" cy="-2" r="0.45" class="rabbit" />
			</g>
		</g>
	</g>

	<!-- Santa's Little Helper: races, gives up, then leaps into Bart's arms -->
	<g
		transform={`translate(${startX},${roof})`}
		style:--run={`${stopX - startX}px`}
		style:--lx={`${land.x - stopX}px`}
		style:--ly={`${land.y - roof}px`}
	>
		<g class="run">
			<g class="leap-x">
				<g class="leap-y">
					<g transform={`scale(${K})`}>
						<g class="dog">
							<path d="M-4.6,-4.9Q-6.6,-4.2 -6.9,-2.2" class="tail" />
							<g class="leg-b">
								<path d="M-3.4,-4.2L-4.3,-0.2M-2.9,-4.2L-2.3,-0.2" class="leg" />
							</g>
							<g class="leg-f">
								<path d="M2.5,-4.2L1.7,-0.2M3,-4.2L3.9,-0.2" class="leg" />
							</g>
							<!-- deep chest, tiny waist -->
							<path
								d="M-4.8,-5.2Q-4.6,-6.6 -2.6,-6.4Q0.6,-6 2.4,-6.8Q4.4,-7.2 4.2,-5Q3.6,-3.2 2,-3.6Q-0.6,-4.6 -2.4,-4Q-4.4,-3.4 -4.8,-5.2Z"
								class="greyhound"
							/>
							<!-- racing blanket -->
							<path d="M-2.4,-6.4Q0,-6 1.6,-6.6L1.3,-4.4Q-0.4,-4.6 -2.1,-4.1Z" class="blanket" />
							<circle cx="-0.4" cy="-5.4" r="0.75" class="bib" />
							<text x="-0.4" y="-4.95" text-anchor="middle" class="bib-num">8</text>
							<g class="head">
								<path d="M3.2,-6.4L4.7,-8.8" class="neck" />
								<path
									d="M4.2,-9.9Q5.2,-10.6 6,-9.8L8.6,-9.1L8.4,-8.5L5,-8.3Q4,-8.6 4.2,-9.9Z"
									class="greyhound"
								/>
								<path d="M4.6,-9.9L3.4,-10.9L4,-9.4Z" class="ear" />
								<circle cx="8.6" cy="-8.8" r="0.35" class="ink" />
								<circle cx="5.6" cy="-9.5" r="0.32" class="ink" />
							</g>
						</g>
					</g>
				</g>
			</g>
		</g>
	</g>
</g>

<style>
	.skin {
		fill: #f0c39a;
		stroke: #2a1a10;
		stroke-width: 0.25;
	}
	.ink {
		fill: #2a1a10;
	}
	.line {
		fill: none;
		stroke: #2a1a10;
		stroke-width: 0.25;
		stroke-linecap: round;
	}
	.stubble {
		fill: #b08a66;
		opacity: 0.45;
	}
	.suit,
	.hat,
	.sleeve {
		fill: #c62f2f;
	}
	.suit,
	.hat {
		stroke: #2a1a10;
		stroke-width: 0.25;
	}
	.sleeve {
		stroke: #c62f2f;
		stroke-width: 1.8;
		stroke-linecap: round;
	}
	.fluff {
		fill: none;
		stroke: #f4f1ea;
		stroke-width: 0.9;
		stroke-linecap: round;
	}
	.pom {
		fill: #f4f1ea;
	}
	.belt {
		fill: #2a1a10;
	}
	.buckle {
		fill: none;
		stroke: #e8c65a;
		stroke-width: 0.3;
	}
	/* a cheap beard: thin, a bit grey */
	.beard {
		fill: #ecebe6;
		stroke: #b9b6ad;
		stroke-width: 0.2;
	}
	.elastic {
		fill: none;
		stroke: #8e8a82;
		stroke-width: 0.15;
	}
	.can {
		fill: #cfd4da;
		stroke: #6b7480;
		stroke-width: 0.2;
	}
	.can-band {
		fill: #c62f2f;
	}
	.shirt {
		fill: #e0482c;
		stroke: #2a1a10;
		stroke-width: 0.25;
	}
	.tee {
		fill: none;
		stroke: #e0482c;
		stroke-width: 1.4;
		stroke-linecap: round;
	}
	.kid-hair {
		fill: #6b4226;
		stroke: #2a1a10;
		stroke-width: 0.2;
	}
	.bush-edge {
		fill: #1d3f8f;
	}
	.bush-fill {
		fill: #2f63d6;
	}
	.leaf {
		fill: none;
		stroke: #6f97ee;
		stroke-width: 0.35;
		stroke-linecap: round;
	}
	.slip {
		fill: #f6f1e4;
		stroke: #6b6458;
		stroke-width: 0.15;
	}
	.slip-line {
		fill: none;
		stroke: #9a9284;
		stroke-width: 0.15;
	}
	.rabbit {
		fill: #e9e4da;
		stroke: #2a1a10;
		stroke-width: 0.25;
	}
	.rabbit-ear {
		fill: none;
		stroke: #e9e4da;
		stroke-width: 0.6;
		stroke-linecap: round;
	}
	.greyhound {
		fill: #b07a4a;
		stroke: #2a1a10;
		stroke-width: 0.25;
	}
	.leg,
	.neck,
	.tail {
		fill: none;
		stroke: #b07a4a;
		stroke-linecap: round;
	}
	.leg {
		stroke-width: 0.7;
	}
	.neck {
		stroke-width: 1.5;
	}
	.tail {
		stroke-width: 0.55;
	}
	.ear {
		fill: #6e4426;
	}
	.blanket {
		fill: #2f8f4e;
		stroke: #2a1a10;
		stroke-width: 0.2;
	}
	.bib {
		fill: #fff;
	}
	.bib-num {
		font-family: var(--font-secondary);
		font-size: 1.3px;
		font-weight: 700;
		fill: #2a1a10;
	}

	/* hidden until hovered */
	.pop {
		transform: translateY(18px);
	}
	.marge {
		transform: translateY(24px);
	}
	.lure,
	.run,
	.half {
		opacity: 0;
	}

	/* the race: the rabbit whizzes by, the greyhound gallops after it */
	.active .lure {
		animation: lure 1.4s linear 0.3s both;
	}
	@keyframes lure {
		0% {
			opacity: 1;
			transform: none;
		}
		95% {
			opacity: 1;
		}
		100% {
			opacity: 0;
			transform: translateX(var(--lure));
		}
	}
	.active .run {
		animation: run 1.2s cubic-bezier(0.2, 0.6, 0.4, 1) 0.45s both;
	}
	@keyframes run {
		0% {
			opacity: 1;
			transform: none;
		}
		100% {
			opacity: 1;
			transform: translateX(var(--run));
		}
	}
	.leg-b {
		transform-origin: -3.2px -4.2px;
	}
	.leg-f {
		transform-origin: 2.8px -4.2px;
	}
	.active .leg-b {
		animation: gallop 0.15s ease-in-out 0.45s 7 alternate;
	}
	.active .leg-f {
		animation: gallop 0.15s ease-in-out 0.45s 7 alternate-reverse;
	}
	@keyframes gallop {
		from {
			transform: rotate(-30deg);
		}
		to {
			transform: rotate(30deg);
		}
	}
	/* ...he gives up: head and tail drop. Perks up again for the leap */
	.head,
	.tail {
		transform-box: fill-box;
	}
	.head {
		transform-origin: 0% 100%;
	}
	.tail {
		transform-origin: 100% 0%;
	}
	.active .head {
		animation: mope 1.6s ease-in-out 1.6s both;
	}
	@keyframes mope {
		0% {
			transform: none;
		}
		15%,
		80% {
			transform: rotate(28deg);
		}
		100% {
			transform: none;
		}
	}
	.active .tail {
		animation:
			mope-tail 1.6s ease-in-out 1.6s both,
			wag 0.2s ease-in-out 3.7s infinite alternate;
	}
	@keyframes mope-tail {
		15%,
		80% {
			transform: rotate(-40deg);
		}
	}
	@keyframes wag {
		from {
			transform: rotate(-35deg);
		}
		to {
			transform: rotate(25deg);
		}
	}

	/* Homer pops up */
	.active .homer {
		animation: pop 0.4s cubic-bezier(0.3, 1.5, 0.5, 1) 1.5s both;
	}
	@keyframes pop {
		from {
			transform: translateY(18px);
		}
		to {
			transform: none;
		}
	}
	.arm {
		transform-origin: 4.3px -5.6px;
	}
	/* a sip of beer now and then */
	.active .arm {
		animation: sip 3s ease-in-out 2.6s infinite;
	}
	@keyframes sip {
		0%,
		45%,
		100% {
			transform: none;
		}
		15%,
		30% {
			transform: rotate(-62deg);
		}
	}

	/* the dog gives up: he tears up his slip, slaps his forehead, the beard slips */
	.active .ticket {
		animation: tear 0.01s linear 2.1s both;
	}
	@keyframes tear {
		to {
			opacity: 0;
		}
	}
	.half {
		transform-box: fill-box;
		transform-origin: 50% 50%;
	}
	.active .half-l {
		animation: fall-l 1.3s ease-in 2.1s forwards;
	}
	.active .half-r {
		animation: fall-r 1.4s ease-in 2.1s forwards;
	}
	@keyframes fall-l {
		0% {
			opacity: 1;
			transform: none;
		}
		15% {
			transform: translate(-0.8px, -0.3px) rotate(-25deg);
		}
		50% {
			transform: translate(0.4px, 5px) rotate(20deg);
		}
		80% {
			opacity: 1;
		}
		100% {
			opacity: 0;
			transform: translate(-0.6px, 11px) rotate(-30deg);
		}
	}
	@keyframes fall-r {
		0% {
			opacity: 1;
			transform: none;
		}
		15% {
			transform: translate(0.8px, -0.3px) rotate(25deg);
		}
		50% {
			transform: translate(-0.3px, 4.5px) rotate(-25deg);
		}
		80% {
			opacity: 1;
		}
		100% {
			opacity: 0;
			transform: translate(0.9px, 12px) rotate(35deg);
		}
	}
	.slap {
		transform-origin: -4.3px -5.6px;
	}
	.active .slap {
		animation: slap 1.4s ease-out 2.25s both;
	}
	@keyframes slap {
		0% {
			transform: none;
		}
		12%,
		75% {
			transform: rotate(43deg);
		}
		100% {
			transform: none;
		}
	}
	.beard,
	.elastic {
		transform-box: fill-box;
		transform-origin: 50% 0%;
	}
	.active .beard {
		animation: beard 0.35s cubic-bezier(0.3, 1.6, 0.5, 1) 2.35s both;
	}
	@keyframes beard {
		to {
			transform: translateY(1.2px) rotate(-6deg);
		}
	}
	.active .elastic {
		animation: elastic 0.35s cubic-bezier(0.3, 1.6, 0.5, 1) 2.35s both;
	}
	@keyframes elastic {
		to {
			transform: scaleY(1.5);
		}
	}

	/* the blue bush rises behind the roof */
	.active .marge {
		animation: marge 0.9s ease-out 2.2s both;
	}
	@keyframes marge {
		from {
			transform: translateY(24px);
		}
		to {
			transform: none;
		}
	}

	.bush {
		transform-box: fill-box;
		transform-origin: 50% 100%;
	}
	.active .bush {
		animation: rustle 2.4s ease-in-out 3.1s infinite alternate;
	}
	@keyframes rustle {
		from {
			transform: rotate(-2deg);
		}
		to {
			transform: rotate(2deg);
		}
	}

	/* the kid pops up, arms out, and the dog leaps into them */
	.active .bart {
		animation: pop 0.4s cubic-bezier(0.3, 1.5, 0.5, 1) 2.6s both;
	}
	.active .leap-x {
		animation: leap-x 0.6s linear 3.1s both;
	}
	@keyframes leap-x {
		from {
			transform: none;
		}
		to {
			transform: translateX(var(--lx));
		}
	}
	.active .leap-y {
		animation: leap-y 0.6s linear 3.1s both;
	}
	@keyframes leap-y {
		0% {
			transform: none;
			animation-timing-function: ease-out;
		}
		35% {
			transform: translateY(-10px);
			animation-timing-function: ease-in;
		}
		100% {
			transform: translateY(var(--ly));
		}
	}
	.arms {
		transform-box: fill-box;
		transform-origin: 50% 100%;
	}
	.active .arms {
		animation: hug 0.3s ease-out 3.65s both;
	}
	@keyframes hug {
		to {
			transform: scale(0.6, 0.85);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.active .lure,
		.active .run,
		.active .leg-b,
		.active .leg-f,
		.active .head,
		.active .tail,
		.active .homer,
		.active .arm,
		.active .ticket,
		.active .half-l,
		.active .half-r,
		.active .slap,
		.active .beard,
		.active .elastic,
		.active .bush,
		.active .marge,
		.active .bart,
		.active .leap-x,
		.active .leap-y,
		.active .arms {
			animation: none;
		}
		/* hovered: the happy ending, all at once */
		.active .homer,
		.active .bart,
		.active .marge {
			transform: none;
			opacity: 1;
		}
		.active .run {
			opacity: 1;
			transform: translateX(var(--run));
		}
		.active .leap-x {
			transform: translateX(var(--lx));
		}
		.active .leap-y {
			transform: translateY(var(--ly));
		}
	}
</style>
