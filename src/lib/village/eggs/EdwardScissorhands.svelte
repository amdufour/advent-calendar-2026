<svelte:options namespace="svg" />

<script>
	// Edward Scissorhands (house 16, pointed roof), kept subtle: a generic figure and
	// the telling props, not the film's look. On hover: a pale figure in black, spiky
	// hair, blades for hands, stands on the roof by a block of ice and carves it into
	// an angel; the shavings drift down over the house as snow, and a girl leans out
	// of the top window and twirls in it.
	// w: house width; roofAt(x): y of the roof surface (snow included) at local x;
	// win: the girl's window { cx, cy, wh } (house coordinates).
	let { w, roofAt, win, active = false } = $props();

	const K = 1.85; // characters are drawn bigger than life, at the same scale on every house
	const E = K * 1.45; // he and his ice block stand out a bit more, up on the roof
	const uid = $props.id();

	const ed = $derived({ x: w / 2 - 5 * E, y: roofAt(w / 2 - 5 * E) });
	const ice = $derived({ x: w / 2 + 3.2 * E, y: roofAt(w / 2 + 3.2 * E) });

	// the shavings: they leave the block and drift down over the front of the house
	const FLAKES = Array.from({ length: 36 }, (_, i) => {
		const r = (k) => {
			const s = Math.sin(i * 91.7 + k * 47.3) * 43758.5453;
			return s - Math.floor(s);
		};
		return {
			dx: (r(1) - 0.45) * 70,
			dy: 60 + r(2) * 60,
			sway: (r(3) - 0.5) * 10,
			r: 0.9 + r(4) * 0.8,
			delay: 0.9 + (i / 36) * 3,
			dur: 3.2 + r(5) * 1.6
		};
	});
</script>

