<svelte:options namespace="svg" />

<script>
	// More Love Actually, at the top-floor windows: when `active` a big Billy
	// Mack "Christmas Is All Around" banner unrolls down the wall from one window,
	// and a little kid in a lobster costume (the nativity play's "first lobster")
	// pops up in another, one huge claw held up, the small one waving.
	// lobster / poster = { cx, cy, wh } windows (house coordinates); glass = a
	// window's outline drawn around (0, 0).
	let { lobster, poster, glass, active = false } = $props();
	const uid = $props.id();
	const K = 1.85; // characters are drawn bigger than life, at the same scale on every house
	const BANNER = 38; // banner length, from the top-floor sill down past the floor below
</script>

<g aria-hidden="true" class:active>
	<!-- the banner, hung under the window sill: it unrolls down the wall -->
	<g transform={`translate(${poster.cx},${poster.cy + poster.wh / 2 + 0.6})`}>
		<clipPath id={`lw-${uid}-banner`}
			><rect x="-13" y="-1" width="26" height={BANNER + 2} class="reveal" /></clipPath
		>
		<g clip-path={`url(#lw-${uid}-banner)`}>
			<rect x="-12" y="0" width="24" height={BANNER} class="cloth" />
			<rect x="-11" y="1" width="22" height={BANNER - 2} class="trim" />
			<text x="0" y="6.6" text-anchor="middle" class="name">BILLY MACK</text>
			<!-- Billy: bleached spiky hair, shades, black leather jacket -->
			<g transform="translate(0,16.4) scale(2.1)">
				<path d="M-3.2,3.4Q-3.2,0.6 0,0.4Q3.2,0.6 3.2,3.4Z" class="leather" />
				<circle cx="0" cy="-1.6" r="1.8" class="skin" />
				<path
					d="M-1.9,-1.9Q-2.5,-2.6 -2,-3.3Q-1.6,-3.1 -1.4,-3.9Q-0.9,-3.5 -0.3,-4.2Q0.1,-3.6 0.8,-4Q0.9,-3.4 1.7,-3.5Q1.6,-2.9 2.3,-2.6Q2.2,-2.1 1.9,-1.9Q0,-2.8 -1.9,-1.9Z"
					class="bleach"
				/>
				<rect x="-1.5" y="-2" width="3" height="0.9" rx="0.3" class="shades" />
			</g>
			<rect x="-12" y="23.6" width="24" height="0.5" class="gold" />
			<text x="0" y="28.4" text-anchor="middle" class="song">Christmas Is</text>
			<text x="0" y="31.6" text-anchor="middle" class="song">All Around</text>
			<text x="0" y="35.4" text-anchor="middle" class="out">OUT NOW</text>
		</g>
		<!-- the roll, travelling down as the banner opens, then the weighted bottom edge -->
		<g class="roll" style:--len={`${BANNER}px`}>
			<rect x="-13" y="-1.3" width="26" height="2.6" rx="1.3" class="rod" />
		</g>
		<!-- the hooks it hangs from -->
		<rect x="-11.4" y="-0.9" width="1.4" height="1.6" rx="0.3" class="hook" />
		<rect x="10" y="-0.9" width="1.4" height="1.6" rx="0.3" class="hook" />
	</g>

	<!-- the first lobster, leaning out, so only cut off at the sill -->
	<g transform={`translate(${lobster.cx},${lobster.cy})`}>
		<clipPath id={`lw-${uid}-lobster`}
			><rect x="-30" y="-60" width="60" height={60 + lobster.wh / 2} /></clipPath
		>
		<path d={glass} class="room" />
		<g clip-path={`url(#lw-${uid}-lobster)`}>
			<g transform={`translate(0,${lobster.wh / 2}) scale(${K})`}>
				<g class="pop">
					<!-- feelers and eye stalks -->
					<path d="M-1,-12.4Q-2.6,-16.6 -5.4,-16M1,-12.4Q2.6,-16.6 5.4,-16" class="feeler" />
					<circle cx="-1.3" cy="-13.2" r="0.8" class="shell" />
					<circle cx="1.3" cy="-13.2" r="0.8" class="shell" />
					<circle cx="-1.3" cy="-13.3" r="0.3" class="eye" />
					<circle cx="1.3" cy="-13.3" r="0.3" class="eye" />
					<!-- costume body with its tail segments -->
					<path d="M-4.2,0V-3.8Q-4.2,-6.4 0,-6.4Q4.2,-6.4 4.2,-3.8V0Z" class="shell" />
					<path d="M-4,-1.6Q0,-0.6 4,-1.6M-4.1,-3.8Q0,-2.8 4.1,-3.8" class="segment" />
					<!-- hood, the kid's face poking out -->
					<circle cx="0" cy="-9.8" r="3.2" class="shell" />
					<circle cx="0" cy="-9.4" r="2" class="skin" />
					<circle cx="-0.7" cy="-9.7" r="0.28" class="eye" />
					<circle cx="0.7" cy="-9.7" r="0.28" class="eye" />
					<path d="M-0.8,-8.6Q0,-7.9 0.8,-8.6" class="smile" />
					<!-- one huge crusher claw held up, the small one waving -->
					<path d="M-3.6,-5L-6,-8.4" class="arm big" />
					<g transform="translate(-6.6,-10.4) rotate(-14)">
						<ellipse cx="0" cy="0" rx="2.4" ry="3" class="shell" />
						<g class="snap">
							<ellipse
								cx="-1.1"
								cy="-4.6"
								rx="1.3"
								ry="3"
								transform="rotate(-14 -1.1 -4.6)"
								class="shell"
							/>
						</g>
						<ellipse
							cx="1.2"
							cy="-4"
							rx="0.9"
							ry="2.4"
							transform="rotate(16 1.2 -4)"
							class="shell"
						/>
						<circle cx="-0.8" cy="0.4" r="0.3" class="bump" />
						<circle cx="0.7" cy="-0.6" r="0.3" class="bump" />
						<circle cx="0" cy="1.4" r="0.3" class="bump" />
					</g>
					<g class="wave">
						<path d="M3.6,-5L5.6,-8" class="arm" />
						<g transform="translate(5.7,-8.8)">
							<ellipse
								cx="-0.45"
								cy="-0.6"
								rx="0.55"
								ry="1.2"
								class="shell"
								transform="rotate(-18 -0.45 -0.6)"
							/>
							<ellipse
								cx="0.45"
								cy="-0.6"
								rx="0.55"
								ry="1.2"
								class="shell"
								transform="rotate(18 0.45 -0.6)"
							/>
						</g>
					</g>
				</g>
			</g>
		</g>
	</g>
