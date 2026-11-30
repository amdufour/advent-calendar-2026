<svelte:options namespace="svg" />

<script>
	// A dog resting by its ball (origin: ground level). When `active`, it chases
	// the ball back and forth across `span` units either side.
	let { active = false, span = 20 } = $props();
</script>

<g class="yard" class:active style:--span={`${span}px`} aria-hidden="true">
	<g class="ball">
		<circle cx="0" cy="-2" r="2" fill="#ffd166" stroke="#c99a2e" stroke-width="0.3" />
		<path d="M-2,-2H2" stroke="#fff" stroke-width="0.5" />
	</g>
	<g class="dog">
		<g class="bob">
			<path d="M-5,-6Q-8,-9 -9,-7" class="line" />
			<ellipse cx="0" cy="-5" rx="5" ry="2.8" class="coat" />
			<rect x="-4" y="-4" width="1.4" height="4" rx="0.6" class="coat" />
			<rect x="2.6" y="-4" width="1.4" height="4" rx="0.6" class="coat" />
			<circle cx="5" cy="-8" r="2.6" class="coat" />
			<ellipse cx="7.2" cy="-7.4" rx="1.6" ry="1.1" class="coat" />
			<ellipse cx="4" cy="-9.4" rx="1" ry="1.8" class="ear" transform="rotate(-20 4 -9.4)" />
			<circle cx="8.6" cy="-7.6" r="0.5" class="nose" />
			<circle cx="5.8" cy="-8.6" r="0.45" class="nose" />
		</g>
	</g>
</g>

<style>
	.coat {
		fill: #c98a4b;
	}
	.ear {
		fill: #8a5a32;
	}
	.nose {
		fill: #2a2730;
	}
	.line {
		fill: none;
		stroke: #c98a4b;
		stroke-width: 1.4;
		stroke-linecap: round;
	}
	/* resting: ball to one side, dog lying by it */
	.ball {
		transform: translateX(calc(var(--span) * 0.6));
	}
	.dog {
		transform: translateX(calc(var(--span) * -0.2));
	}
	.active .ball {
		animation: roll 2.4s ease-in-out infinite;
	}
	.active .dog {
		animation: chase 2.4s ease-in-out infinite;
		/* a beat behind the ball (a negative delay of most of a cycle = 0.4s late) */
		animation-delay: -2s;
	}
	.active .bob {
		animation: bob 0.3s ease-in-out infinite;
	}
	@keyframes roll {
		0%,
		100% {
			transform: translateX(calc(var(--span) * -1));
		}
		50% {
			transform: translateX(var(--span));
		}
	}
	@keyframes chase {
		0% {
			transform: translateX(calc(var(--span) * -0.8)) scaleX(1);
		}
		49% {
			transform: translateX(calc(var(--span) * 0.8)) scaleX(1);
		}
		51% {
			transform: translateX(calc(var(--span) * 0.8)) scaleX(-1);
		}
		99% {
			transform: translateX(calc(var(--span) * -0.8)) scaleX(-1);
		}
		100% {
			transform: translateX(calc(var(--span) * -0.8)) scaleX(1);
		}
	}
	@keyframes bob {
		50% {
			transform: translateY(-1.5px);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.active .ball,
		.active .dog,
		.active .bob {
			animation: none;
		}
	}
</style>
