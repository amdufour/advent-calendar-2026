<svelte:options namespace="svg" />

<script>
	// A Christmas Carol (house 12, dome), kept subtle: hints rather than a film's look.
	// On hover: a grumpy old man in a nightcap and nightshirt leans out of the middle
	// top window, candle in hand, and three spirits come for him one after the other:
	// a small pale child with a flame of light on its head and a sprig of holly (Past),
	// on the left; a jolly giant in a fur-trimmed green robe, holly crown and torch
	// (Present), on the right; then a faceless black hooded cloak (Yet to Come) sinks
	// over the roof and points down at him. His candle goes out and he trembles.
	// win: the window { cx, cy, wh } (house coordinates).
	let { win, active = false } = $props();

	const K = 1.85; // characters are drawn bigger than life, at the same scale on every house
	const uid = $props.id();
</script>

<g class="carol" class:active aria-hidden="true">
	<!-- the old man, cut off at the sill -->
	<g transform={`translate(${win.cx},${win.cy})`}>
		<clipPath id={`${uid}-sill`}>
			<rect x="-30" y="-60" width="60" height={60 + win.wh / 2} />
		</clipPath>
		<g clip-path={`url(#${uid}-sill)`}>
			<g transform={`translate(0,${win.wh / 2}) scale(${K})`}>
				<g class="pop">
					<g class="jump">
						<g class="tremble">
							<!-- thin shoulders in a nightshirt -->
							<path d="M-3.4,0V-4.4Q-3.4,-6.4 0,-6.6Q3.4,-6.4 3.4,-4.4V0Z" class="shirt" />
							<path d="M-0.9,-6.5L0,-5.2L0.9,-6.5" class="crease" />
							<!-- long thin face, grey tufts, a long nose -->
							<path d="M-2.1,-10.2Q-2.8,-9 -2.1,-7.9M2.1,-10.2Q2.8,-9 2.1,-7.9" class="tuft" />
							<ellipse cx="0" cy="-9.4" rx="2" ry="2.5" class="skin" />
							<circle cx="-0.85" cy="-9.9" r="0.27" class="ink" />
							<circle cx="0.85" cy="-9.9" r="0.27" class="ink" />
							<path d="M0.1,-10L1,-8.5L0,-8.4" class="nose" />
							<!-- the scowl... -->
							<g class="scowl">
								<path d="M-1.5,-10.9L-0.4,-10.4M1.5,-10.9L0.4,-10.4" class="brow" />
								<path d="M-0.8,-7.6Q0,-8 0.8,-7.6" class="line" />
							</g>
							<!-- ...and the fright -->
							<g class="fright">
								<path
									d="M-1.5,-10.6Q-0.9,-11.4 -0.3,-10.8M1.5,-10.6Q0.9,-11.4 0.3,-10.8"
									class="brow"
								/>
								<ellipse cx="0" cy="-7.6" rx="0.35" ry="0.5" class="ink" />
							</g>
							<!-- a long floppy nightcap with a tassel -->
							<g class="cap">
								<path
									d="M-2.3,-10.3Q-2.3,-13.4 0.5,-13.3Q3,-13.1 3.9,-10.6L4.6,-7.6L3.6,-7.8L2.6,-10.2Q1.6,-11.1 -2.3,-10.3Z"
									class="nightcap"
								/>
								<path d="M-2.3,-10.4Q0,-11.3 2.5,-10.3" class="band" />
								<circle cx="4.2" cy="-7.4" r="0.6" class="tassel" />
							</g>
							<!-- the candle in a chamberstick -->
							<path d="M-2.9,-4.8L-4.9,-7.2" class="sleeve" />
							<circle cx="-5.1" cy="-7.4" r="0.8" class="skin" />
							<ellipse cx="-5.1" cy="-7.8" rx="1.5" ry="0.35" class="brass" />
							<rect x="-5.5" y="-10.8" width="0.8" height="3" class="candle" />
							<g class="flame">
								<circle cx="-5.1" cy="-11.6" r="2.4" class="glow" />
								<path d="M-5.1,-12.8Q-4.5,-11.6 -5.1,-10.9Q-5.7,-11.6 -5.1,-12.8Z" class="fire" />
							</g>
							<path d="M-5.1,-11Q-5.6,-12 -5,-12.8Q-4.5,-13.6 -5.1,-14.4" class="smoke" />
						</g>
					</g>
				</g>
			</g>
		</g>
	</g>

	<!-- the three spirits (not cut off: they pass through things) -->
	<!-- Past: a small pale child, a flame of light on its head, holly in hand -->
	<g transform={`translate(${win.cx - 11 * K},${win.cy + win.wh / 2}) scale(${K})`}>
		<g class="spirit past">
			<g class="hover">
				<circle cx="0" cy="-12.6" r="4" class="halo" />
				<ellipse cx="0" cy="-6.5" rx="4.4" ry="6.8" class="aura" />
				<path d="M-1.6,-5.8L-2.8,-3.4M1.6,-5.8L3.4,-8.2" class="tunic-arm" />
				<path d="M-2.4,0L-1.8,-6.4Q0,-7.4 1.8,-6.4L2.4,0Q0,-0.8 -2.4,0Z" class="tunic" />
				<path d="M-2,-3.6Q0,-3.1 2,-3.6" class="sash" />
				<!-- the holly sprig -->
				<ellipse
					cx="3.1"
					cy="-9.2"
					rx="0.9"
					ry="0.45"
					class="leaf"
					transform="rotate(-35 3.1 -9.2)"
				/>
				<ellipse
					cx="4.4"
					cy="-9.3"
					rx="0.9"
					ry="0.45"
					class="leaf"
					transform="rotate(35 4.4 -9.3)"
				/>
				<circle cx="3.6" cy="-8.6" r="0.45" class="berry" />
				<circle cx="4.1" cy="-8.3" r="0.4" class="berry" />
				<circle cx="3.4" cy="-8.2" r="0.8" class="pale-skin" />
				<!-- an ageless face in long white hair -->
				<path d="M-1.9,-9.2Q-2.3,-7 -1.5,-6.3M1.9,-9.2Q2.3,-7 1.5,-6.3" class="white-hair" />
				<circle cx="0" cy="-8.9" r="1.8" class="pale-skin" />
				<path d="M-1.8,-9.3Q0,-11.4 1.8,-9.3" class="white-hair" />
				<circle cx="-0.6" cy="-9" r="0.22" class="ink" />
				<circle cx="0.6" cy="-9" r="0.22" class="ink" />
				<path d="M-0.5,-8Q0,-7.7 0.5,-8" class="line" />
				<g class="crown-flame">
					<path d="M0,-14.6Q1.2,-12.6 0,-10.8Q-1.2,-12.6 0,-14.6Z" class="light" />
				</g>
			</g>
		</g>
	</g>

	<!-- Present: a jolly giant, green robe trimmed with fur, holly crown, a torch -->
	<g transform={`translate(${win.cx + 11 * K},${win.cy + win.wh / 2}) scale(${K * 1.1})`}>
		<g class="spirit present">
			<g class="hover">
				<circle cx="-5.5" cy="-13.2" r="3.4" class="halo" />
				<path d="M3.2,-6.8Q5,-5.4 3.8,-4" class="robe-arm" />
				<path d="M-4.2,0Q-4.4,-5 -3,-7.6Q0,-8.8 3,-7.6Q4.4,-5 4.2,0Z" class="robe" />
				<path d="M-4.1,-0.2H4.1M0,-8.2V-0.2" class="fur" />
				<!-- the torch held high -->
				<path d="M-3.2,-6.8L-5.3,-9.4" class="robe-arm" />
				<path d="M-6,-10.2H-5L-4.8,-12.4H-6.2Z" class="brass" />
				<circle cx="-5.4" cy="-9.8" r="0.85" class="skin" />
				<g class="torch-flame">
					<path d="M-5.5,-15Q-4.3,-13.6 -5.5,-12.4Q-6.7,-13.6 -5.5,-15Z" class="fire" />
				</g>
				<!-- a big kind face, brown curls and beard -->
				<path d="M-2.2,-10.6Q-3.3,-9.4 -2.7,-8.2M2.2,-10.6Q3.3,-9.4 2.7,-8.2" class="curls" />
				<circle cx="0" cy="-10.2" r="2.2" class="skin" />
				<path d="M-2,-9.8Q-2.3,-6.8 0,-6.3Q2.3,-6.8 2,-9.8Q0,-8.6 -2,-9.8Z" class="beard" />
				<circle cx="-1.2" cy="-9.9" r="0.45" class="cheek" />
				<circle cx="1.2" cy="-9.9" r="0.45" class="cheek" />
				<path d="M-1.1,-10.7Q-0.75,-11.1 -0.4,-10.7M0.4,-10.7Q0.75,-11.1 1.1,-10.7" class="line" />
				<path d="M-0.8,-9.1Q0,-8.4 0.8,-9.1Z" class="mouth" />
				<path d="M-2.2,-11.5Q0,-12.9 2.2,-11.5" class="wreath" />
				<circle cx="-1.2" cy="-12.2" r="0.38" class="berry" />
				<circle cx="0.3" cy="-12.45" r="0.38" class="berry" />
				<circle cx="1.5" cy="-12" r="0.38" class="berry" />
			</g>
		</g>
	</g>

	<!-- Yet to Come: a faceless black hooded cloak, sinking over the roof, pointing -->
	<g transform={`translate(${win.cx + 2.5 * K},${win.cy - win.wh / 2 - 13}) scale(${K * 1.05})`}>
		<g class="spirit future">
			<g class="hover">
				<ellipse cx="0" cy="-7" rx="5" ry="8" class="dread" />
				<path
					d="M-3.6,0Q-3.2,-6 -2.4,-10.2Q-2,-13.6 0,-14Q2,-13.6 2.4,-10.2Q3.2,-6 3.6,0Q2.4,-0.6 1.2,0.2Q0,-0.6 -1.2,0.2Q-2.4,-0.6 -3.6,0Z"
					class="cloak"
				/>
				<ellipse cx="0" cy="-10.6" rx="1.4" ry="1.9" class="void" />
				<g class="point">
					<path d="M-2,-9Q-4.4,-7.6 -5.4,-5" class="cloak-arm" />
					<path d="M-5.5,-4.8L-5.9,-3M-5.5,-4.8L-5,-3.7" class="bone" />
				</g>
			</g>
		</g>
	</g>
