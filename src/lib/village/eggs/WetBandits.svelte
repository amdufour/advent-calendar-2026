<svelte:options namespace="svg" />

<script>
	// A nod to Home Alone: when `active` the Wet Bandits, Harry (short, stocky,
	// grey coat, black beanie) and Marv (tall, lanky, brown curls, crowbar raised),
	// tiptoe past the lit windows of a floor, one window after the other.
	// wins = the floor's window centres (x), cy = the floor's window centre (y),
	// ww/wh = window size, glass = the floor's window outlines (house coordinates).
	let { wins, cy, ww, wh, glass, active = false } = $props();
	const uid = $props.id();

	const k = $derived(ww / 12); // figures are drawn for a 12-wide window
	const from = $derived(wins[0] - ww / 2 - 10 * k);
	const to = $derived(wins.at(-1) + ww / 2 + 14 * k);
</script>

<g aria-hidden="true" class:active>
	<clipPath id={`wb-${uid}`}>
		{#each glass as d, i (i)}<path {d} />{/each}
	</clipPath>
	<g clip-path={`url(#wb-${uid})`}>
		<g
			class="walk"
			style:--from={`${from}px`}
			style:--to={`${to}px`}
			style:--still={`${wins[0] + 3 * k}px`}
		>
			<g transform={`translate(0,${cy + 6.5 * k}) scale(${k})`}>
				<!-- Marv, behind: tall and thin, brown jacket, a mop of brown curls -->
				<g transform="translate(-8,0)">
					<g class="tiptoe">
						<!-- his back hand raises a crowbar high behind his head, hooked end up -->
						<path d="M-5.3,-7.6L-4.4,-12.2Q-4.1,-13 -3.2,-12.5" class="bar" />
						<path d="M-1.6,-5.4L-3.8,-7.2L-4.8,-9.4" class="sleeve marv" />
						<circle cx="-4.8" cy="-9.5" r="0.7" class="skin" />
						<path d="M-2.6,2L-2.4,-4.5Q-2,-6.2 0,-6.4Q2,-6.2 2.4,-4.6L2.6,2Z" class="jacket" />
						<path d="M-0.9,-6.3L0,-4.4L0.9,-6.3Z" class="shirt" />
						<rect x="-0.7" y="-7.6" width="1.4" height="1.6" class="skin" />
						<circle cx="0.4" cy="-9" r="1.9" class="skin" />
						<path d="M2.1,-9.6L3.4,-8.6L2.1,-8.1Z" class="skin" />
						<circle cx="1.4" cy="-9.4" r="0.28" class="eye" />
						<g class="curls">
							<circle cx="-1.2" cy="-10.5" r="1.1" />
							<circle cx="0" cy="-11.1" r="1.1" />
							<circle cx="1.3" cy="-10.8" r="0.9" />
							<circle cx="-1.9" cy="-9.3" r="0.9" />
							<circle cx="-1.6" cy="-8" r="0.7" />
						</g>
						<path d="M1.4,-5L4,-6.6L4.6,-9" class="sleeve marv" />
						<circle cx="4.7" cy="-9.3" r="0.7" class="skin" />
					</g>
				</g>
				<!-- Harry, leading: shorter and stockier, grey tweed coat, black beanie -->
				<g transform="translate(0,1.4)">
					<g class="tiptoe late">
						<path d="M-3,2L-3,-2.6Q-2.6,-4.4 0,-4.6Q2.6,-4.4 3,-2.6L3,2Z" class="coat" />
						<path d="M-1.6,-4.4Q0,-3.4 1.6,-4.4L1.2,-3.4Q0,-2.8 -1.2,-3.4Z" class="collar" />
						<circle cx="0.3" cy="-6.4" r="2" class="skin" />
						<path d="M2.1,-6.8L3,-6.1L2.1,-5.6Z" class="skin" />
						<circle cx="1.3" cy="-6.6" r="0.28" class="eye" />
						<path d="M-1.8,-7.4Q-1.6,-9.9 0.4,-9.9Q2.4,-9.7 2.4,-7.6Z" class="beanie" />
						<rect x="-2.1" y="-8" width="4.8" height="1.1" rx="0.4" class="beanie" />
						<path d="M1.8,-3L3.8,-3.8L4.3,-5.6" class="sleeve harry" />
						<circle cx="4.4" cy="-5.8" r="0.65" class="skin" />
					</g>
				</g>
			</g>
		</g>
	</g>
</g>

<style>
	/* Timeline: from 1.3s they creep across the floor, left to right, in 4.5s;
	   then again every 6s while the house is hovered. */
	.skin {
		fill: #e8b98f;
	}
	.eye {
		fill: #2a2a30;
	}
	.jacket {
		fill: #6b4a30;
	}
	.shirt {
		fill: #cfc6b4;
	}
	.curls {
		fill: #7a4a26;
	}
	.coat {
		fill: #7c776d;
	}
	.collar {
		fill: #4f4a43;
	}
	.beanie {
		fill: #1d1d22;
	}
	.sleeve {
		fill: none;
		stroke-width: 1.1;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.sleeve.marv {
		stroke: #6b4a30;
	}
	.sleeve.harry {
		stroke: #7c776d;
	}
	.bar {
		fill: none;
		stroke: #4a4d55;
		stroke-width: 0.75;
		stroke-linecap: round;
	}
	.walk {
		opacity: 0;
		transform: translateX(var(--from));
	}
	.active .walk {
		opacity: 1;
		animation: creep 6s linear 1.3s infinite;
	}
	@keyframes creep {
		0% {
			transform: translateX(var(--from));
		}
		75%,
		100% {
			transform: translateX(var(--to));
		}
	}
	/* exaggerated tiptoeing: up on each step, leaning in */
	.active .tiptoe {
		animation: tiptoe 0.5s ease-in-out infinite alternate;
	}
	.active .tiptoe.late {
		animation-delay: 0.25s;
	}
	@keyframes tiptoe {
		from {
			transform: translateY(0) rotate(0);
		}
		to {
			transform: translateY(-0.9px) rotate(4deg);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		/* no movement: the two of them in the first window */
		.active .walk,
		.active .tiptoe {
			animation: none;
		}
		.active .walk {
			transform: translateX(var(--still));
		}
	}
</style>
