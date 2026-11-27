<svelte:options namespace="svg" />

<script>
	// A cat sitting on a roof (origin: between its feet, facing left).
	// When `active`, it lifts a paw to its mouth and licks it.
	let { active = false } = $props();
</script>

<g class="cat" class:active aria-hidden="true">
	<path d="M4,-1C10,-1 11,-7 7.5,-9.5" class="tail" />
	<path d="M-5,0C-6,-6 -4,-10 0,-10C4,-10 6,-6 5,0Z" class="fur" />
	<path d="M-3.5,-7.5Q0,-6.6 3.5,-7.5M-4.4,-5Q0,-4 4.4,-5" class="stripe" />
	<g class="head">
		<circle cx="-1" cy="-12.5" r="3.4" class="fur" />
		<path d="M-4.1,-14L-3.7,-17.6L-1.7,-15.4ZM0,-15.6L1.7,-17.7L2.3,-14.2Z" class="fur" />
		<circle cx="-2.5" cy="-12.9" r="0.6" class="eye" />
		<circle cx="0.4" cy="-12.9" r="0.6" class="eye" />
	</g>
	<ellipse cx="-3" cy="-3.5" rx="1.4" ry="2.2" class="fur paw" />
</g>

<style>
	.fur {
		fill: #e8893a;
	}
	.tail {
		fill: none;
		stroke: #e8893a;
		stroke-width: 1.6;
		stroke-linecap: round;
	}
	.eye {
		fill: #2f4f3a;
	}
	.stripe {
		fill: none;
		stroke: #b8612a;
		stroke-width: 0.7;
		stroke-linecap: round;
	}
	.head,
	.paw {
		transform-box: fill-box;
		transform-origin: 50% 100%;
	}
	.active .paw {
		animation: lick 0.7s ease-in-out infinite;
	}
	.active .head {
		animation: tilt 0.7s ease-in-out infinite;
	}
	@keyframes lick {
		50% {
			transform: translate(0.6px, -7px);
		}
	}
	@keyframes tilt {
		50% {
			transform: rotate(-14deg);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.active .paw,
		.active .head {
			animation: none;
		}
		.active .paw {
			transform: translate(0.6px, -7px);
		}
	}
</style>
