<svelte:options namespace="svg" />

<script>
	// A Garfield Christmas (house 10), kept subtle: hints rather than the cartoon.
	// A fat orange tabby naps on the dome in a Santa hat. On hover he half-opens his
	// sleepy eyes, a lasagna appears between his paws and is gone in three bites,
	// his belly swells; then a goofy yellow dog with floppy ears and a lolling
	// tongue pops up at the top-left window with a back scratcher, and the cat melts.
	// garf = { x, y, angle }: his spot on the roof (house coords), facing left.
	// odie = { cx, cy, wh }: the window Odie leans out of.
	// litAt: page-load intro, ms at which the house's lights are all on. Until then
	// he's only a shadow on the roof; then his colours fade in.
	// shadow: true while a neighbour's egg plays (house 11), so he steps back as a shadow.
	let { garf, odie, active = false, litAt = null, shadow = false } = $props();
	// latch it: the intro props clear soon after the house is lit, and the fade
	// must not replay when hovering moves the house to the front of the DOM
	let shadeAt = $state(null);
	let shaded = false;
	$effect(() => {
		if (litAt != null && !shaded) {
			shaded = true;
			shadeAt = litAt;
		}
	});

	const K = 1.85; // characters are drawn bigger than life, at the same scale on every house
	const uid = $props.id();

	// house coords of a point in Garfield's own (unscaled, unrotated) frame
	const at = (px, py) => {
		const a = (garf.angle * Math.PI) / 180;
		return [
			garf.x + K * (px * Math.cos(a) - py * Math.sin(a)),
			garf.y + K * (px * Math.sin(a) + py * Math.cos(a))
		];
	};
	// the back scratcher: from Odie's raised paw to Garfield's back
	const stick = $derived.by(() => {
		const [x0, y0] = [odie.cx + 4.2 * K, odie.cy + odie.wh / 2 - 5.4 * K];
		const [x1, y1] = at(2.4, -7.9);
		const len = Math.hypot(x1 - x0, y1 - y0);
		return {
			x0,
			y0,
			x1,
			y1,
			deg: (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI,
			ux: (x1 - x0) / len,
			uy: (y1 - y0) / len
		};
	});
</script>

<g class="garfield" class:active aria-hidden="true">
	<!-- Odie, leaning out of the window (clipped at the sill) -->
	<g transform={`translate(${odie.cx},${odie.cy})`}>
		<clipPath id={`${uid}-sill`}>
			<rect x="-30" y="-60" width="60" height={60 + odie.wh / 2} />
		</clipPath>
		<g clip-path={`url(#${uid}-sill)`}>
			<g transform={`translate(0,${odie.wh / 2}) scale(${K})`}>
				<g class="pop">
					<!-- chest and long neck, paws on the sill (one raised to hold the scratcher) -->
					<path d="M-3.2,0Q-3,-3 -1.3,-4V-8.6H1.3V-4L1.6,-3.8Q3,-3 3.2,0Z" class="odie" />
					<ellipse cx="-2.4" cy="-0.5" rx="1.4" ry="0.8" class="odie" />
					<path d="M1.6,-3.6L4.2,-5.4" class="odie-arm" />
					<circle cx="4.3" cy="-5.5" r="1" class="odie" />
					<!-- the head faces left, clear of the scratcher in his right paw -->
					<g transform="scale(-1,1)">
						<!-- far ear, behind the head -->
						<path d="M1.2,-12.6Q3,-13.2 3.5,-11.2Q3.3,-10.4 2.6,-10.6Z" class="ear" />
						<ellipse cx="0.3" cy="-10.4" rx="2.9" ry="2.7" class="odie" />
						<!-- mouth open, dark inside, the lower jaw dropped -->
						<path d="M1,-8.6Q3.4,-8.4 5.2,-8.9L4.8,-7.2Q3,-5.4 1.2,-7.4Z" class="mouth" />
						<path d="M1.2,-7.4Q3,-5.4 4.8,-7.2Q4.7,-6 3,-5.6Q1.4,-5.8 1.2,-7.4Z" class="odie" />
						<!-- the tongue, lolling out sideways -->
						<path
							d="M2,-8C3.6,-8.2 5.2,-8.3 6.6,-8.5C8.4,-9.1 10,-7.9 9.6,-6.3C9.2,-4.8 7.2,-4.8 6.6,-6.1C5,-6.5 3.4,-6.8 2,-7Z"
							class="tongue-red"
						/>
						<path d="M2.8,-7.5Q5.6,-7.4 7.6,-7" class="tongue-line" />
						<!-- drool, dripping off the end of his tongue -->
						{#each [0, 1] as n (n)}
							<path
								d="M8,-4.9q-0.55,0.9 0,1.2q0.55,-0.3 0,-1.2Z"
								class="drool"
								style:--d={`${n * 0.7}s`}
							/>
						{/each}
						<!-- upper snout and nose -->
						<path
							d="M0.6,-8.6Q0.6,-10.8 3,-10.8Q5.8,-10.8 5.9,-9.3Q5.8,-8.4 5.2,-8.6Q3,-8.2 0.6,-8.6Z"
							class="odie"
						/>
						<ellipse cx="5.4" cy="-9.9" rx="0.8" ry="0.62" class="ink" />
						<!-- small happy eyes -->
						<circle cx="-0.3" cy="-11.4" r="0.45" class="ink" />
						<circle cx="1.6" cy="-11.6" r="0.45" class="ink" />
						<circle cx="-0.15" cy="-11.55" r="0.14" class="white" />
						<circle cx="1.75" cy="-11.75" r="0.14" class="white" />
						<!-- near ear: long, brown, floppy -->
						<path
							d="M-1.6,-12.6Q-3.8,-12.4 -3.9,-9.6Q-3.8,-7.6 -2.8,-7.9Q-2.2,-8.6 -2.3,-10.2Q-2.1,-11.6 -0.8,-12.4Z"
							class="ear"
						/>
					</g>
				</g>
			</g>
		</g>
	</g>

	<!-- Garfield on the dome -->
	<g transform={`translate(${garf.x},${garf.y}) rotate(${garf.angle}) scale(${K})`}>
		<g>
			<g class="bliss" id={`${uid}-cat`}>
				<!-- striped tail, curled up behind -->
				<path d="M6.8,-1.8C9,-2.6 9,-6.6 7.2,-7.6" class="tail-edge" />
				<path d="M6.8,-1.8C9,-2.6 9,-6.6 7.2,-7.6" class="tail" />
				<path d="M8,-2.8l1,-0.2M8.5,-4.6l1,0.1M8,-6.6l0.8,0.5" class="stripe" />
				<g class="belly">
					<ellipse cx="1.8" cy="-4" rx="5.6" ry="4" class="fur" />
					<path
						d="M0.2,-7.9l0.5,1.6M2.4,-8l0.4,1.6M4.6,-7.4l0.2,1.5M6.7,-5.6l-1.2,0.3"
						class="stripe"
					/>
				</g>
				<ellipse cx="-3.6" cy="-0.7" rx="1.7" ry="0.75" class="fur" />
				<g class="head">
					<ellipse cx="-4.2" cy="-7" rx="4" ry="3.3" class="fur" />
					<path d="M-8,-7.2l0.9,0.2M-8.1,-6.3l0.9,0M-0.5,-7.3l-0.9,0.2" class="stripe" />
					<!-- sleepy cat eyes, under heavy lids -->
					<clipPath id={`${uid}-eyes`}>
						<ellipse cx="-5.6" cy="-7.6" rx="0.95" ry="0.75" />
						<ellipse cx="-2.8" cy="-7.6" rx="0.95" ry="0.75" />
					</clipPath>
					<ellipse cx="-5.6" cy="-7.6" rx="0.95" ry="0.75" class="iris" />
					<ellipse cx="-2.8" cy="-7.6" rx="0.95" ry="0.75" class="iris" />
					<ellipse cx="-5.6" cy="-7.5" rx="0.2" ry="0.6" class="ink" />
					<ellipse cx="-2.8" cy="-7.5" rx="0.2" ry="0.6" class="ink" />
					<g clip-path={`url(#${uid}-eyes)`}>
						<g class="lid">
							<rect x="-6.7" y="-10" width="5" height="3.15" class="lid-fur" />
							<path d="M-6.7,-6.85H-1.7" class="lid-line" />
						</g>
					</g>
					<!-- cream muzzle, small pink nose, white whiskers -->
					<ellipse cx="-4.2" cy="-5.2" rx="1.6" ry="0.95" class="muzzle" />
					<path d="M-4.7,-6.25h1l-0.5,0.6Z" class="nose" />
					<path d="M-4.2,-5.65q-0.4,0.5 -0.9,0.2M-4.2,-5.65q0.4,0.5 0.9,0.2" class="mouth-line" />
					<!-- whisker pads and a full set of whiskers: his "mustache" -->
					{#each [[-5, -5.35], [-4.7, -4.85], [-3.7, -5.35], [-3.4, -4.85]] as [dx, dy], i (i)}
						<circle cx={dx} cy={dy} r="0.13" class="whisker-dot" />
					{/each}
					<path
						d="M-5.3,-5.4Q-6.8,-6 -8.4,-6M-5.4,-5.1Q-7,-5.1 -8.6,-4.8M-5.3,-4.8Q-6.8,-4.3 -8.2,-3.7M-3.1,-5.4Q-1.6,-6 0,-6M-3,-5.1Q-1.4,-5.1 0.2,-4.8M-3.1,-4.8Q-1.6,-4.3 -0.2,-3.7"
						class="whisker"
					/>
					<!-- Santa hat -->
					<path d="M-8,-9.6C-7.2,-13.8 -3,-15 1,-12.9L-1,-9.8Z" class="hat" />
					<path d="M-8.3,-9.3Q-4.6,-10.9 -0.9,-9.6" class="hat-trim" />
					<circle cx="1.2" cy="-12.7" r="1" class="white" />
				</g>
				<ellipse cx="-1.2" cy="-0.6" rx="1.6" ry="0.7" class="fur" />

				<!-- the lasagna, between his paws -->
				<g transform="translate(-4.6,0)">
					<g class="dish">
						<g class="food">
							<rect x="-2.8" y="-3.3" width="5.6" height="1.8" class="pasta" />
							<rect x="-2.8" y="-2.6" width="5.6" height="0.45" class="sauce" />
							<rect x="-2.8" y="-2" width="5.6" height="0.3" class="cheese" />
							<path
								d="M-2.8,-3.3Q-2.1,-3.9 -1.4,-3.3T0,-3.3T1.4,-3.3T2.8,-3.3V-3H-2.8Z"
								class="sauce"
							/>
							<g class="steam">
								{#each [-1.6, 0, 1.6] as sx, i (i)}
									<path d={`M${sx},-4.2q-0.6,-0.8 0,-1.6t0,-1.6`} style:--s={`${i * 0.3}s`} />
								{/each}
							</g>
						</g>
						<path d="M-3.2,-1.6H3.2L2.8,0H-2.8Z" class="pan" />
					</g>
				</g>
			</g>

			<!-- asleep: z z z -->
			<g class="zzz">
				{#each [0, 1, 2] as n (n)}
					<text x="0" y="-14.5" style:--n={`${n * 0.8}s`}>z</text>
				{/each}
			</g>
			<!-- bliss: a little heart -->
			<path
				class="heart"
				d="M-0.6,-16.6c-0.5,-0.7 -1.6,-0.4 -1.4,0.5c0.1,0.5 1.4,1.4 1.4,1.4s1.3,-0.9 1.4,-1.4c0.2,-0.9 -0.9,-1.2 -1.4,-0.5Z"
			/>
		</g>
		<!-- his shadow (an SVG filter + opacity, which iOS Safari supports, unlike CSS
		     brightness()) -->
		<filter id={`${uid}-shadow`} color-interpolation-filters="sRGB">
			<feFlood flood-color="#141b2b" />
			<feComposite in2="SourceAlpha" operator="in" />
		</filter>
		<!-- ...while the house next door plays its egg -->
		<use href={`#${uid}-cat`} filter={`url(#${uid}-shadow)`} class="dusk" class:on={shadow} />
		{#if shadeAt != null}
			<!-- page-load intro: his shadow on the roof until the lights come on, then it fades -->
			<use
				href={`#${uid}-cat`}
				filter={`url(#${uid}-shadow)`}
				class="shade"
				style:--lit={`${shadeAt}ms`}
				onanimationend={(e) => {
					if (e.animationName.endsWith('shade')) shadeAt = null;
				}}
			/>
		{/if}
	</g>

	<!-- the back scratcher Odie made him (drawn last, so it rests on his back) -->
	<g class="stick" style:transform-origin={`${stick.x0}px ${stick.y0}px`}>
		<g class="scratch" style:--sx={`${stick.ux * 1.6}px`} style:--sy={`${stick.uy * 1.6}px`}>
			<path d={`M${stick.x0},${stick.y0}L${stick.x1},${stick.y1}`} class="rod" />
			<g transform={`translate(${stick.x1},${stick.y1}) rotate(${stick.deg})`}>
				<path d="M-1.5,0l4,-2.6M-1.5,0l4.6,0M-1.5,0l4,2.6" class="rod fingers" />
			</g>
		</g>
	</g>
</g>

<style>
	/* a real-ish orange tabby: soft darker-orange outlines, no black ink */
	.fur {
		fill: #e8913a;
		stroke: #a85e1e;
		stroke-width: 0.25;
	}
	.lid-fur {
		fill: #e8913a;
	}
	.tail {
		fill: none;
		stroke: #e8913a;
		stroke-width: 1.3;
		stroke-linecap: round;
	}
	.tail-edge {
		fill: none;
		stroke: #a85e1e;
		stroke-width: 1.75;
		stroke-linecap: round;
	}
	.stripe {
		fill: none;
		stroke: #b2601e;
		stroke-width: 0.5;
		stroke-linecap: round;
	}
	.lid-line,
	.mouth-line {
		fill: none;
		stroke: #6b3a14;
		stroke-width: 0.25;
		stroke-linecap: round;
	}
	.whisker {
		fill: none;
		stroke: #fff6e6;
		stroke-width: 0.26;
		stroke-linecap: round;
	}
	.whisker-dot {
		fill: #a85e1e;
	}
	.iris {
		fill: #c9c24a;
	}
	.white {
		fill: #fff;
	}
	.ink {
		fill: #2a2a30;
	}
	.muzzle {
		fill: #f7dcae;
	}
	.nose {
		fill: #e98a98;
	}
	.hat {
		fill: #c62f2f;
	}
	.hat-trim {
		fill: none;
		stroke: #fff;
		stroke-width: 1.1;
		stroke-linecap: round;
	}
	.pasta {
		fill: #f4c56a;
	}
	.sauce {
		fill: #c0392b;
	}
	.cheese {
		fill: #fff2c4;
	}
	.pan {
		fill: #d9dde3;
		stroke: #8f98a3;
		stroke-width: 0.25;
	}
	.steam path {
		fill: none;
		stroke: #fff;
		stroke-width: 0.35;
		stroke-linecap: round;
		opacity: 0;
	}
	/* a scruffy golden dog: soft outlines */
	.odie {
		fill: #e9c46a;
		stroke: #a7802f;
		stroke-width: 0.25;
	}
	.mouth {
		fill: #5a1e1e;
		stroke: #a7802f;
		stroke-width: 0.25;
	}
	.tongue-red {
		fill: #e0606a;
		stroke: #a83a42;
		stroke-width: 0.2;
	}
	.tongue-line {
		fill: none;
		stroke: #a83a42;
		stroke-width: 0.2;
		stroke-linecap: round;
	}
	.odie-arm {
		stroke: #e9c46a;
		stroke-width: 1.5;
		stroke-linecap: round;
	}
	.ear {
		fill: #8b4a22;
		stroke: #5a3418;
		stroke-width: 0.25;
	}
	.rod {
		fill: none;
		stroke: #8a5a2b;
		stroke-width: 1.3;
		stroke-linecap: round;
	}
	.fingers {
		stroke-width: 1.1;
	}
	.heart {
		fill: #ef5d7a;
		opacity: 0;
	}
	.zzz text {
		font-family: var(--font-secondary);
		font-size: 4.4px;
		font-weight: 700;
		fill: #fff;
		opacity: 0;
		animation: zzz 2.4s ease-out var(--n) infinite;
	}
	@keyframes zzz {
		0% {
			opacity: 0;
			transform: translate(0, 0) scale(0.6);
		}
		20% {
			opacity: 0.9;
		}
		100% {
			opacity: 0;
			transform: translate(3px, -5px) scale(1.2);
		}
	}
	.active .zzz {
		display: none;
	}

	.dusk {
		pointer-events: none;
		opacity: 0;
		transition: opacity 0.5s ease-in-out;
	}
	.dusk.on {
		opacity: 0.92;
	}

	/* page-load intro: a shadow until the house's lights are on, then his colours fade in */
	.shade {
		pointer-events: none;
		animation: shade 0.9s ease-in-out var(--lit) both;
	}
	@keyframes shade {
		from {
			opacity: 0.92;
		}
		to {
			opacity: 0;
		}
	}

	/* hidden until hovered: Odie below the sill, no lasagna, no scratcher */
	.pop {
		transform: translateY(18px);
	}
	.dish {
		transform-box: fill-box;
		transform-origin: 50% 100%;
		transform: scale(0);
	}
	.stick {
		transform: scale(0);
	}
	.head,
	.belly,
	.bliss {
		transform-box: fill-box;
	}
	.head {
		transform-origin: 70% 100%;
	}
	.belly,
	.bliss {
		transform-origin: 50% 100%;
	}

	/* he wakes: the lids lift halfway (that look), and drop again in bliss at the end */
	.active .lid {
		animation: lid 4s linear both;
	}
	@keyframes lid {
		0% {
			transform: none;
		}
		7%,
		84% {
			transform: translateY(-0.6px);
		}
		90%,
		100% {
			transform: translateY(-0.2px);
		}
	}
	/* he lifts his head, then three big bites */
	.active .head {
		animation: head 2.4s ease-in-out both;
	}
	@keyframes head {
		0%,
		100% {
			transform: none;
		}
		8%,
		45% {
			transform: translateY(-0.5px);
		}
		52%,
		68%,
		84% {
			transform: translate(-0.3px, 0.7px) rotate(-12deg);
		}
		60%,
		76%,
		92% {
			transform: translateY(-0.3px);
		}
	}
	/* the lasagna appears, steams, and goes in three bites */
	.active .dish {
		animation: dish 0.5s cubic-bezier(0.3, 1.6, 0.5, 1) 0.5s both;
	}
	@keyframes dish {
		from {
			transform: scale(0);
		}
		to {
			transform: none;
		}
	}
	.food {
		transform-box: fill-box;
		transform-origin: 100% 100%;
	}
	.active .food {
		animation: bites 1.15s steps(3, end) 1.25s both;
	}
	@keyframes bites {
		from {
			transform: none;
		}
		to {
			transform: scaleX(0);
		}
	}
	.active .steam path {
		animation: steam 1s ease-out calc(0.8s + var(--s)) infinite;
	}
	@keyframes steam {
		0% {
			opacity: 0;
			transform: none;
		}
		40% {
			opacity: 0.8;
		}
		100% {
			opacity: 0;
			transform: translateY(-1.5px);
		}
	}
	/* full */
	.active .belly {
		animation: belly 0.4s ease-out 2.4s both;
	}
	@keyframes belly {
		to {
			transform: scale(1.1, 1.08);
		}
	}
	/* Odie pops up, drooling, and holds up his present */
	.active .pop {
		animation: pop 0.45s cubic-bezier(0.3, 1.5, 0.5, 1) 2.5s both;
	}
	@keyframes pop {
		from {
			transform: translateY(18px);
		}
		to {
			transform: none;
		}
	}
	.drool {
		fill: #bfe3f5;
		transform-box: fill-box;
		transform-origin: 50% 0%;
		stroke: #6aa8c8;
		stroke-width: 0.15;
		opacity: 0;
	}
	.active .drool {
		animation: drool 1.4s ease-in calc(2.9s + var(--d)) infinite;
	}
	@keyframes drool {
		0% {
			opacity: 0;
			transform: translateY(-0.4px) scaleY(0.4);
		}
		15% {
			opacity: 1;
			transform: none;
		}
		35% {
			opacity: 1;
			transform: translateY(0.4px) scaleY(1.3);
		}
		100% {
			opacity: 0;
			transform: translateY(5px);
		}
	}
	.active .stick {
		animation: stick 0.4s ease-out 3s both;
	}
	@keyframes stick {
		from {
			transform: scale(0);
		}
		to {
			transform: none;
		}
	}
	.active .scratch {
		animation: scratch 0.22s ease-in-out 3.4s infinite alternate;
	}
	@keyframes scratch {
		from {
			transform: translate(calc(-1 * var(--sx)), calc(-1 * var(--sy)));
		}
		to {
			transform: none;
		}
	}
	/* Garfield melts */
	.active .bliss {
		animation: melt 0.9s ease-in-out 3.6s infinite alternate;
	}
	@keyframes melt {
		from {
			transform: none;
		}
		to {
			transform: rotate(-4deg) scaleY(0.94);
		}
	}
	.active .heart {
		animation: heart 1.6s ease-out 3.7s infinite;
	}
	@keyframes heart {
		0% {
			opacity: 0;
			transform: none;
		}
		25% {
			opacity: 1;
		}
		100% {
			opacity: 0;
			transform: translate(1px, -4px);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.zzz text,
		.active .lid,
		.active .head,
		.active .dish,
		.active .food,
		.active .steam path,
		.active .belly,
		.active .pop,
		.active .drool,
		.active .stick,
		.active .scratch,
		.active .bliss,
		.active .heart {
			animation: none;
		}
		.zzz text {
			opacity: 0.8;
		}
		/* hovered: the end of the story, Odie scratching a lidded, happy Garfield */
		.active .lid {
			transform: translateY(-0.6px);
		}
		.active .pop,
		.active .stick {
			transform: none;
		}
		.active .heart {
			opacity: 1;
		}
	}
</style>
