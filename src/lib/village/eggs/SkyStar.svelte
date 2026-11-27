<svelte:options namespace="svg" />

<script>
	// A bright star that appears in the sky at (x, y) when `active`, then twinkles.
	let { x, y, active = false } = $props();
</script>

<g transform={`translate(${x},${y})`} aria-hidden="true">
	<g class="star" class:active>
		<circle r="16" class="halo" />
		<path d="M0,-14L2.4,-2.4L14,0L2.4,2.4L0,14L-2.4,2.4L-14,0L-2.4,-2.4Z" class="ray" />
		<path
			d="M0,-7L1.2,-1.2L7,0L1.2,1.2L0,7L-1.2,1.2L-7,0L-1.2,-1.2Z"
			class="ray"
			transform="rotate(45)"
		/>
		<circle r="2.6" class="core" />
	</g>
</g>

<style>
	.star {
		opacity: 0;
		transform: scale(0) rotate(-90deg);
		transition:
			opacity 400ms ease,
			transform 700ms cubic-bezier(0.2, 1.6, 0.4, 1);
	}
	.star.active {
		opacity: 1;
		transform: scale(1) rotate(0deg);
	}
	.active .ray,
	.active .halo {
		animation: twinkle 1.6s ease-in-out 700ms infinite;
	}
	.halo {
		fill: #fff3c4;
		opacity: 0.18;
	}
	.ray {
		fill: #fff3c4;
	}
	.core {
		fill: #fff;
	}
	@keyframes twinkle {
		50% {
			opacity: 0.55;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.star {
			transition: opacity 400ms ease;
		}
		.active .ray,
		.active .halo {
			animation: none;
		}
	}
</style>
