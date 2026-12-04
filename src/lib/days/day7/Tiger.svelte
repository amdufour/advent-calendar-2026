<svelte:options namespace="svg" />

<script>
	// A tiger in the village characters' flat style (origin: on the ground, under its belly;
	// facing right). `pose`: 'run' (a gallop, legs swinging and body bobbing), 'lie' (front
	// paws forward, flicking its tail now and then) or 'sit'. `licking`: lying or sitting,
	// it lifts a paw to its mouth and licks it (like the cat on the village roofs).
	let { pose = 'lie', licking = false, onhover = (/** @type {boolean} */ _on) => {} } = $props();
</script>

<g
	class="tiger"
	class:licking={licking && pose !== 'run'}
	aria-hidden="true"
	onpointerenter={() => onhover(true)}
	onpointerleave={() => onhover(false)}
	onpointerdown={(e) => e.pointerType !== 'mouse' && onhover(!licking)}
>
	<!-- a generous hover target around whichever pose is shown -->
	<rect x="-17" y="-25" width="34" height="27" class="hit" />
	{#if pose === 'run'}
		<g class="run">
			<path d="M-9.5,-9C-14,-10 -17,-13.5 -20.5,-12.5" class="tail" />
			<circle cx="-20.5" cy="-12.5" r="1" class="dark" />
			<!-- far legs (darker), then near legs -->
			<rect x="-7.2" y="-8" width="2.4" height="8" rx="1.2" class="fur far leg-b" />
			<rect x="5" y="-8" width="2.4" height="8" rx="1.2" class="fur far leg-a" />
			<ellipse cx="0" cy="-8.6" rx="10" ry="3.8" class="fur" />
			<ellipse cx="0.5" cy="-6.4" rx="6.5" ry="1.4" class="cream" />
			<path
				d="M-6.5,-12.1q0.9,1.9 0.2,3.6M-3,-12.4q0.9,2 0.2,3.8M0.6,-12.4q0.9,2 0.2,3.8M4,-12.1q0.8,1.8 0.2,3.4"
				class="stripe"
			/>
			<rect x="-8.4" y="-8" width="2.4" height="8" rx="1.2" class="fur leg-a" />
			<rect x="6.2" y="-8" width="2.4" height="8" rx="1.2" class="fur leg-b" />
			<g class="head">
				<circle cx="8.4" cy="-14.2" r="1.3" class="fur" />
				<circle cx="11.8" cy="-14.4" r="1.3" class="fur" />
				<circle cx="10.6" cy="-11.4" r="3.4" class="fur" />
				<ellipse cx="12.6" cy="-10.2" rx="1.9" ry="1.3" class="cream" />
				<circle cx="14.1" cy="-10.6" r="0.6" class="dark" />
				<circle cx="11.4" cy="-12.3" r="0.55" class="dark" />
				<path d="M9.2,-14.4l0.4,1.4M10.6,-14.7v1.4" class="stripe" />
			</g>
		</g>
	{:else if pose === 'sit'}
		<g class="sit">
			<g class="flick">
				<path d="M-5,-0.8C-10,-0.8 -11.5,-4.5 -8.6,-7" class="tail" />
				<circle cx="-8.6" cy="-7" r="1" class="dark" />
			</g>
			<path d="M-6,0C-7,-8 -4,-14 1,-14C5,-14 7,-8 6,0Z" class="fur" />
			<ellipse cx="3" cy="-8" rx="2.3" ry="4" class="cream" />
			<path
				d="M-5.6,-9.4q2,0.5 3,-0.7M-6.1,-5.6q2,0.6 3.1,-0.5M-4.6,-12.2q1.8,0.4 2.6,-0.6M-5.6,-2q2,0.5 3,-0.4"
				class="stripe"
			/>
			<rect x="0.8" y="-7" width="2.3" height="7" rx="1.1" class="far" />
			<g class="head">
				<circle cx="0" cy="-19.8" r="1.4" class="fur" />
				<circle cx="6" cy="-19.8" r="1.4" class="fur" />
				<circle cx="0" cy="-19.8" r="0.6" class="dark" />
				<circle cx="6" cy="-19.8" r="0.6" class="dark" />
				<circle cx="3" cy="-16.5" r="4" class="fur" />
				<ellipse cx="3.3" cy="-14.9" rx="2.4" ry="1.5" class="cream" />
				<circle cx="3.3" cy="-15.6" r="0.6" class="dark" />
				<circle cx="1.6" cy="-17.4" r="0.55" class="dark eye" />
				<circle cx="4.8" cy="-17.4" r="0.55" class="dark eye" />
				<path d="M2.2,-20l0.3,1.2M3.8,-20l-0.3,1.2M3,-20.3v1.3" class="stripe" />
			</g>
			<rect x="3.6" y="-7" width="2.3" height="7" rx="1.1" class="fur paw" />
		</g>
	{:else}
		<g class="rest">
			<g class="flick">
				<path d="M-10,-2.6C-15,-2.6 -17,-5 -15.4,-8.4" class="tail" />
				<circle cx="-15.4" cy="-8.4" r="1" class="dark" />
			</g>
			<ellipse cx="-1" cy="-3.7" rx="10" ry="3.7" class="fur" />
			<ellipse cx="0" cy="-1.5" rx="7" ry="1.5" class="cream" />
			<path
				d="M-7.5,-7q0.9,1.9 0.2,3.6M-4,-7.3q0.9,2 0.2,3.8M-0.4,-7.4q0.9,2 0.2,3.8M3.2,-7.1q0.8,1.8 0.2,3.4"
				class="stripe"
			/>
			<ellipse cx="9.6" cy="-1.1" rx="3.2" ry="1.15" class="fur" />
			<g class="head">
				<circle cx="6.9" cy="-10.6" r="1.4" class="fur" />
				<circle cx="11.1" cy="-10.6" r="1.4" class="fur" />
				<circle cx="6.9" cy="-10.6" r="0.6" class="dark" />
				<circle cx="11.1" cy="-10.6" r="0.6" class="dark" />
				<circle cx="9" cy="-7.4" r="3.8" class="fur" />
				<ellipse cx="9" cy="-5.9" rx="2.4" ry="1.5" class="cream" />
				<circle cx="9" cy="-6.6" r="0.6" class="dark" />
				<circle cx="7.6" cy="-8.3" r="0.55" class="dark eye" />
				<circle cx="10.4" cy="-8.3" r="0.55" class="dark eye" />
				<path d="M8.2,-10.8l0.3,1.2M9.8,-10.8l-0.3,1.2M9,-11.1v1.3" class="stripe" />
			</g>
			<ellipse cx="10.8" cy="-0.6" rx="2.9" ry="1" class="fur paw" />
		</g>
	{/if}
</g>

<style>
	.fur {
		fill: #e8893a;
	}
	.far {
		fill: #c06f2c;
	}
	.cream {
		fill: #f6ead8;
	}
	.dark {
		fill: #2a1d14;
	}
	.tail {
		fill: none;
		stroke: #e8893a;
		stroke-width: 1.7;
		stroke-linecap: round;
	}
	.stripe {
		fill: none;
		stroke: #2a1d14;
		stroke-width: 0.9;
		stroke-linecap: round;
	}
	/* running: legs swing in pairs, the body bobs */
	.leg-a,
	.leg-b {
		transform-box: fill-box;
		transform-origin: 50% 10%;
	}
	.leg-a {
		animation: swing 0.34s ease-in-out infinite alternate;
	}
	.leg-b {
		animation: swing 0.34s ease-in-out infinite alternate-reverse;
	}
	.run {
		animation: bob 0.17s ease-in-out infinite alternate;
	}
	@keyframes swing {
		from {
			transform: rotate(38deg);
		}
		to {
			transform: rotate(-38deg);
		}
	}
	@keyframes bob {
		to {
			transform: translateY(-1.4px);
		}
	}
	/* resting: a tail flick and a blink every few seconds */
	.flick {
		transform-box: fill-box;
		transform-origin: 100% 100%;
		animation: flick 3.2s ease-in-out infinite;
	}
	@keyframes flick {
		0%,
		70%,
		100% {
			transform: rotate(0);
		}
		80% {
			transform: rotate(-22deg);
		}
		90% {
			transform: rotate(8deg);
		}
	}
	.eye {
		transform-box: fill-box;
		transform-origin: 50% 50%;
		animation: blink 4.5s infinite;
	}
	@keyframes blink {
		0%,
		94%,
		100% {
			transform: scaleY(1);
		}
		97% {
			transform: scaleY(0.1);
		}
	}
	.hit {
		fill: transparent;
	}
	/* licking: the near front paw goes up to the mouth, the head tilts into it */
	.paw,
	.sit .head,
	.rest .head {
		transform-box: fill-box;
		transform-origin: 50% 100%;
	}
	.licking .sit .paw {
		animation: lick-sit 0.7s ease-in-out infinite;
	}
	.licking .rest .paw {
		animation: lick-lie 0.7s ease-in-out infinite;
	}
	.licking .head {
		animation: tilt 0.7s ease-in-out infinite;
	}
	@keyframes lick-sit {
		50% {
			transform: translate(-0.4px, -8.2px) rotate(-12deg);
		}
	}
	@keyframes lick-lie {
		50% {
			transform: translate(-1.6px, -4.6px) rotate(-35deg);
		}
	}
	@keyframes tilt {
		50% {
			transform: rotate(10deg);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.licking .paw,
		.licking .head {
			animation: none;
		}
		.licking .sit .paw {
			transform: translate(-0.4px, -8.2px) rotate(-12deg);
		}
		.licking .rest .paw {
			transform: translate(-1.6px, -4.6px) rotate(-35deg);
		}
		.leg-a,
		.leg-b,
		.run,
		.flick,
		.eye {
			animation: none;
		}
	}
</style>
