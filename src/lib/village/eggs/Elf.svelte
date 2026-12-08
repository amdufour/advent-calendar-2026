<svelte:options namespace="svg" />

<script>
	// A nod to Elf: the house has a glass revolving door (origin: bottom centre
	// of the door, same size as the regular door). When `active` someone in a
	// green elf suit runs in from the left, gets carried round and round by the
	// spinning door, then stumbles out dizzy on the right and runs off.
	let { active = false } = $props();
	const DOOR = 'M-9,0V-21a9,9 0 0,1 18,0V0Z';
	const uid = $props.id();
</script>

{#snippet elf()}
	<g class="run">
		<g class="spin">
			<g class="legs">
				<path d="M-1,-6L-1.6,-0.6" class="tights" />
				<path d="M1,-6L1.6,-0.6" class="tights b" />
			</g>
			<path d="M-2.8,-0.6h2.2v0.8h-2.6ZM0.6,-0.6h2.6l0.4,0.8h-3Z" class="shoe" />
			<path d="M-3,-5.6L-2.4,-12Q0,-13 2.4,-12L3,-5.6Z" class="suit" />
			<rect x="-2.8" y="-8.4" width="5.6" height="1.1" class="belt" />
			<path d="M-1.9,-12.1L0,-10.7L1.9,-12.1" class="collar" />
			<path d="M1.6,-11L4,-8.4" class="arm" />
			<!-- same face and hat as the elf up at the window (ElfBuddy) -->
			<circle cx="0" cy="-14.6" r="2.4" class="skin" />
			<path d="M-2.2,-15Q-2.3,-16.7 -0.9,-16.9M2.2,-15Q2.3,-16.7 0.9,-16.9" class="hair" />
			<circle cx="-0.85" cy="-15.1" r="0.27" class="ink" />
			<circle cx="0.85" cy="-15.1" r="0.27" class="ink" />
			<path d="M-1.2,-13.9Q0,-12.4 1.2,-13.9Z" class="grin" />
			<path d="M-2.5,-16.1Q-1.3,-20.1 1.5,-21.6Q1,-18.9 2.5,-16.1Z" class="suit" />
			<path d="M-2.6,-16.1Q0,-16.9 2.6,-16.1" class="band" />
		</g>
	</g>
{/snippet}

<g class:active aria-hidden="true">
	<clipPath id={`in-${uid}`}><path d={DOOR} /></clipPath>
	<clipPath id={`out-${uid}`}>
		<rect x="-120" y="-60" width="111" height="70" />
		<rect x="9" y="-60" width="111" height="70" />
	</clipPath>
	<!-- lobby behind the glass, the elf inside, the spinning glass wings -->
	<path d={DOOR} class="lobby" />
	<g clip-path={`url(#in-${uid})`}>
		{@render elf()}
		<rect x="-8.6" y="-30" width="17.2" height="30" class="wing" />
		<rect x="-8.6" y="-30" width="17.2" height="30" class="wing w2" />
		<rect x="-0.4" y="-30" width="0.8" height="30" class="post" />
	</g>
	<path d={DOOR} class="frame" />
	<!-- the elf again, outside the door, running in front of the wall -->
	<g clip-path={`url(#out-${uid})`}>{@render elf()}</g>
</g>

<style>
	/* Timeline (3s): runs in (0–0.8s), spun round in the door (0.8–2.2s),
	   stumbles out dizzy and runs off to the right (2.2–3s). */
	.lobby {
		fill: #ffd98a;
	}
	.frame {
		fill: none;
		stroke: #3d4250;
		stroke-width: 1.4;
	}
	.wing {
		fill: #cfe9ef;
		fill-opacity: 0.3;
		stroke: #3d4250;
		stroke-width: 0.7;
		transform-box: fill-box;
		transform-origin: 50% 50%;
	}
	.wing.w2 {
		transform: scaleX(0.3);
	}
	.post {
		fill: #3d4250;
	}
	.active .wing {
		animation: turn 0.3s linear 0.75s 5 alternate;
	}
	.active .wing.w2 {
		animation-delay: 0.6s;
	}
	@keyframes turn {
		from {
			transform: scaleX(1);
		}
		to {
			transform: scaleX(0.05);
		}
	}

	/* same colours as the elf up at the window (ElfBuddy) */
	.suit {
		fill: #3f9a4a;
		stroke: #2a1a10;
		stroke-width: 0.25;
	}
	.belt {
		fill: #2a1a10;
	}
	.collar,
	.band {
		fill: none;
		stroke: #f2c230;
		stroke-width: 0.75;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.skin {
		fill: #f3cfa8;
		stroke: #2a1a10;
		stroke-width: 0.25;
	}
	.hair {
		fill: none;
		stroke: #6b4226;
		stroke-width: 0.75;
		stroke-linecap: round;
	}
	.ink {
		fill: #2a1a10;
	}
	.grin {
		fill: #5a1e1e;
	}
	.arm {
		stroke: #3f9a4a;
		stroke-width: 1.4;
		stroke-linecap: round;
	}
	.tights {
		stroke: #f2c230;
		stroke-width: 1.3;
		stroke-linecap: round;
	}
	.shoe {
		fill: #2a2a30;
	}
	.run {
		opacity: 0;
	}
	.active .run {
		animation: run 3s linear forwards;
	}
	@keyframes run {
		0% {
			transform: translateX(-55px);
			opacity: 0;
		}
		6% {
			opacity: 1;
		}
		27% {
			transform: translateX(0);
		}
		33% {
			transform: translateX(-3px);
		}
		40% {
			transform: translateX(3px);
		}
		47% {
			transform: translateX(-3px);
		}
		54% {
			transform: translateX(3px);
		}
		61% {
			transform: translateX(-3px);
		}
		68% {
			transform: translateX(2px);
		}
		73% {
			transform: translateX(0);
			opacity: 1;
		}
		92% {
			opacity: 1;
		}
		100% {
			transform: translateX(60px);
			opacity: 0;
		}
	}
	.spin {
		transform-box: fill-box;
		transform-origin: 50% 100%;
	}
	.active .spin {
		animation: spin 3s linear forwards;
	}
	@keyframes spin {
		0%,
		27% {
			transform: scaleX(1);
		}
		30% {
			transform: scaleX(-1);
		}
		33% {
			transform: scaleX(1);
		}
		36% {
			transform: scaleX(-1);
		}
		39% {
			transform: scaleX(1);
		}
		42% {
			transform: scaleX(-1);
		}
		45% {
			transform: scaleX(1);
		}
		48% {
			transform: scaleX(-1);
		}
		51% {
			transform: scaleX(1);
		}
		54% {
			transform: scaleX(-1);
		}
		57% {
			transform: scaleX(1);
		}
		60% {
			transform: scaleX(-1);
		}
		63% {
			transform: scaleX(1);
		}
		66% {
			transform: scaleX(-1);
		}
		69%,
		73% {
			transform: scaleX(1);
		}
		/* dizzy */
		78% {
			transform: rotate(-12deg);
		}
		84% {
			transform: rotate(9deg);
		}
		90% {
			transform: rotate(-5deg);
		}
		100% {
			transform: rotate(0);
		}
	}
	.legs .tights {
		transform-box: fill-box;
		transform-origin: 50% 0%;
	}
	.active .legs .tights {
		animation: stride 0.16s ease-in-out infinite alternate;
	}
	.active .legs .tights.b {
		animation-direction: alternate-reverse;
	}
	@keyframes stride {
		from {
			transform: rotate(-28deg);
		}
		to {
			transform: rotate(28deg);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.active .run,
		.active .spin,
		.active .wing,
		.active .legs .tights {
			animation: none;
		}
	}
</style>
