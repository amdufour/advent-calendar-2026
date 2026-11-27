<svelte:options namespace="svg" />

<script>
	// A door that swings open to show someone waving "Hi!" (origin: bottom
	// centre of the door, same shape as the regular door).
	let { active = false } = $props();
	const DOOR = 'M-9,0V-21a9,9 0 0,1 18,0V0Z';
</script>

<g class="greeter" class:active aria-hidden="true">
	<!-- warm hallway and the person standing in it -->
	<path d={DOOR} class="inside" />
	<g class="person">
		<circle cx="1" cy="-17" r="3.2" class="skin" />
		<path d="M-3.5,0V-10Q-3.5,-13.5 1,-13.5Q5.5,-13.5 5.5,-10V0Z" class="jumper" />
		<path d="M5.2,-11L8.5,-16" class="arm" />
	</g>
	<!-- the door itself, hinged on the left -->
	<path d={DOOR} class="panel" />
	<g class="bubble" transform="translate(13,-40)">
		<path d="M0,0H18Q21,0 21,3V9Q21,12 18,12H6L2,16L3,12H0Q-3,12 -3,9V3Q-3,0 0,0Z" class="speech" />
		<text x="9" y="9" text-anchor="middle" class="hi">Hi!</text>
	</g>
</g>

<style>
	.inside {
		fill: #ffd98a;
	}
	.skin {
		fill: #e8b48f;
	}
	.jumper {
		fill: #d36135;
	}
	.arm {
		stroke: #d36135;
		stroke-width: 2;
		stroke-linecap: round;
		transform-box: fill-box;
		transform-origin: 0% 100%;
	}
	.panel {
		fill: #6e4630;
		transform-box: fill-box;
		transform-origin: 0% 50%;
		transition: transform 400ms ease;
	}
	.active .panel {
		transform: scaleX(0.15);
	}
	.active .arm {
		animation: wave 0.5s ease-in-out infinite alternate;
	}
	.bubble {
		opacity: 0;
		transition: opacity 200ms ease;
	}
	.active .bubble {
		opacity: 1;
		transition-delay: 350ms;
	}
	.speech {
		fill: #fffbf3;
		stroke: rgb(0 0 0 / 0.15);
		stroke-width: 0.5;
	}
	.hi {
		font-family: var(--font-secondary);
		font-size: 8px;
		font-weight: 700;
		fill: #0f1f38;
	}
	@keyframes wave {
		to {
			transform: rotate(-25deg);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.panel {
			transition: none;
		}
		.active .arm {
			animation: none;
		}
	}
</style>
