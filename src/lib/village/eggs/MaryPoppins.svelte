<svelte:options namespace="svg" />

<script>
	// Mary Poppins (house 21, flat roof, a brick chimney), kept subtle: generic
	// chimney sweeps and a nanny with an umbrella and a carpet bag.
	// On hover: a puff of soot bursts from the chimney and a sweep climbs out of it and
	// hops down onto the roof; two more pop up from behind the roof, and the three of
	// them dance in step, kicking and waving their brushes. A woman floats down from
	// the sky under her black umbrella (parrot-head handle) and lands beside the
	// chimney. A girl and a boy pop up at the top-right window, look up at her, point,
	// and wave when she lands.
	// w: house width; roof: y of the roof top (over the snow); chimney: {x, w, top};
	// cols: window x's; cy: top floor's window y; wh: window height.
	let { w, roof, chimney, cols, cy, wh, active = false } = $props();

	const K = 1.85; // characters are drawn bigger than life, at the same scale on every house
	const uid = $props.id();

	const lip = $derived(chimney.top - 1.6); // the top of the chimney cap
	// where the sweep from the chimney lands, and the other two to his left
	const land = $derived(chimney.x - chimney.w / 2 - 9);
	const gap = $derived((land - w * 0.12) / 2);
	const sweeps = $derived([
		{ x: land - 2 * gap, i: 0, rise: 0.9 },
		{ x: land - gap, i: 1, rise: 1.1 }
	]);
	const BRISTLES =
		'M4.5,-17l0,-2.4M4.5,-17l1.7,-1.7M4.5,-17l2.4,0M4.5,-17l1.7,1.7M4.5,-17l-1.7,-1.7M4.5,-17l-2.4,0M4.5,-17l-1.7,1.7M4.5,-17l0,2';
	// she lands right of the chimney
	const mx = $derived((chimney.x + chimney.w / 2 + w) / 2 + 1);
	// the soot cloud: [x offset, delay, radius]
	const SOOT = [
		[-3, 0, 4.5],
		[3, 0.05, 5],
		[0, 0.12, 6],
		[-5, 0.2, 4],
		[5, 0.25, 4.5],
		[-1.5, 0.32, 5.5],
		[2, 0.4, 5],
		[-4, 0.5, 4],
		[4, 0.55, 4],
		[0, 0.65, 4.5]
	];
	// the kids at the top-right window
	const kx = $derived(cols.at(-1));
</script>

