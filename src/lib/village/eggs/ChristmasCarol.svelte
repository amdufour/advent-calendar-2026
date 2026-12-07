<svelte:options namespace="svg" />

<script>
	// A Christmas Carol (house 12, dome), kept subtle: hints rather than a film's look.
	// On hover: a grumpy old man in a nightcap and nightshirt leans out of the middle
	// top window, candle in hand; a pale, see-through figure rises beside the window,
	// trailing a chain, its jaw tied up with a cloth (Marley, if you know); the old man
	// jumps, his candle blows out, and he's left trembling while the ghost hovers.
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

	<!-- the ghost, rising beside the window (not cut off: it passes through things) -->
	<g transform={`translate(${win.cx + 11 * K},${win.cy + win.wh / 2}) scale(${K})`}>
		<g class="ghost">
			<g class="hover">
				<ellipse cx="0" cy="-7" rx="5.6" ry="7.4" class="aura" />
				<!-- wispy arms raised -->
				<path d="M-2.6,-8Q-4.4,-9.2 -4.8,-11.2M2.6,-8Q4.4,-9.2 4.8,-11.2" class="arm" />
				<path
					d="M-3,-8.5Q-3.2,-12.6 0,-12.8Q3.2,-12.6 3,-8.5Q2.8,-4.4 1.2,-2.4Q0.4,-1 1.6,0.4Q-0.6,0 -1,-2Q-2.8,-4.4 -3,-8.5Z"
					class="sheet"
				/>
				<!-- hollow eyes, a gaping mouth, the jaw tied up with a cloth -->
				<ellipse cx="-0.9" cy="-10.6" rx="0.35" ry="0.5" class="hollow" />
				<ellipse cx="0.9" cy="-10.6" rx="0.35" ry="0.5" class="hollow" />
				<ellipse cx="0" cy="-8.9" rx="0.4" ry="0.55" class="hollow" />
				<path d="M-1.9,-11.5Q-2.3,-8.3 0,-8Q2.3,-8.3 1.9,-11.5" class="cloth" />
				<path d="M0,-12.8L-1,-13.6L-0.9,-12.3ZM0,-12.8L1,-13.6L0.9,-12.3Z" class="knot" />
				<!-- the chain he forged in life, with a cash box at the end -->
				<g class="chain">
					<path
						d="M-4.6,-10.6Q-3.4,-4.6 0.4,-5.2Q3,-5.8 3.3,-3.2Q3.5,-1.4 2.8,-0.4"
						class="links"
					/>
					<rect x="2.1" y="-0.5" width="1.5" height="1.1" rx="0.15" class="box" />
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
		fill: #cfe9ff;
		opacity: 0.22;
	}
	.sheet {
		fill: #e4f3ff;
		stroke: #9cc6e6;
		stroke-width: 0.25;
	}
	.arm {
		fill: none;
		stroke: #e4f3ff;
		stroke-width: 1.1;
		stroke-linecap: round;
	}
	.hollow {
		fill: #5b7a99;
	}
	.cloth {
		fill: none;
		stroke: #fbfdff;
		stroke-width: 0.55;
		stroke-linecap: round;
	}
	.knot {
		fill: #fbfdff;
		stroke: #9cc6e6;
		stroke-width: 0.15;
	}
	.links {
		fill: none;
		stroke: #8ea5b8;
		stroke-width: 0.45;
		stroke-dasharray: 0.6 0.3;
	}
	.box {
		fill: #8ea5b8;
		stroke: #5b7a99;
		stroke-width: 0.15;
	}

	/* hidden until hovered */
	.pop {
		transform: translateY(18px);
	}
	.fright {
		opacity: 0;
	}
	.ghost {
		opacity: 0;
		transform: translateY(8px);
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
			snuff 0.3s ease-in 2s forwards;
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
		animation: smoke 1.6s ease-out 2.1s forwards;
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

	/* the ghost rises beside the window */
	.active .ghost {
		animation: rise 1s ease-out 1s both;
	}
	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(8px);
		}
		to {
			opacity: 0.88;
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
	.chain {
		transform-origin: -4.6px -10.6px;
	}
	.active .chain {
		animation: rattle 1.2s ease-in-out 2s infinite alternate;
	}
	@keyframes rattle {
		from {
			transform: rotate(-4deg);
		}
		to {
			transform: rotate(5deg);
		}
	}

	/* ...he sees it: a jump, wide eyes, the candle goes out, and he trembles */
	.active .jump {
		animation: jump 0.45s ease-out 1.9s both;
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
		animation: swap-out 0.01s linear 1.9s forwards;
	}
	.active .fright {
		animation: swap-in 0.01s linear 1.9s forwards;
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
		animation: cap 0.45s ease-out 1.9s both;
	}
	@keyframes cap {
		35% {
			transform: translateY(-0.8px) rotate(-8deg);
		}
	}
	.active .tremble {
		animation: tremble 0.12s linear 2.4s infinite alternate;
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
		.active .ghost,
		.active .hover,
		.active .chain,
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
		.active .ghost {
			opacity: 0.88;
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