<g class="edward" class:active aria-hidden="true">
	<!-- the snow he makes, behind him and the block -->
	<g transform={`translate(${ice.x},${ice.y - 9 * E})`}>
		{#each FLAKES as f, i (i)}
			<circle
				r={f.r}
				class="flake"
				style:--dx={`${f.dx}px`}
				style:--dy={`${f.dy}px`}
				style:--sway={`${f.sway}px`}
				style:--d={`${f.delay}s`}
				style:--t={`${f.dur}s`}
			/>
		{/each}
	</g>

	<!-- the block of ice, turning into an angel -->
	<g transform={`translate(${ice.x},${ice.y}) scale(${E})`}>
		<g class="appear">
			<path d="M-2.8,0.6L-2.6,-10.2H2.6L2.8,0.6Z" class="block" />
			<path d="M-1.6,-9.4V-2M1.4,-8.6V-4" class="shine block-shine" />
			<g class="angel">
				<path d="M-0.5,-6.4Q-3.6,-9.6 -3.2,-4.2Q-1.9,-4.9 -0.5,-4.7Z" class="ice" />
				<path d="M0.5,-6.4Q3.6,-9.6 3.2,-4.2Q1.9,-4.9 0.5,-4.7Z" class="ice" />
				<path d="M-1.4,0.6L-0.8,-6.6Q0,-7.2 0.8,-6.6L1.4,0.6Z" class="ice" />
				<circle cx="0" cy="-8.1" r="1.1" class="ice" />
				<path d="M-0.4,-6L-0.2,-1.4" class="shine" />
			</g>
		</g>
	</g>

	<!-- the man with blades for hands -->
	<g transform={`translate(${ed.x},${ed.y}) scale(${E})`}>
		<g class="appear">
			<!-- thin legs in black, buckled -->
			<path d="M-0.8,0L-0.6,-5.2M0.8,0L0.6,-5.2" class="leg" />
			<path d="M-1.3,-1.8H-0.1M0.1,-3.4H1.3" class="buckle" />
			<!-- black leather suit, criss-crossed with straps -->
			<path d="M-2,-4.8L-2.3,-10.4Q0,-11.2 2.3,-10.4L2,-4.8Z" class="suit" />
			<path d="M-2,-9.6L1.9,-6.4M-1.9,-6.8L2,-8.8M-2,-5.6H2" class="strap" />
			<!-- left hand: blades hanging down -->
			<path d="M-2.1,-9.9L-3.3,-7.2" class="arm" />
			<path
				d="M-3.3,-7.2L-4.4,-4.4M-3.3,-7.2L-3.5,-4.1M-3.3,-7.2L-2.6,-4.4M-3.3,-7.2L-4.6,-5.6"
				class="blade"
			/>
			<!-- right hand: snipping at the ice -->
			<g class="snip">
				<path d="M2.1,-9.9L4,-9.4" class="arm" />
				<path
					d="M4,-9.4L7.2,-10.6M4,-9.4L7.4,-9.3M4,-9.4L6.9,-8.1M4,-9.4L6.6,-11.6"
					class="blade"
				/>
			</g>
			<!-- pale face, dark rings round the eyes, a scar or two -->
			<ellipse cx="0" cy="-12.8" rx="1.7" ry="2.1" class="face" />
			<circle cx="-0.65" cy="-13.1" r="0.5" class="ring" />
			<circle cx="0.65" cy="-13.1" r="0.5" class="ring" />
			<circle cx="-0.65" cy="-13.1" r="0.2" class="ink" />
			<circle cx="0.65" cy="-13.1" r="0.2" class="ink" />
			<path d="M-1.1,-12.2L-0.6,-11.7M0.9,-11.9L1.2,-12.5" class="scar" />
			<path d="M-0.45,-11.3H0.45" class="mouth" />
			<!-- wild spiky black hair -->
			<path
				d="M-1.9,-13.2L-3.3,-13.6L-2.1,-14.3L-3,-15.7L-1.3,-15.1L-1,-16.7L0.1,-15.4L1.2,-16.6L1.4,-15L2.9,-15.5L2.2,-14.1L3.4,-13.5L1.9,-13.2Q0,-14.6 -1.9,-13.2Z"
				class="hair"
			/>
		</g>
	</g>

	<!-- the girl at the top window, twirling in the snow (cut off at the sill) -->
	<g transform={`translate(${win.cx},${win.cy})`}>
		<clipPath id={`${uid}-sill`}>
			<rect x="-30" y="-60" width="60" height={60 + win.wh / 2} />
		</clipPath>
		<g clip-path={`url(#${uid}-sill)`}>
			<g transform={`translate(0,${win.wh / 2}) scale(${K})`}>
				<g class="girl">
					<g class="twirl">
						<path d="M-2.3,-10.6Q-3,-7.6 -2.4,-5.6M2.3,-10.6Q3,-7.6 2.4,-5.6" class="locks" />
						<path d="M-3.2,0L-2.2,-6.4Q0,-7.2 2.2,-6.4L3.2,0Z" class="dress" />
						<path d="M-2,-6L-4.6,-8.2M2,-6L4.6,-8.2" class="sleeve" />
						<circle cx="-4.8" cy="-8.4" r="0.7" class="skin" />
						<circle cx="4.8" cy="-8.4" r="0.7" class="skin" />
						<circle cx="0" cy="-9.4" r="2.2" class="skin" />
						<path
							d="M-2.3,-9.2Q-2.6,-12.4 0,-12Q2.6,-12.4 2.3,-9.2Q1,-10.8 -2.3,-9.2Z"
							class="hairfair"
						/>
						<path d="M-1.1,-9.4Q-0.8,-9.8 -0.5,-9.4M0.5,-9.4Q0.8,-9.8 1.1,-9.4" class="line" />
						<path d="M-0.6,-8.3Q0,-7.8 0.6,-8.3" class="line" />
					</g>
				</g>
			</g>
		</g>
	</g>
</g>

<style>
	.leg {
		fill: none;
		stroke: #15131a;
		stroke-width: 0.9;
		stroke-linecap: round;
	}
	.buckle,
	.strap {
		fill: none;
		stroke: #77737f;
		stroke-width: 0.25;
	}
	.suit {
		fill: #1a1820;
		stroke: #0b0a0d;
		stroke-width: 0.25;
	}
	.arm {
		fill: none;
		stroke: #1a1820;
		stroke-width: 0.9;
		stroke-linecap: round;
	}
	.blade {
		fill: none;
		stroke: #d6dce3;
		stroke-width: 0.22;
		stroke-linecap: round;
	}
	.face {
		fill: #f3eeea;
		stroke: #2a1a10;
		stroke-width: 0.2;
	}
	.ring {
		fill: #8a7c94;
		opacity: 0.55;
	}
	.ink {
		fill: #1a1820;
	}
	.scar {
		fill: none;
		stroke: #b98f92;
		stroke-width: 0.15;
	}
	.mouth {
		fill: none;
		stroke: #6d4a52;
		stroke-width: 0.2;
		stroke-linecap: round;
	}
	.hair {
		fill: #0e0c10;
	}
	.block {
		fill: #d8f1fb;
		stroke: #8fc6dd;
		stroke-width: 0.25;
		opacity: 0.9;
	}
	.ice {
		fill: #e6f7fd;
		stroke: #8fc6dd;
		stroke-width: 0.25;
	}
	.shine {
		fill: none;
		stroke: #ffffff;
		stroke-width: 0.35;
		stroke-linecap: round;
		opacity: 0.8;
	}
	.flake {
		fill: #ffffff;
		opacity: 0;
	}
	.dress {
		fill: #bcd6ef;
		stroke: #2a1a10;
		stroke-width: 0.25;
	}
	.sleeve {
		fill: none;
		stroke: #bcd6ef;
		stroke-width: 1.1;
		stroke-linecap: round;
	}
	.skin {
		fill: #f6d7bd;
		stroke: #2a1a10;
		stroke-width: 0.2;
	}
	.hairfair {
		fill: #f1d58a;
	}
	.locks {
		fill: none;
		stroke: #f1d58a;
		stroke-width: 1.2;
		stroke-linecap: round;
	}
	.line {
		fill: none;
		stroke: #2a1a10;
		stroke-width: 0.22;
		stroke-linecap: round;
	}

	/* hidden until hovered */
	.appear {
		opacity: 0;
	}
	.angel {
		opacity: 0;
	}
	.girl {
		transform: translateY(14px);
	}

	/* he's there on the roof with his block of ice */
	.active .appear {
		animation: appear 0.5s ease-out 0.2s both;
	}
	@keyframes appear {
		from {
			opacity: 0;
			transform: translateY(-3px);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	/* snip, snip, snip */
	.snip {
		transform-origin: 2.1px -9.9px;
	}
	.active .snip {
		animation: snip 0.18s ease-in-out 0.8s infinite alternate;
	}
	@keyframes snip {
		from {
			transform: rotate(-9deg);
		}
		to {
			transform: rotate(7deg);
		}
	}
	/* the block wears away and the angel comes out of it */
	.active .block,
	.active .block-shine {
		animation: carve 3s ease-in 1s both;
	}
	@keyframes carve {
		from {
			opacity: 0.9;
		}
		to {
			opacity: 0;
		}
	}
	.active .angel {
		animation: reveal 3s ease-out 1.2s both;
	}
	@keyframes reveal {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}
	/* the shavings fall as snow over the house */
	.active .flake {
		animation: fall var(--t) linear var(--d) infinite;
	}
	@keyframes fall {
		0% {
			opacity: 0;
			transform: translate(0, 0);
		}
		10% {
			opacity: 0.95;
		}
		50% {
			transform: translate(calc(var(--dx) * 0.5 + var(--sway)), calc(var(--dy) * 0.5));
		}
		85% {
			opacity: 0.9;
		}
		100% {
			opacity: 0;
			transform: translate(var(--dx), var(--dy));
		}
	}
	/* she leans out, then twirls with her arms out */
	.active .girl {
		animation: rise 0.45s cubic-bezier(0.3, 1.5, 0.5, 1) 1.8s both;
	}
	@keyframes rise {
		from {
			transform: translateY(14px);
		}
		to {
			transform: none;
		}
	}
	.active .twirl {
		animation: twirl 1.4s ease-in-out 2.4s infinite;
	}
	@keyframes twirl {
		0%,
		100% {
			transform: scaleX(1);
		}
		50% {
			transform: scaleX(-1);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.active .appear,
		.active .snip,
		.active .block,
		.active .block-shine,
		.active .angel,
		.active .flake,
		.active .girl,
		.active .twirl {
			animation: none;
		}
		/* hovered: the angel done, a few flakes in the air, the girl at the window */
		.active .appear,
		.active .angel {
			opacity: 1;
		}
		.active .block,
		.active .block-shine {
			opacity: 0;
		}
		.active .flake {
			opacity: 0.9;
			transform: translate(calc(var(--dx) * 0.4), calc(var(--dy) * 0.4));
		}
		.active .girl {
			transform: none;
		}
	}
</style>
