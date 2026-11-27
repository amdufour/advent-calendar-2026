<svelte:options namespace="svg" />

<script>
	// A charging post by the door (origin: foot of the post). When `active`, a
	// little electric car drives in, parks beside it and plugs in.
	let { active = false } = $props();
</script>

<g aria-hidden="true">
	<g class="car" class:active>
		<g transform="translate(-17,0)">
			<path d="M-12,-3V-7Q-12,-9 -10,-9L-6,-9L-3,-13H5L8,-9H10Q12,-9 12,-7V-3Z" class="body" />
			<path d="M-5.2,-9L-2.6,-12H1V-9ZM2,-9V-12H4.6L6.8,-9Z" class="window" />
			<circle cx="-6" cy="-2.6" r="2.6" class="tyre" />
			<circle cx="6" cy="-2.6" r="2.6" class="tyre" />
			<circle cx="-6" cy="-2.6" r="1" class="hub" />
			<circle cx="6" cy="-2.6" r="1" class="hub" />
		</g>
	</g>
	<!-- cable from the post to the car, then the charging bolt -->
	<path d="M-1.6,-9Q-4,-2 -6,-6" class="cable" class:active />
	<path d="M-17,-22L-19.4,-17.4H-17.4L-18.6,-13.6L-15,-18.6H-17Z" class="bolt" class:active />
	<!-- the charging post, always there -->
	<rect x="-2" y="-16" width="4" height="16" rx="1" class="post" />
	<rect x="-1.2" y="-14.6" width="2.4" height="2.4" rx="0.4" class="screen" class:active />
</g>

<style>
	.body {
		fill: #f87575;
	}
	.window {
		fill: #cfe9ef;
	}
	.tyre {
		fill: #2a2a30;
	}
	.hub {
		fill: #b9c2c9;
	}
	.post {
		fill: #3d4250;
	}
	.screen {
		fill: #6b7280;
	}
	.screen.active {
		fill: #8ee28e;
		transition: fill 200ms 1.4s;
	}
	.cable {
		fill: none;
		stroke: #2a2a30;
		stroke-width: 0.8;
		opacity: 0;
	}
	.bolt {
		fill: #ffd166;
		opacity: 0;
	}
	.car {
		opacity: 0;
	}
	.car.active {
		animation: drive-in 1.4s ease-out forwards;
	}
	.cable.active {
		animation: show 200ms 1.4s forwards;
	}
	.bolt.active {
		animation: blink 0.8s ease-in-out 1.6s infinite alternate;
	}
	@keyframes drive-in {
		0% {
			transform: translateX(70px);
			opacity: 0;
		}
		25% {
			opacity: 1;
		}
		100% {
			transform: translateX(0);
			opacity: 1;
		}
	}
	@keyframes show {
		to {
			opacity: 1;
		}
	}
	@keyframes blink {
		from {
			opacity: 0.2;
		}
		to {
			opacity: 1;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.car.active {
			animation: none;
			opacity: 1;
		}
		.cable.active,
		.bolt.active {
			animation: none;
			opacity: 1;
		}
	}
</style>
