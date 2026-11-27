<svelte:options namespace="svg" />

<script>
	// A child at a lit window. When `active` (house hovered) they draw a heart
	// on the glass, over and over while the hover lasts.
	// (cx, cy) is the window centre, h its height.
	let { cx, cy, h = 13, active = false } = $props();
</script>

<g transform={`translate(${cx},${cy})`} class:active aria-hidden="true">
	<!-- the heart being traced on the glass -->
	<path
		d="M1.6,0.6C-3.4,-2.2 -3.4,-7.4 1.6,-5C6.6,-7.4 6.6,-2.2 1.6,0.6Z"
		class="drawing"
		pathLength="20"
	/>
	<!-- head and shoulders seen from behind -->
	<circle cx="-2.4" cy={h / 2 - 5.6} r="2.2" class="kid" />
	<path
		d={`M-5.6,${h / 2}Q-5.6,${h / 2 - 3.6} -2.4,${h / 2 - 3.6}Q0.8,${h / 2 - 3.6} 0.8,${h / 2}Z`}
		class="kid"
	/>
	<!-- the drawing hand -->
	<g class="hand">
		<circle cx="1.6" cy="-2.4" r="1" class="kid" />
	</g>
</g>

<style>
	.kid {
		fill: #3d3239;
	}
	.drawing {
		fill: none;
		stroke: #d36135;
		stroke-width: 0.9;
		stroke-dasharray: 20;
		stroke-dashoffset: 20;
	}
	.active .drawing {
		animation: draw 4s ease-in-out infinite;
	}
	.hand {
		transform: translate(0, 3px);
	}
	.active .hand {
		animation: trace 4s ease-in-out infinite;
	}
	@keyframes draw {
		0% {
			stroke-dashoffset: 20;
			opacity: 1;
		}
		60% {
			stroke-dashoffset: 0;
			opacity: 1;
		}
		90% {
			stroke-dashoffset: 0;
			opacity: 1;
		}
		100% {
			stroke-dashoffset: 0;
			opacity: 0;
		}
	}
	@keyframes trace {
		0%,
		100% {
			transform: translate(0, 3px);
		}
		15% {
			transform: translate(-3.4px, -2.4px);
		}
		30% {
			transform: translate(0, -2.6px);
		}
		45% {
			transform: translate(3.4px, -2.4px);
		}
		60% {
			transform: translate(0, 3px);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.active .drawing,
		.active .hand {
			animation: none;
		}
		.active .drawing {
			stroke-dashoffset: 0;
		}
	}
</style>