</g>

<style>
	.skin {
		fill: #efcaa9;
		stroke: #2a1a10;
		stroke-width: 0.25;
	}
	.ink {
		fill: #2a1a10;
	}
	.line,
	.brow {
		fill: none;
		stroke: #2a1a10;
		stroke-width: 0.25;
		stroke-linecap: round;
	}
	.brow {
		stroke: #8c857b;
		stroke-width: 0.4;
	}
	.nose {
		fill: #efcaa9;
		stroke: #2a1a10;
		stroke-width: 0.2;
		stroke-linejoin: round;
	}
	.tuft {
		fill: none;
		stroke: #cfcac2;
		stroke-width: 0.9;
		stroke-linecap: round;
	}
	.shirt {
		fill: #ece6d6;
		stroke: #2a1a10;
		stroke-width: 0.25;
	}
	.crease {
		fill: none;
		stroke: #b8b0a0;
		stroke-width: 0.2;
	}
	.sleeve {
		fill: none;
		stroke: #ece6d6;
		stroke-width: 1.5;
		stroke-linecap: round;
	}
	.nightcap {
		fill: #8a9bb0;
		stroke: #2a1a10;
		stroke-width: 0.25;
	}
	.band {
		fill: none;
		stroke: #ece6d6;
		stroke-width: 0.7;
		stroke-linecap: round;
	}
	.tassel {
		fill: #ece6d6;
	}
	.brass {
		fill: #c9a24a;
		stroke: #7a5a1e;
		stroke-width: 0.15;
	}
	.candle {
		fill: #f4efe0;
		stroke: #b8b0a0;
		stroke-width: 0.12;
	}
	.glow {
		fill: #ffd88a;
		opacity: 0.35;
	}
	.fire {
		fill: #ffcf5a;
		stroke: #e8892c;
		stroke-width: 0.15;
	}
	.smoke {
		fill: none;
		stroke: #d8d4cc;
		stroke-width: 0.35;
		stroke-linecap: round;
		opacity: 0;
	}
	.aura {
		fill: #fffbe0;
		opacity: 0.2;
	}
	.halo {
		fill: #ffe9a0;
		opacity: 0.3;
	}
	.tunic {
		fill: #fbfbf4;
		stroke: #b9cbe0;
		stroke-width: 0.25;
	}
	.tunic-arm {
		fill: none;
		stroke: #fbfbf4;
		stroke-width: 1;
		stroke-linecap: round;
	}
	.sash {
		fill: none;
		stroke: #f2c230;
		stroke-width: 0.45;
	}
	.pale-skin {
		fill: #f8ece0;
		stroke: #b9cbe0;
		stroke-width: 0.2;
	}
	.white-hair {
		fill: none;
		stroke: #fffdf2;
		stroke-width: 0.8;
		stroke-linecap: round;
	}
	.light {
		fill: #ffe680;
		stroke: #f2b33a;
		stroke-width: 0.15;
	}
	.leaf {
		fill: #2f7d3f;
	}
	.berry {
		fill: #d9262f;
	}
	.robe {
		fill: #2f7d3f;
		stroke: #2a1a10;
		stroke-width: 0.25;
	}
	.robe-arm {
		fill: none;
		stroke: #2f7d3f;
		stroke-width: 1.6;
		stroke-linecap: round;
	}
	.fur {
		fill: none;
		stroke: #fbfbf4;
		stroke-width: 0.8;
		stroke-linecap: round;
	}
	.curls {
		fill: none;
		stroke: #7a4a26;
		stroke-width: 1;
		stroke-linecap: round;
	}
	.beard {
		fill: #7a4a26;
	}
	.cheek {
		fill: #e98a7a;
		opacity: 0.7;
	}
	.mouth {
		fill: #5a1e1e;
	}
	.wreath {
		fill: none;
		stroke: #2f7d3f;
		stroke-width: 0.8;
		stroke-linecap: round;
	}
	.dread {
		fill: #9fb0c8;
		opacity: 0.18;
	}
	.cloak {
		fill: #1b1920;
		stroke: #a9b6c8;
		stroke-width: 0.3;
	}
	.cloak-arm {
		fill: none;
		stroke: #1b1920;
		stroke-width: 1.4;
		stroke-linecap: round;
	}
	.void {
		fill: #050407;
	}
	.bone {
		fill: none;
		stroke: #d9d4c8;
		stroke-width: 0.35;
		stroke-linecap: round;
	}

	/* hidden until hovered */
	.pop {
		transform: translateY(18px);
	}
	.fright {
		opacity: 0;
	}
	.spirit {
		opacity: 0;
	}

	/* he leans out, candle in hand */
	.active .pop {
		animation: pop 0.4s cubic-bezier(0.3, 1.5, 0.5, 1) 0.2s both;
	}
	@keyframes pop {
		from {
			transform: translateY(18px);
		}
		to {
			transform: none;
		}
	}
	.flame {
		transform-box: fill-box;
		transform-origin: 50% 80%;
	}
	.active .flame {
		animation:
			flicker 0.35s ease-in-out infinite alternate,
			snuff 0.3s ease-in 4.3s forwards;
	}
	@keyframes flicker {
		from {
			transform: scale(1, 1) skewX(-4deg);
		}
		to {
			transform: scale(0.9, 1.08) skewX(4deg);
		}
	}
	@keyframes snuff {
		to {
			transform: scale(0.2, 0) skewX(30deg);
			opacity: 0;
		}
	}
	.active .smoke {
		animation: smoke 1.6s ease-out 4.4s forwards;
	}
	@keyframes smoke {
		0% {
			opacity: 0.9;
			transform: none;
		}
		100% {
			opacity: 0;
			transform: translateY(-3px);
		}
	}

	/* the spirits come one after the other: Past, Present, then Yet to Come */
	.active .past {
		animation: rise 1s ease-out 1s both;
	}
	.active .present {
		animation: rise 1s ease-out 2.4s both;
	}
	.active .future {
		animation: sink 1.2s ease-out 3.6s both;
	}
	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(8px);
		}
		to {
			opacity: 0.9;
			transform: none;
		}
	}
	@keyframes sink {
		from {
			opacity: 0;
			transform: translateY(-8px);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	.active .hover {
		animation: bob 2.4s ease-in-out 2s infinite alternate;
	}
	@keyframes bob {
		from {
			transform: translate(0, 0);
		}
		to {
			transform: translate(-0.8px, -1.6px);
		}
	}
	.crown-flame,
	.torch-flame {
		transform-box: fill-box;
		transform-origin: 50% 90%;
	}
	.active .crown-flame,
	.active .torch-flame {
		animation: flicker 0.4s ease-in-out infinite alternate;
	}
	/* Yet to Come raises its arm and points down at him */
	.point {
		transform-origin: -2px -9px;
		transform: rotate(-60deg);
	}
	.active .point {
		animation: point 0.5s ease-out 4.1s both;
	}
	@keyframes point {
		from {
			transform: rotate(-60deg);
		}
		to {
			transform: none;
		}
	}

	/* ...he sees it: a jump, wide eyes, the candle goes out, and he trembles */
	.active .jump {
		animation:
			jump 0.45s ease-out 1.6s both,
			jump-again 0.45s ease-out 4.3s;
	}
	@keyframes jump-again {
		0%,
		100% {
			transform: none;
		}
		35% {
			transform: translateY(-1.8px);
		}
	}
	@keyframes jump {
		0%,
		100% {
			transform: none;
		}
		35% {
			transform: translateY(-1.8px);
		}
	}
	.active .scowl {
		animation: swap-out 0.01s linear 1.6s forwards;
	}
	.active .fright {
		animation: swap-in 0.01s linear 1.6s forwards;
	}
	@keyframes swap-out {
		to {
			opacity: 0;
		}
	}
	@keyframes swap-in {
		to {
			opacity: 1;
		}
	}
	.cap {
		transform-origin: 0 -11px;
	}
	.active .cap {
		animation: cap 0.45s ease-out 1.6s both;
	}
	@keyframes cap {
		35% {
			transform: translateY(-0.8px) rotate(-8deg);
		}
	}
	.active .tremble {
		animation: tremble 0.12s linear 2.1s infinite alternate;
	}
	@keyframes tremble {
		from {
			transform: translateX(-0.18px);
		}
		to {
			transform: translateX(0.18px);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.active .pop,
		.active .flame,
		.active .smoke,
		.active .spirit,
		.active .hover,
		.active .crown-flame,
		.active .torch-flame,
		.active .point,
		.active .jump,
		.active .scowl,
		.active .fright,
		.active .cap,
		.active .tremble {
			animation: none;
		}
		/* hovered: the fright, all at once */
		.active .pop {
			transform: none;
		}
		.active .spirit {
			opacity: 0.9;
		}
		.active .point {
			transform: none;
		}
		.active .scowl,
		.active .flame {
			opacity: 0;
		}
		.active .fright {
			opacity: 1;
		}
	}
</style>