<!-- a chimney sweep, facing us (feet at 0,0): flat cap, sooty face, a long brush -->
{#snippet sweep()}
	<g class="kick">
		<path d="M0.8,-3.2L0.9,0" class="leg" />
	</g>
	<path d="M-0.8,-3.2L-0.9,0" class="leg" />
	<path d="M-2,-6.8L-3.2,-5.2L-2.2,-4.2" class="sleeve" />
	<path d="M-2.1,-2.8V-6.6Q-2.1,-7.6 0,-7.6Q2.1,-7.6 2.1,-6.6V-2.8Z" class="jacket" />
	<path d="M-1,-7.5L0,-6.2L1,-7.5Z" class="scarf" />
	<circle cx="0" cy="-9.6" r="2.2" class="skin" />
	<circle cx="-1" cy="-9" r="0.7" class="smudge" />
	<circle cx="1.1" cy="-10.2" r="0.5" class="smudge" />
	<circle cx="-0.75" cy="-9.8" r="0.25" class="ink" />
	<circle cx="0.75" cy="-9.8" r="0.25" class="ink" />
	<path d="M-0.9,-8.7Q0,-7.8 0.9,-8.7Z" class="grin" />
	<path d="M-2.4,-10.4Q-2.3,-12.3 0,-12.3Q2.3,-12.3 2.4,-10.4Z" class="cap" />
	<path d="M1.4,-10.6L3.4,-10.2L2.1,-10.1Z" class="cap" />
	<g class="brush">
		<path d="M2,-6.8L3.6,-4.6" class="sleeve" />
		<!-- a pale outline so the brush reads against the night sky -->
		<path d="M3.6,-4.4L4.5,-17" class="pole halo" />
		<path d={BRISTLES} class="bristles halo" />
		<path d="M3.6,-4.4L4.5,-17" class="pole" />
		<path d={BRISTLES} class="bristles" />
		<circle cx="3.6" cy="-4.6" r="0.55" class="skin" />
	</g>
{/snippet}

<g class="poppins" class:active aria-hidden="true">
	<clipPath id={`${uid}-roof`}>
		<rect x="-20" y={roof - 80} width={w + 40} height="80" />
	</clipPath>
	<clipPath id={`${uid}-lip`}>
		<rect x="-20" y={lip - 80} width={w + 40} height="80" />
	</clipPath>

	<!-- two sweeps pop up from behind the roof -->
	<g clip-path={`url(#${uid}-roof)`}>
		{#each sweeps as s (s.i)}
			<g transform={`translate(${s.x},${roof}) scale(${K})`}>
				<g class="rise" style:--r={`${s.rise}s`}>
					<g class="dance" style:--i={s.i}>{@render sweep()}</g>
				</g>
			</g>
		{/each}
	</g>

	<!-- the third climbs out of the chimney... -->
	<g clip-path={`url(#${uid}-lip)`}>
		<g transform={`translate(${chimney.x},${lip}) scale(${K})`}>
			<g class="emerge">{@render sweep()}</g>
		</g>
	</g>
	<!-- ...and hops down onto the roof -->
	<g transform={`translate(${chimney.x},${lip})`}>
		<g class="hopx" style:--dx={`${land - chimney.x}px`}>
			<g class="hopy" style:--dy={`${roof - lip}px`}>
				<g class="out">
					<g transform={`scale(${K})`}>
						<g class="dance" style:--i={2}>{@render sweep()}</g>
					</g>
				</g>
			</g>
		</g>
	</g>

	<!-- a puff of soot from the chimney -->
	<g transform={`translate(${chimney.x},${lip})`}>
		{#each SOOT as [sx, d, r], i (i)}
			<circle cx={sx} cy="0" {r} class="soot" style:--d={`${0.3 + d}s`} />
		{/each}
	</g>

	<!-- she floats down under her umbrella -->
	<g transform={`translate(${mx},${roof}) scale(${K})`}>
		<g class="float">
			<g class="drift">
				<!-- the carpet bag -->
				<path d="M-1.6,-6.6L-3.3,-4.4" class="coat-sleeve" />
				<path d="M-4.3,-4.3Q-3.3,-5.6 -2.3,-4.3" class="bag-handle" />
				<rect x="-4.8" y="-4.4" width="3" height="2.2" rx="0.4" class="bag" />
				<path d="M-4.8,-3.3H-1.8" class="bag-band" />
				<!-- feet turned out -->
				<ellipse
					cx="-1.3"
					cy="-0.2"
					rx="0.8"
					ry="0.3"
					transform="rotate(-20,-1.3,-0.2)"
					class="shoe"
				/>
				<ellipse
					cx="1.3"
					cy="-0.2"
					rx="0.8"
					ry="0.3"
					transform="rotate(20,1.3,-0.2)"
					class="shoe"
				/>
				<path d="M-2.6,-0.4L-1.8,-7Q0,-7.8 1.8,-7L2.6,-0.4Z" class="coat" />
				<path d="M0,-7.4V-0.6" class="coat-line" />
				<!-- the umbrella arm, raised -->
				<path d="M1.6,-6.6L2.8,-9.6" class="coat-sleeve" />
				<path d="M2.9,-9.4V-19" class="shaft" />
				<!-- the parrot-head handle -->
				<circle cx="3.3" cy="-8.9" r="0.6" class="parrot" />
				<path d="M3.8,-9.1L4.6,-8.8L3.8,-8.5Z" class="beak" />
				<circle cx="2.9" cy="-9.8" r="0.55" class="glove" />
				<path
					d="M-4.1,-19Q2.9,-25.4 9.9,-19Q8.15,-19.9 6.4,-19Q4.65,-19.9 2.9,-19Q1.15,-19.9 -0.6,-19Q-2.35,-19.9 -4.1,-19Z"
					class="canopy"
				/>
				<path d="M2.9,-22.2V-23.6" class="shaft" />
				<!-- head: dark hair in a bun, a flat black hat with a flower -->
				<circle cx="0" cy="-9.4" r="2.1" class="skin" />
				<path
					d="M-2.1,-9.6Q-2.2,-11.6 0,-11.7Q2.2,-11.6 2.1,-9.6Q1.2,-10.6 0,-10.5Q-1.2,-10.6 -2.1,-9.6Z"
					class="hair"
				/>
				<ellipse cx="0" cy="-11.3" rx="2.7" ry="0.45" class="hat" />
				<rect x="-1.5" y="-12.8" width="3" height="1.6" rx="0.3" class="hat" />
				<circle cx="1.3" cy="-12.2" r="0.5" class="flower" />
				<circle cx="-0.7" cy="-9.4" r="0.24" class="ink" />
				<circle cx="0.7" cy="-9.4" r="0.24" class="ink" />
				<circle cx="-1.2" cy="-8.7" r="0.35" class="cheek" />
				<circle cx="1.2" cy="-8.7" r="0.35" class="cheek" />
				<path d="M-0.7,-8.4Q0,-7.9 0.7,-8.4" class="line" />
			</g>
		</g>
	</g>
	<!-- a girl and a boy at the top-right window, looking up at her -->
	<g transform={`translate(${kx},${cy})`}>
		<clipPath id={`${uid}-sill`}>
			<rect x="-30" y="-60" width="60" height={60 + wh / 2} />
		</clipPath>
		<g clip-path={`url(#${uid}-sill)`}>
			<g transform={`translate(0,${wh / 2}) scale(${K})`}>
				<!-- the girl: fair hair with a ribbon, a green dress -->
				<g transform="translate(-2.4,0)">
					<g class="kid girl">
						<path d="M-2.4,0V-4.4Q-2.4,-6.4 0,-6.5Q2.4,-6.4 2.4,-4.4V0Z" class="dress" />
						<path d="M-1,-6.4Q0,-5.6 1,-6.4" class="collar" />
						<g class="wave">
							<path d="M-2,-5.8L-3.4,-8.4" class="arm-girl" />
							<circle cx="-3.5" cy="-8.7" r="0.55" class="skin" />
						</g>
						<path d="M-2.5,-8.4Q-2.9,-11.6 0,-11.6Q2.9,-11.6 2.5,-8.4L2.3,-7H-2.3Z" class="fair" />
						<circle cx="0" cy="-8.6" r="2.1" class="skin" />
						<path
							d="M-2.2,-8.8Q-2,-10.9 0,-10.9Q2,-10.9 2.2,-8.8Q1,-9.8 0,-9.6Q-1,-9.8 -2.2,-8.8Z"
							class="fair"
						/>
						<path
							d="M1.4,-10.4L2.6,-11.3L2.5,-9.9ZM1.4,-10.4L0.6,-11.6L0.3,-10.5Z"
							class="ribbon"
						/>
						<g class="eyes">
							<circle cx="-0.7" cy="-8.8" r="0.24" class="ink" />
							<circle cx="0.7" cy="-8.8" r="0.24" class="ink" />
						</g>
						<ellipse cx="0" cy="-7.5" rx="0.3" ry="0.4" class="oh" />
						<path d="M-0.8,-7.7Q0,-6.8 0.8,-7.7Z" class="smile" />
					</g>
				</g>
				<!-- the boy: brown hair, an ochre jumper; he points up at her -->
				<g transform="translate(2.4,0)">
					<g class="kid boy">
						<path d="M-2.4,0V-4.6Q-2.4,-6.6 0,-6.7Q2.4,-6.6 2.4,-4.6V0Z" class="jumper" />
						<g class="point">
							<path d="M2,-6L3.4,-8.8" class="arm-boy" />
							<circle cx="3.5" cy="-9.1" r="0.55" class="skin" />
							<path d="M3.6,-9.5L4,-10.6" class="finger" />
						</g>
						<circle cx="0" cy="-8.9" r="2.1" class="skin" />
						<path
							d="M-2.2,-9.1Q-2.4,-11.4 0,-11.3Q2.4,-11.4 2.2,-9.1Q1.6,-10.2 0.6,-9.9Q-0.4,-10.6 -1.2,-9.9Q-1.8,-10.2 -2.2,-9.1Z"
							class="brown"
						/>
						<g class="eyes">
							<circle cx="-0.7" cy="-9.1" r="0.24" class="ink" />
							<circle cx="0.7" cy="-9.1" r="0.24" class="ink" />
						</g>
						<ellipse cx="0" cy="-7.8" rx="0.3" ry="0.4" class="oh" />
						<path d="M-0.8,-8Q0,-7.1 0.8,-8Z" class="smile" />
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
	.leg {
		fill: none;
		stroke: #26262c;
		stroke-width: 1;
		stroke-linecap: round;
	}
	.sleeve {
		fill: none;
		stroke: #3a3a44;
		stroke-width: 1.1;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.jacket {
		fill: #3a3a44;
		stroke: #1a1a20;
		stroke-width: 0.22;
	}
	.scarf {
		fill: #c0392b;
	}
	.smudge {
		fill: #2a2228;
		opacity: 0.35;
	}
	.grin {
		fill: #5a1e1e;
	}
	.cap {
		fill: #26262c;
	}
	.pole {
		fill: none;
		stroke: #8a5a2e;
		stroke-width: 0.4;
		stroke-linecap: round;
	}
	.bristles {
		fill: none;
		stroke: #1a1a20;
		stroke-width: 0.45;
		stroke-linecap: round;
	}
	.soot {
		fill: #4a4448;
		stroke: #7a7478;
		stroke-width: 0.4;
		opacity: 0;
	}
	.halo {
		stroke: #e8e0d0;
		stroke-width: 1.1;
	}
	.pole.halo {
		stroke-width: 1;
	}
	.dress {
		fill: #3f7a5a;
		stroke: #2a1a10;
		stroke-width: 0.22;
	}
	.collar {
		fill: none;
		stroke: #fff;
		stroke-width: 0.35;
	}
	.arm-girl {
		fill: none;
		stroke: #3f7a5a;
		stroke-width: 1.1;
		stroke-linecap: round;
	}
	.fair {
		fill: #e3b85a;
	}
	.ribbon {
		fill: #c0392b;
	}
	.jumper {
		fill: #c7842e;
		stroke: #2a1a10;
		stroke-width: 0.22;
	}
	.arm-boy {
		fill: none;
		stroke: #c7842e;
		stroke-width: 1.1;
		stroke-linecap: round;
	}
	.finger {
		fill: none;
		stroke: #f3cfa8;
		stroke-width: 0.45;
		stroke-linecap: round;
	}
	.brown {
		fill: #6a4022;
	}
	.oh {
		fill: #5a1e1e;
	}
	.smile {
		fill: #5a1e1e;
		opacity: 0;
	}
	.coat {
		fill: #2c3550;
		stroke: #161b2c;
		stroke-width: 0.22;
	}
	.coat-line {
		fill: none;
		stroke: #161b2c;
		stroke-width: 0.2;
	}
	.coat-sleeve {
		fill: none;
		stroke: #2c3550;
		stroke-width: 1.1;
		stroke-linecap: round;
	}
	.glove {
		fill: #f4f1ea;
		stroke: #2a1a10;
		stroke-width: 0.2;
	}
	.shoe,
	.hat {
		fill: #1d1a1a;
	}
	.bag {
		fill: #8a3b2a;
		stroke: #4a1e14;
		stroke-width: 0.2;
	}
	.bag-band {
		stroke: #e0b13a;
		stroke-width: 0.35;
	}
	.bag-handle {
		fill: none;
		stroke: #4a1e14;
		stroke-width: 0.3;
	}
	.shaft {
		fill: none;
		stroke: #1d1a1a;
		stroke-width: 0.3;
		stroke-linecap: round;
	}
	.canopy {
		fill: #1d1d24;
		stroke: #4a4a58;
		stroke-width: 0.2;
		stroke-linejoin: round;
	}
	.parrot {
		fill: #3a8a4a;
	}
	.beak {
		fill: #f0c23a;
	}
	.hair {
		fill: #3a2418;
	}
	.flower {
		fill: #d23a3a;
	}
	.cheek {
		fill: #e88a8a;
		opacity: 0.7;
	}

	/* hidden until hovered */
	.rise {
		transform: translateY(22px);
	}
	.emerge {
		transform: translateY(22px);
	}
	.out,
	.float {
		opacity: 0;
	}

	/* soot bursts from the chimney */
	.active .soot {
		animation: soot 2s ease-out var(--d) both;
	}
	@keyframes soot {
		0% {
			opacity: 0.95;
			transform: scale(0.4);
		}
		60% {
			opacity: 0.8;
		}
		100% {
			opacity: 0;
			transform: translateY(-38px) scale(3.2);
		}
	}

	/* a sweep climbs out of the chimney, then hops down onto the roof */
	.active .emerge {
		animation:
			up 0.5s ease-out 0.7s both,
			hide 0.01s linear 1.4s forwards;
	}
	.active .out {
		animation: show 0.01s linear 1.4s forwards;
	}
	.active .hopx {
		animation: hopx 0.55s linear 1.4s both;
	}
	@keyframes hopx {
		to {
			transform: translateX(var(--dx));
		}
	}
	.active .hopy {
		animation: hopy 0.55s linear 1.4s both;
	}
	@keyframes hopy {
		0% {
			transform: none;
			animation-timing-function: ease-out;
		}
		40% {
			transform: translateY(-9px);
			animation-timing-function: ease-in;
		}
		100% {
			transform: translateY(var(--dy));
		}
	}

	/* the other two pop up from behind the roof */
	.active .rise {
		animation: up 0.5s cubic-bezier(0.3, 1.4, 0.5, 1) var(--r) both;
	}
	@keyframes up {
		to {
			transform: none;
		}
	}

	/* all three dance in step: a bounce, a kick, the brush swung up and back */
	.active .dance {
		animation: bob 0.3s ease-in-out calc(2.1s + var(--i) * 0.1s) infinite alternate;
	}
	@keyframes bob {
		to {
			transform: translateY(-1.2px);
		}
	}
	.kick {
		transform-origin: 0.8px -3.2px;
	}
	.active .kick {
		animation: kick 0.6s ease-in-out calc(2.1s + var(--i) * 0.1s) infinite;
	}
	@keyframes kick {
		0%,
		30%,
		100% {
			transform: none;
		}
		60% {
			transform: rotate(-60deg);
		}
	}
	.brush {
		transform-origin: 2px -6.8px;
	}
	.active .brush {
		animation: brush 0.6s ease-in-out calc(2.1s + var(--i) * 0.1s) infinite alternate;
	}
	@keyframes brush {
		from {
			transform: rotate(-18deg);
		}
		to {
			transform: rotate(22deg);
		}
	}

	/* she floats down from the sky, swaying gently, and lands */
	.active .float {
		animation: float 2.6s ease-out 2s both;
	}
	@keyframes float {
		0% {
			opacity: 0;
			transform: translateY(-40px);
		}
		12% {
			opacity: 1;
		}
		100% {
			opacity: 1;
			transform: none;
		}
	}
	.drift {
		transform-origin: 2.9px -21px;
	}
	.active .drift {
		animation: drift 0.65s ease-in-out 2s 4 alternate;
	}
	@keyframes drift {
		from {
			transform: rotate(-7deg);
		}
		to {
			transform: rotate(7deg);
		}
	}

	/* the kids pop up as she appears, look up, point; they wave when she lands */
	.kid {
		transform: translateY(16px);
	}
	.active .kid {
		animation: up 0.4s cubic-bezier(0.3, 1.5, 0.5, 1) 1.9s both;
	}
	.active .boy {
		animation-delay: 2.05s;
	}
	.active .eyes {
		animation: look 0.3s ease-out 2.4s forwards;
	}
	@keyframes look {
		to {
			transform: translateY(-0.45px);
		}
	}
	.point {
		transform-origin: 2px -6px;
		transform: rotate(70deg);
	}
	.active .point {
		animation: point 0.35s ease-out 2.7s forwards;
	}
	@keyframes point {
		to {
			transform: none;
		}
	}
	.wave {
		transform-origin: -2px -5.8px;
		transform: rotate(-70deg);
	}
	.active .wave {
		animation:
			point 0.3s ease-out 4.6s forwards,
			waving 0.3s ease-in-out 4.9s 6 alternate;
	}
	@keyframes waving {
		from {
			transform: none;
		}
		to {
			transform: rotate(-25deg);
		}
	}
	.active .oh {
		animation: hide 0.01s linear 4.6s forwards;
	}
	.active .smile {
		animation: show 0.01s linear 4.6s forwards;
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
		.active .rise,
		.active .float {
			animation: show 0.01s linear both;
			transform: none;
		}
		.active .soot,
		.active .kid,
		.active .eyes,
		.active .point,
		.active .wave,
		.active .emerge,
		.active .hopx,
		.active .hopy,
		.active .dance,
		.active .kick,
		.active .brush,
		.active .drift {
			animation: none;
		}
		.active .out {
			animation: show 0.01s linear both;
		}
		.active .hopx {
			transform: translateX(var(--dx));
		}
		.active .hopy {
			transform: translateY(var(--dy));
		}
	}
</style>
