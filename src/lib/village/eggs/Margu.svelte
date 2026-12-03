<svelte:options namespace="svg" />

<script>
	// Márgu, the little Sámi girl from Klaus: a blue gákti trimmed with red and
	// yellow bands, a red bonnet, fur boots, red mittens. She faces left.
	// Origin: between her feet. When `active` she pats with her front arm
	// (mode 'play', at the snowman) or waves it overhead (mode 'wave', at a window).
	let { active = false, mode = 'play' } = $props();
</script>

<g aria-hidden="true" class={mode} class:active>
	<!-- back arm, behind the body -->
	<path d="M1.8,-8L3.4,-5.6" class="sleeve" />
	<circle cx="3.5" cy="-5.4" r="0.75" class="mitten" />
	<!-- fur boots -->
	<rect x="-2.3" y="-1.4" width="1.9" height="1.4" rx="0.5" class="boot" />
	<rect x="0.3" y="-1.4" width="1.9" height="1.4" rx="0.5" class="boot" />
	<!-- the gákti: blue, with a red hem and yellow trim, red at the shoulders -->
	<path d="M-3.2,-1.4L-2.4,-8.6Q0,-9.6 2.4,-8.6L3.2,-1.4Z" class="gakti" />
	<path d="M-3.04,-2.9H3.04L3.2,-1.4H-3.2Z" class="red" />
	<path d="M-3,-3.3H3M-2.6,-5.2H2.6" class="trim" />
	<path d="M-2.4,-8.6Q0,-9.6 2.4,-8.6L2.25,-7.5Q0,-8.4 -2.25,-7.5Z" class="red" />
	<!-- head: dark bangs, rosy cheek, a red bonnet with a yellow band and tassel -->
	<circle cx="-0.3" cy="-11.1" r="2.5" class="skin" />
	<circle cx="-1.5" cy="-10.5" r="0.6" class="cheek" />
	<circle cx="-1.4" cy="-11.4" r="0.28" class="eye" />
	<path d="M-2.2,-9.9Q-1.6,-9.4 -1,-9.8" class="smile" />
	<path
		d="M-2.7,-11.6Q-2.4,-13.4 -0.3,-13.5Q1.9,-13.4 2.2,-11.3Q2.3,-10 1.8,-9.3L1.1,-11.2Q-0.6,-12.4 -2.7,-11.6Z"
		class="hair"
	/>
	<path d="M-2.9,-12.1Q-2.6,-15.4 -0.3,-15.4Q2.2,-15.4 2.5,-11.6Z" class="red" />
	<path d="M-2.9,-12.5Q-0.3,-13.5 2.5,-12.1" class="trim" />
	<circle cx="-0.3" cy="-15.6" r="0.8" class="tassel" />
	<!-- front arm, the one she plays (or waves) with -->
	<g class="arm">
		<path d="M-1.8,-8L-4,-6" class="sleeve" />
		<circle cx="-4.2" cy="-5.8" r="0.75" class="mitten" />
	</g>
</g>

<style>
	.gakti,
	.sleeve {
		fill: #2f5fa8;
	}
	.sleeve {
		stroke: #2f5fa8;
		stroke-width: 1.2;
		stroke-linecap: round;
	}
	.red,
	.mitten {
		fill: #c62f2f;
	}
	.trim {
		fill: none;
		stroke: #f2c230;
		stroke-width: 0.5;
	}
	.tassel {
		fill: #f2c230;
	}
	.boot {
		fill: #d8c8a4;
	}
	.skin {
		fill: #e8b98f;
	}
	.cheek {
		fill: #f08f8f;
		opacity: 0.6;
	}
	.eye {
		fill: #2a2a30;
	}
	.smile {
		fill: none;
		stroke: #7a3a2a;
		stroke-width: 0.3;
		stroke-linecap: round;
	}
	.hair {
		fill: #2a1e1a;
	}
	.arm {
		transform-origin: -1.8px -8px;
	}
	/* patting the snowman */
	.play.active .arm {
		animation: pat 0.3s ease-in-out 1.1s infinite alternate;
	}
	@keyframes pat {
		from {
			transform: rotate(10deg);
		}
		to {
			transform: rotate(55deg);
		}
	}
	/* waving overhead */
	.wave.active .arm {
		animation: wave 0.35s ease-in-out infinite alternate;
	}
	@keyframes wave {
		from {
			transform: rotate(95deg);
		}
		to {
			transform: rotate(135deg);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.active .arm {
			animation: none;
		}
		.wave.active .arm {
			transform: rotate(115deg);
		}
	}
</style>