</g>

<style>
	/* Timeline: the banner unrolls down the wall from 0.8s to 1.9s; the lobster
	   pops up at 2.6s, waves, and snaps its big claw; both stay while hovered. */
	.room {
		fill: #6b5a48;
		opacity: 0;
	}
	/* the room goes dark just before the kid pops up */
	.active .room {
		animation: room-on 0.2s ease 2.4s both;
	}
	@keyframes room-on {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}
	.skin {
		fill: #e8b98f;
	}
	.eye {
		fill: #2a2a30;
	}
	.smile {
		fill: none;
		stroke: #7a3a2a;
		stroke-width: 0.35;
		stroke-linecap: round;
	}
	.shell {
		fill: #d8432f;
		stroke: #a92e1f;
		stroke-width: 0.3;
	}
	.segment,
	.feeler {
		fill: none;
		stroke: #a92e1f;
		stroke-width: 0.45;
		stroke-linecap: round;
	}
	.arm {
		stroke: #d8432f;
		stroke-width: 1.4;
		stroke-linecap: round;
	}
	.bump {
		fill: #a92e1f;
	}
	.arm.big {
		stroke-width: 1.8;
	}
	.cloth {
		fill: #1f2b4d;
	}
	.trim {
		fill: none;
		stroke: #ffd166;
		stroke-width: 0.4;
	}
	.gold {
		fill: #ffd166;
	}
	.leather {
		fill: #141418;
	}
	.bleach {
		fill: #efe0a8;
	}
	.shades {
		fill: #141418;
	}
	.name {
		font-family: var(--font-secondary);
		font-size: 3.3px;
		font-weight: 700;
		fill: #fffbf3;
	}
	.song {
		font-family: var(--font-secondary);
		font-size: 2.6px;
		font-weight: 700;
		fill: #ffd166;
	}
	.out {
		font-family: var(--font-secondary);
		font-size: 2px;
		font-weight: 700;
		letter-spacing: 0.3px;
		fill: #f87575;
	}
	.rod {
		fill: #d9cfb8;
		stroke: #8a7f68;
		stroke-width: 0.3;
	}
	.hook {
		fill: #3a3530;
	}

	/* the banner unrolls: the cloth is revealed from the top as the roll drops */
	.reveal {
		transform-box: fill-box;
		transform-origin: 50% 0%;
		transform: scaleY(0);
	}
	.roll {
		opacity: 0;
	}
	.active .reveal {
		animation: reveal 1.1s cubic-bezier(0.4, 0, 0.3, 1) 0.8s forwards;
	}
	.active .roll {
		animation: roll 1.1s cubic-bezier(0.4, 0, 0.3, 1) 0.8s forwards;
	}
	@keyframes reveal {
		to {
			transform: scaleY(1);
		}
	}
	@keyframes roll {
		0% {
			opacity: 1;
			transform: translateY(0);
		}
		100% {
			opacity: 1;
			transform: translateY(var(--len));
		}
	}
	/* the big claw snaps open and shut now and then */
	.snap {
		transform-box: fill-box;
		transform-origin: 50% 100%;
	}
	.active .snap {
		animation: snap 1.6s ease-in-out 3.2s infinite;
	}
	@keyframes snap {
		0%,
		60%,
		100% {
			transform: rotate(0);
		}
		70%,
		85% {
			transform: rotate(-22deg);
		}
	}
	.pop {
		transform: translateY(24px);
	}
	.active .pop {
		animation: pop 0.4s cubic-bezier(0.3, 1.4, 0.6, 1) 2.6s forwards;
	}
	@keyframes pop {
		to {
			transform: translateY(0);
		}
	}
	.wave {
		transform-box: fill-box;
		transform-origin: 0% 100%;
	}
	.active .wave {
		animation: wave 0.35s ease-in-out 3s infinite alternate;
	}
	@keyframes wave {
		from {
			transform: rotate(-12deg);
		}
		to {
			transform: rotate(22deg);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		/* no movement: the poster up and the lobster at the window */
		.active .reveal,
		.active .roll,
		.active .snap,
		.active .pop,
		.active .wave {
			animation: none;
		}
		.active .reveal,
		.active .pop {
			transform: none;
		}
		.active .room {
			animation: none;
			opacity: 1;
		}
		.active .roll {
			opacity: 1;
			transform: translateY(var(--len));
		}
	}
</style>
