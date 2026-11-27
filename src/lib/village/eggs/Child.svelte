<svelte:options namespace="svg" />

<script>
	// A child at a lit window, drawing a heart on the glass (loops gently).
	// (cx, cy) is the window centre, h its height.
	let { cx, cy, h = 13 } = $props();
</script>

<g transform={`translate(${cx},${cy})`} aria-hidden="true">
	<!-- the heart being traced on the glass -->
	<path
		d="M2.6,-0.6C0.6,-2 0.6,-4.6 2.6,-4C4.6,-4.6 4.6,-2 2.6,-0.6Z"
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
		<circle cx="2.6" cy="-2.4" r="0.9" class="kid" />
	</g>
</g>

<style>
	.kid {
		fill: #3d3239;
	}
	.drawing {
		fill: none;
		stroke: #d36135;
		stroke-width: 0.6;
		stroke-dasharray: 20;
		animation: draw 4s ease-in-out infinite;
	}
	.hand {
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
			transform: translate(0, 1.6px);
		}
		15% {
			transform: translate(-1.6px, -1px);
		}
		30% {
			transform: translate(0, -1.4px);
		}
		45% {
			transform: translate(1.6px, -1px);
		}
		60% {
			transform: translate(0, 1.6px);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.drawing,
		.hand {
			animation: none;
		}
	}
</style>
