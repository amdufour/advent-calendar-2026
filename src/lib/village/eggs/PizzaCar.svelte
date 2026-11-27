<svelte:options namespace="svg" />

<script>
	// A nod to Home Alone: a stone statue stands by the door (origin: foot of the
	// statue). When `active`, a battered red pizza-delivery hatchback cuts across,
	// bumps the statue over and slams on the brakes just past it. Car and fallen
	// statue stay there until the house is no longer hovered.
	let { active = false, snow = 0 } = $props();

	// On release the car stays where it is and fades out while the statue gets
	// back up, instead of everything snapping back at once.
	let leaving = $state(false);
	let was = false;
	let timer;
	$effect(() => {
		if (active) {
			was = true;
			leaving = false;
			clearTimeout(timer);
		} else if (was) {
			was = false;
			leaving = true;
			timer = setTimeout(() => (leaving = false), 700);
		}
		return () => clearTimeout(timer);
	});
	const on = $derived(active || leaving);
</script>

<g aria-hidden="true">
	<!-- the statue: a little stone figure holding up a lantern, on a pedestal -->
	<g class="statue" class:active class:rising={leaving}>
		<rect x="-3.4" y="-5" width="6.8" height="5" rx="0.6" class="stone dark" />
		<rect x="-4" y="-5.8" width="8" height="1.2" rx="0.4" class="stone" />
		<path d="M-2.2,-5.8L-1.6,-12.6Q0,-13.6 1.6,-12.6L2.2,-5.8Z" class="stone" />
		<circle cx="0" cy="-14.6" r="1.9" class="stone" />
		<path d="M1.2,-12.2L3.6,-15.8" class="arm" />
		<rect x="2.8" y="-18.4" width="1.8" height="2.4" rx="0.4" class="stone dark" />
		{#if snow > 0}
			<ellipse cx="0" cy="-16.2" rx={0.8 + snow} ry={0.3 + 0.4 * snow} class="snow" />
			<ellipse cx="0" cy="-5.9" rx={2 + 2 * snow} ry={0.3 + 0.4 * snow} class="snow" />
		{/if}
	</g>

	<!-- the delivery car, facing left (front at x = -13) -->
	<g class="fade" class:leaving>
		<g class="drive" class:active={on}>
			<g class="bump" class:active={on}>
				<path
					d="M-13,-3V-6Q-13,-7.6 -11,-7.9L-6.4,-8.4L-3,-12.6H6.6L11,-8.2Q12.6,-7.8 12.6,-6V-3Z"
					class="body"
				/>
				<path d="M-5.4,-8.5L-2.6,-11.8H1.6V-8.5ZM2.6,-8.5V-11.8H6.2L9,-8.5Z" class="glass" />
				<rect x="-13.4" y="-4" width="26.4" height="1.6" rx="0.6" class="bumper" />
				<rect x="-13" y="-7" width="1.4" height="1.4" rx="0.3" class="light" />
				<!-- the pizza sign on the roof -->
				<rect x="-0.6" y="-17.2" width="7.6" height="4.6" rx="0.4" class="sign" />
				<text x="3.2" y="-14" text-anchor="middle" class="label">PIZZA</text>
				<g transform="translate(-7.4,-2.6)">
					<circle r="2.6" class="tyre" />
					<path d="M-1.6,0H1.6M0,-1.6V1.6" class="hub" class:active />
				</g>
				<g transform="translate(7.4,-2.6)">
					<circle r="2.6" class="tyre" />
					<path d="M-1.6,0H1.6M0,-1.6V1.6" class="hub" class:active={on} />
				</g>
			</g>
		</g>
	</g>
</g>

<style>
	/* Timeline (~1.6s): the car crosses from right to left; its bumper reaches
	   the statue at ~0.85s, the statue topples, the car brakes hard and stops
	   at ~1.3s, nose dipping, then rocks back and stays parked. */
	.stone {
		fill: #b9bec6;
		stroke: #8a909a;
		stroke-width: 0.4;
	}
	.stone.dark {
		fill: #9aa0aa;
	}
	.arm {
		stroke: #b9bec6;
		stroke-width: 1.3;
		stroke-linecap: round;
	}
	.snow {
		fill: #f4f7fb;
	}
	.statue {
		transform-box: fill-box;
		transform-origin: 0% 100%;
		transition: transform 400ms ease-out;
	}
	.statue.active {
		animation: topple 0.5s cubic-bezier(0.5, 0, 0.9, 0.6) 0.85s forwards;
	}
	@keyframes topple {
		0% {
			transform: rotate(0deg);
		}
		85% {
			transform: rotate(-88deg);
		}
		93% {
			transform: rotate(-80deg);
		}
		100% {
			transform: rotate(-86deg);
		}
	}
	.body {
		fill: #b8452f;
	}
	.glass {
		fill: #3c4654;
	}
	.bumper {
		fill: #2a2a30;
	}
	.light {
		fill: #fff3c4;
	}
	.sign {
		fill: #fffbf3;
		stroke: #b8452f;
		stroke-width: 0.3;
	}
	.label {
		font-family: var(--font-secondary);
		font-size: 2.3px;
		font-weight: 700;
		fill: #b8452f;
	}
	.tyre {
		fill: #2a2a30;
	}
	.hub {
		stroke: #b9c2c9;
		stroke-width: 0.6;
	}
	.hub.active {
		transform-box: fill-box;
		transform-origin: 50% 50%;
		animation: spin 0.3s linear 4;
	}
	@keyframes spin {
		to {
			transform: rotate(-360deg);
		}
	}
	.drive {
		opacity: 0;
	}
	.fade.leaving {
		animation: fade-out 0.6s ease-out forwards;
	}
	@keyframes fade-out {
		from {
			opacity: 1;
		}
		to {
			opacity: 0;
		}
	}
	/* back on its feet after the car has gone */
	.statue.rising {
		animation: rise 0.6s ease-in-out forwards;
	}
	@keyframes rise {
		0%,
		20% {
			transform: rotate(-86deg);
		}
		100% {
			transform: rotate(0deg);
		}
	}
	.drive.active {
		animation: cross 1.3s forwards;
	}
	@keyframes cross {
		0% {
			transform: translateX(70px);
			opacity: 0;
			animation-timing-function: linear;
		}
		12% {
			opacity: 1;
			animation-timing-function: linear;
		}
		65% {
			/* bumper meets the statue */
			transform: translateX(17.6px);
			opacity: 1;
			animation-timing-function: cubic-bezier(0.2, 0.7, 0.3, 1);
		}
		100% {
			/* hard stop just past it */
			transform: translateX(9px);
			opacity: 1;
		}
	}
	/* a jolt on impact, then the nose dives as it brakes and rocks back */
	.bump {
		transform-box: fill-box;
		transform-origin: 50% 100%;
	}
	.bump.active {
		animation: brake 0.8s ease-out 0.85s;
	}
	@keyframes brake {
		12% {
			transform: translateY(-1.2px) rotate(-2deg);
		}
		30% {
			transform: none;
		}
		58% {
			transform: rotate(-4deg);
		}
		78% {
			transform: rotate(1.2deg);
		}
		100% {
			transform: none;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		/* no movement: the statue is simply knocked over */
		.statue,
		.statue.active,
		.statue.rising,
		.fade.leaving,
		.drive.active,
		.bump.active,
		.hub.active {
			animation: none;
			transition: none;
		}
		.statue.active {
			transform: rotate(-86deg);
		}
		.drive.active {
			opacity: 1;
			transform: translateX(9px);
		}
	}
</style>
