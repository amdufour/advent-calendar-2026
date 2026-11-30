<svelte:options namespace="svg" />

<script>
	// A nod to Friends, "The One with the Holiday Armadillo": when `active` Ross
	// leans out of the middle top window in his armadillo costume ("Hi, I'm the
	// Holiday Armadillo!"), then Chandler as Santa and Joey as Superman pop up
	// at the windows either side.
	// wins = the three top-floor windows, left to right, { cx, cy, wh } (house
	// coordinates); glass = a window's outline drawn around (0, 0).
	import Speech from './Speech.svelte';

	let { wins, glass, active = false } = $props();
	const uid = $props.id();
	const K = 1.5; // they're drawn a bit bigger than life, so they read

	// who's at which window, and when they pop up (s)
	const cast = $derived([
		{ who: 'santa', win: wins[0], at: 1.4 },
		{ who: 'ross', win: wins[1], at: 0.2 },
		{ who: 'joey', win: wins[2], at: 2.3 }
	]);
	const ross = $derived(wins[1]);
</script>

<g aria-hidden="true" class:active>
	{#each cast as c (c.who)}
		<g transform={`translate(${c.win.cx},${c.win.cy})`}>
			<!-- they lean out, so they're only cut off at the sill -->
			<clipPath id={`fr-${uid}-${c.who}`}
				><rect x="-30" y="-60" width="60" height={60 + c.win.wh / 2} /></clipPath
			>
			<path d={glass} class="room" />
			<g clip-path={`url(#fr-${uid}-${c.who})`}>
				<g transform={`translate(0,${c.win.wh / 2}) scale(${K})`}>
					<g class="pop" style:--at={`${c.at}s`}>
						{#if c.who === 'ross'}
							<!-- Ross, the Holiday Armadillo: grey banded costume, hood with a long snout -->
							<g class="wobble">
								<path d="M-5.2,0V-4Q-5.2,-7 0,-7Q5.2,-7 5.2,-4V0Z" class="dillo" />
								<path d="M-5,-2Q0,-3.4 5,-2M-5.1,-4.4Q0,-6 5.1,-4.4" class="band" />
								<path d="M-3,-14.6Q-3.4,-16.4 -2,-16.2Z" class="dillo" />
								<path d="M3,-14.6Q3.4,-16.4 2,-16.2Z" class="dillo" />
								<circle cx="0" cy="-11" r="3.8" class="dillo" />
								<path d="M-3.4,-12.6Q0,-14.2 3.4,-12.6" class="band" />
								<path d="M-1.6,-14.4Q2,-17.6 6.6,-17.2Q4,-15.6 1.6,-13.8Z" class="dillo" />
								<circle cx="6.4" cy="-17.2" r="0.6" class="nose" />
								<ellipse cx="0" cy="-10.2" rx="2.2" ry="2.4" class="skin" />
								<path
									d="M-2.2,-11.2Q0,-12.8 2.2,-11.2Q1.2,-12 0,-11.8Q-1.2,-12 -2.2,-11.2Z"
									class="ross-hair"
								/>
								<circle cx="-0.8" cy="-10.4" r="0.3" class="eye" />
								<circle cx="0.8" cy="-10.4" r="0.3" class="eye" />
								<path d="M-0.8,-9Q0,-8.4 0.8,-9" class="smile" />
							</g>
						{:else if c.who === 'santa'}
							<!-- Chandler as Santa: red suit, white beard, hat with a bobble -->
							<path d="M-5.2,0V-4Q-5.2,-7 0,-7Q5.2,-7 5.2,-4V0Z" class="red" />
							<path d="M-0.6,-7H0.6V0H-0.6Z" class="fur" />
							<circle cx="0" cy="-10.6" r="2.7" class="skin" />
							<path
								d="M-2.8,-10.4Q-3,-6.4 0,-6Q3,-6.4 2.8,-10.4Q1.6,-9 0,-9.2Q-1.6,-9 -2.8,-10.4Z"
								class="fur"
							/>
							<circle cx="-0.9" cy="-11" r="0.3" class="eye" />
							<circle cx="0.9" cy="-11" r="0.3" class="eye" />
							<path d="M-3,-12.6Q-0.6,-17.6 3.6,-16.2Q2,-14.6 3,-12.6Z" class="red" />
							<rect x="-3.2" y="-13.4" width="6.4" height="1.4" rx="0.7" class="fur" />
							<circle cx="3.8" cy="-16" r="0.9" class="fur" />
						{:else}
							<!-- Joey as Superman: red cape, blue suit, the S, a big grin -->
							<path d="M-5.8,0L-5,-6.4Q0,-7.8 5,-6.4L5.8,0Z" class="cape" />
							<path d="M-4.6,0V-4Q-4.6,-7 0,-7Q4.6,-7 4.6,-4V0Z" class="blue" />
							<path d="M-1.4,-5.6H1.4L1.8,-4.6L0,-2.6L-1.8,-4.6Z" class="emblem" />
							<path d="M0.8,-5.1H-0.6Q-0.8,-4.6 0,-4.4Q0.8,-4.2 0.2,-3.6" class="s" />
							<circle cx="0" cy="-10.6" r="2.7" class="skin" />
							<path
								d="M-2.8,-10.8Q-3,-13.8 0,-13.8Q3,-13.8 2.8,-10.8Q2,-12.4 0,-12.4Q-2,-12.4 -2.8,-10.8Z"
								class="joey-hair"
							/>
							<path d="M-0.2,-12.4Q-0.8,-11.4 0.2,-11" class="curl" />
							<circle cx="-0.9" cy="-10.8" r="0.3" class="eye" />
							<circle cx="0.9" cy="-10.8" r="0.3" class="eye" />
							<path d="M-1.3,-9.4Q0,-8.2 1.3,-9.4Z" class="grin" />
						{/if}
					</g>
				</g>
			</g>
		</g>
	{/each}

	<g transform={`translate(${ross.cx},${ross.cy - ross.wh / 2 - 9})`}>
		<g class="say"><Speech lines={["Hi, I'm the", 'Holiday Armadillo!']} /></g>
	</g>
</g>

<style>
	/* Timeline: Ross pops up (0.2s) and says hello (0.6s), Santa pops up
	   (1.4s), then Superman (2.3s); all stay while the house is hovered. */
	.room {
		fill: #6b5a48;
		opacity: 0;
	}
	.active .room {
		opacity: 1;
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
	.dillo {
		fill: #9a9184;
		stroke: #6f675b;
		stroke-width: 0.35;
	}
	.band {
		fill: none;
		stroke: #6f675b;
		stroke-width: 0.45;
	}
	.nose {
		fill: #3a3530;
	}
	.ross-hair {
		fill: #3b2a20;
	}
	.red {
		fill: #c62f2f;
	}
	.fur {
		fill: #fbf7ef;
	}
	.cape {
		fill: #c62f2f;
	}
	.blue {
		fill: #2f5fbf;
	}
	.emblem {
		fill: #ffd166;
		stroke: #c62f2f;
		stroke-width: 0.3;
	}
	.s {
		fill: none;
		stroke: #c62f2f;
		stroke-width: 0.35;
	}
	.joey-hair {
		fill: #1d1a18;
	}
	.curl {
		fill: none;
		stroke: #1d1a18;
		stroke-width: 0.4;
		stroke-linecap: round;
	}
	.grin {
		fill: #fffbf3;
		stroke: #7a3a2a;
		stroke-width: 0.25;
	}

	.pop {
		transform: translateY(22px);
	}
	.active .pop {
		animation: pop 0.4s cubic-bezier(0.3, 1.4, 0.6, 1) var(--at) forwards;
	}
	@keyframes pop {
		to {
			transform: translateY(0);
		}
	}
	/* the armadillo rocks about happily */
	.wobble {
		transform-box: fill-box;
		transform-origin: 50% 100%;
	}
	.active .wobble {
		animation: wobble 0.9s ease-in-out 0.6s infinite alternate;
	}
	@keyframes wobble {
		from {
			transform: rotate(-6deg);
		}
		to {
			transform: rotate(6deg);
		}
	}
	.say {
		opacity: 0;
	}
	.active .say {
		animation: say 0.3s ease-out 0.6s forwards;
	}
	@keyframes say {
		to {
			opacity: 1;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		/* no movement: all three at their windows, Ross saying hello */
		.active .pop,
		.active .wobble,
		.active .say {
			animation: none;
		}
		.active .pop {
			transform: none;
		}
		.active .say {
			opacity: 1;
		}
	}
</style>
