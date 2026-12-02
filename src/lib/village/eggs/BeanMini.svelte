<svelte:options namespace="svg" />

<script>
	// More Mr. Bean: when `active` his lime-green Mini (black bonnet, padlock on
	// the door) drives up with a Christmas tree far too big for it tied on the
	// roof, brakes hard, and the tree lurches forward on its ropes. It stays
	// parked while the house is hovered, then fades away.
	// Origin: ground, under the middle of the car; it drives in from the left.
	let { active = false, snow = 0 } = $props();

	// On release the car stays where it is and fades out, instead of snapping away.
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

	// the tree lying on its side, tip over the bonnet: three tiers of branches
	// (base x, half-height, tip x) around a level axis
	const AXIS = -18.2;
	const TIERS = [
		[-13, 4.8, 1.4],
		[-5, 3.9, 10],
		[3.4, 2.9, 19]
	];
</script>

<g aria-hidden="true" class="fade" class:leaving>
	<g class="drive" class:active={on}>
		<g class="brake" class:active={on}>
			<!-- the Mini, facing right -->
			<path
				d="M-11.6,-2.6V-6.6Q-11.6,-7.8 -10.4,-8L-8,-8.2L-6.2,-12.6Q-5.8,-13.2 -5,-13.2H5Q5.8,-13.2 6.2,-12.6L8,-8.2L10.4,-7.8Q11.6,-7.6 11.6,-6.4V-2.6Z"
				class="body"
			/>
			<path d="M8,-8.2L10.4,-7.8Q11.6,-7.6 11.6,-6.4V-5.4H7.6Z" class="bonnet" />
			<path d="M-5.6,-8.4L-4.6,-12.2H-0.6V-8.4ZM0.4,-8.4V-12.2H4.6L5.6,-8.4Z" class="glass" />
			<!-- his padlock on the driver's door -->
			<path d="M1.5,-6.6V-7.3A0.6,0.6 0 0,1 2.7,-7.3V-6.6" class="shackle" />
			<rect x="1.2" y="-6.7" width="1.8" height="1.6" rx="0.3" class="lock" />
			<rect x="-12.2" y="-3.6" width="24.4" height="1.2" rx="0.6" class="chrome" />
			<circle cx="10.6" cy="-5.8" r="0.9" class="lamp" />
			<g transform="translate(-7.2,-2.4)">
				<circle r="2.4" class="tyre" />
				<circle r="1" class="hub" />
			</g>
			<g transform="translate(7.2,-2.4)">
				<circle r="2.4" class="tyre" />
				<circle r="1" class="hub" />
			</g>
			<!-- the tree, much longer than the car, lying on the roof rack -->
			<g class="tree" class:active={on}>
				<rect x="-17.6" y="-16.4" width="5" height="1.8" rx="0.4" class="trunk" />
				{#each TIERS as [x0, h, x1], i (i)}
					<path d={`M${x0},${AXIS - h}L${x1},${AXIS}L${x0},${AXIS + h}Z`} class="needles" />
					{#if snow > 0}
						<path
							d={`M${x0 + 0.6},${AXIS - h + 0.3}L${x1 - 1},${AXIS - 0.4}`}
							class="snow"
							style:stroke-width={0.5 + 0.8 * snow}
						/>
					{/if}
				{/each}
				<!-- ropes over the tree, down to the windows -->
				<path d="M-3.6,-12.6L-3.2,-22.6M3.6,-12.6L4,-21.6" class="rope" />
			</g>
			<rect x="-6" y="-14.2" width="12" height="1" rx="0.3" class="rack" />
		</g>
	</g>
</g>

<style>
	/* Timeline (~1.5s): the Mini drives in from the left and brakes hard at
	   ~1.1s, nose dipping; the tree lurches forward on its ropes and settles. */
	.body {
		fill: #9bbf3a;
		stroke: #6f8a26;
		stroke-width: 0.3;
	}
	.bonnet {
		fill: #26282c;
	}
	.glass {
		fill: #3c4654;
	}
	.shackle {
		fill: none;
		stroke: #8c8f96;
		stroke-width: 0.4;
	}
	.lock {
		fill: #d4a83a;
	}
	.chrome {
		fill: #c9ced4;
	}
	.lamp {
		fill: #fff3c4;
	}
	.tyre {
		fill: #2a2a30;
	}
	.hub {
		fill: #b9c2c9;
	}
	.rack {
		fill: #3a3a40;
	}
	.trunk {
		fill: #7a5232;
	}
	.needles {
		fill: #2f6b3a;
		stroke: #20502a;
		stroke-width: 0.35;
		stroke-linejoin: round;
	}
	.snow {
		fill: none;
		stroke: #f4f7fb;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.rope {
		fill: none;
		stroke: #d8c08a;
		stroke-width: 0.45;
	}

	.drive {
		opacity: 0;
	}
	.drive.active {
		animation: arrive 1.5s forwards;
	}
	@keyframes arrive {
		0% {
			transform: translateX(-70px);
			opacity: 0;
			animation-timing-function: linear;
		}
		12% {
			opacity: 1;
			animation-timing-function: cubic-bezier(0.2, 0.7, 0.3, 1);
		}
		75%,
		100% {
			transform: translateX(0);
			opacity: 1;
		}
	}
	/* braking: the nose dips, then it rocks back */
	.brake {
		transform-box: fill-box;
		transform-origin: 50% 100%;
	}
	.brake.active {
		animation: brake 0.7s ease-out 1s;
	}
	@keyframes brake {
		35% {
			transform: rotate(3deg);
		}
		70% {
			transform: rotate(-1deg);
		}
		100% {
			transform: none;
		}
	}
	/* the tree slides forward on the roof, then the ropes pull it back */
	.tree.active {
		animation: lurch 0.9s ease-out 1s;
	}
	@keyframes lurch {
		30% {
			transform: translateX(3px) rotate(1.5deg);
		}
		65% {
			transform: translateX(-0.6px);
		}
		100% {
			transform: none;
		}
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
	@media (prefers-reduced-motion: reduce) {
		/* no movement: the Mini simply parked there with its tree */
		.drive.active,
		.brake.active,
		.tree.active,
		.fade.leaving {
			animation: none;
		}
		.drive.active {
			opacity: 1;
		}
	}
</style>
