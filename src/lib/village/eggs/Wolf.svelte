<svelte:options namespace="svg" />

<script>
	// A wolf sitting among the trees (origin: ground, between its paws). It rises
	// into view when `visible`, eyes glowing.
	let { x, visible = false, hat = false } = $props(); // hat: a Santa hat (from Dec 20)
</script>

<g transform={`translate(${x},0) scale(1.6)`} aria-hidden="true">
	<g class="wolf" class:visible>
		<path d="M6,-2Q14,-2 13,-9" class="tail" />
		<path d="M-7,0Q-8,-12 -3,-18L3,-18Q8,-12 7,0Z" class="fur" />
		<path d="M-3,-17Q0,-6 3,-17Z" class="chest" />
		<path d="M-5,-18L-5,-29L-2,-25H2L5,-29L5,-18Q4,-15 0,-14Q-4,-15 -5,-18Z" class="fur" />
		<path d="M-2.4,-17.6Q0,-12 2.4,-17.6Q0,-16.4 -2.4,-17.6Z" class="chest" />
		<circle cx="-2.1" cy="-21.4" r="0.9" class="eye" />
		<circle cx="2.1" cy="-21.4" r="0.9" class="eye" />
		<circle cx="-2.1" cy="-21.4" r="2.4" class="eye-glow" />
		<circle cx="2.1" cy="-21.4" r="2.4" class="eye-glow" />
		<circle cx="0" cy="-15.6" r="0.8" class="nose" />
		{#if hat}
			<!-- Santa hat, slouching to one side -->
			<path d="M-5.4,-24.4Q-1,-33.6 6.4,-31.4Q4,-28 4.8,-24.4Z" class="hat" />
			<circle cx="6.6" cy="-31.2" r="1.5" class="trim" />
			<rect x="-6" y="-25.6" width="11.6" height="2.4" rx="1.2" class="trim" />
		{/if}
	</g>
</g>

<style>
	.fur {
		fill: #5b6170;
	}
	.chest {
		fill: #9aa1ad;
	}
	.tail {
		fill: none;
		stroke: #5b6170;
		stroke-width: 3;
		stroke-linecap: round;
	}
	.eye {
		fill: #ffd166;
	}
	.eye-glow {
		fill: #ffd166;
		opacity: 0.25;
	}
	.hat {
		fill: #d60028;
	}
	.trim {
		fill: #f4f7fb;
	}
	.nose {
		fill: #1d1f2a;
	}
	.wolf {
		opacity: 0;
		transform: translateY(10px);
		transition:
			opacity 500ms ease,
			transform 600ms ease;
	}
	.wolf.visible {
		opacity: 1;
		transform: translateY(0);
		transition-delay: 150ms;
	}
	@media (prefers-reduced-motion: reduce) {
		.wolf {
			transition: none;
		}
	}
</style>
