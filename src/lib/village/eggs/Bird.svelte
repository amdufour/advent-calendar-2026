<svelte:options namespace="svg" />

<script>
	// A robin perched on a treetop at (x, y). When `away`, it flies off up and to
	// the left and leaves the screen; once the pointer leaves it glides back in
	// and lands again.
	let { x, y, away = false, size = 2 } = $props();

	// only play the landing after it has flown off at least once (not on page load)
	let flown = $state(false);
	$effect.pre(() => {
		if (away) flown = true;
	});
</script>

<g transform={`translate(${x},${y}) scale(${size})`} aria-hidden="true">
	<g class="bird" class:away class:landing={flown && !away}>
		<!-- drawn facing right; mirrored to face left (perched and flying off), and
		     facing right while it glides back to the tree -->
		<g class="face">
			<g class="wing-l"><path d="M-1,-4Q-6,-9 -9,-5Q-5,-5 -1,-3Z" class="feather" /></g>
			<ellipse cx="0" cy="-3" rx="3.6" ry="2.8" class="feather" />
			<circle cx="2.6" cy="-5" r="2" class="feather" />
			<ellipse cx="1.4" cy="-2.6" rx="1.8" ry="1.7" class="breast" />
			<path d="M4.4,-5.2L6.2,-4.8L4.4,-4.3Z" class="beak" />
			<circle cx="3.2" cy="-5.4" r="0.45" class="eye" />
			<path d="M-3.4,-3L-6.4,-1.4L-5.6,-3.6Z" class="feather" />
			<g class="wing-r"><path d="M-1,-4Q-4,-8 -7,-6Q-4,-5 -1,-3Z" class="feather dark" /></g>
		</g>
	</g>
</g>

<style>
	.feather {
		fill: #6b4a3a;
	}
	.dark {
		fill: #563a2e;
	}
	.breast {
		fill: #e0663a;
	}
	.beak {
		fill: #e6aa68;
	}
	.eye {
		fill: #111;
	}
	/* units are the bird's own (scaled) units: it flies well off screen */
	.bird.away {
		animation: fly-off 2.6s ease-in forwards;
	}
	.bird.landing {
		animation: land 2.16s ease-in-out;
	}
	.face {
		transform: scaleX(-1);
	}
	/* face right for the whole return flight, then turn back once it has landed */
	.landing .face {
		animation: face-right 2.16s steps(1, end);
	}
	@keyframes face-right {
		from {
			transform: scaleX(1);
		}
		to {
			transform: scaleX(-1);
		}
	}
	@keyframes fly-off {
		0% {
			transform: translate(0, 0);
			opacity: 1;
		}
		15% {
			transform: translate(-8px, -14px) rotate(10deg);
		}
		85% {
			opacity: 1;
		}
		100% {
			transform: translate(-420px, -520px) rotate(18deg);
			opacity: 0;
		}
	}
	@keyframes land {
		0% {
			transform: translate(-160px, -200px) rotate(12deg);
			opacity: 0;
		}
		20% {
			opacity: 1;
		}
		100% {
			transform: translate(0, 0);
			opacity: 1;
		}
	}
	.wing-l,
	.wing-r {
		transform-box: fill-box;
		transform-origin: 100% 100%;
	}
	.away .wing-l,
	.away .wing-r {
		animation: flap 0.18s ease-in-out infinite alternate;
	}
	/* while flying back: flap for exactly the length of the return (12 × 0.18s),
	   an even count so the wings end folded, then stay still on the branch. A
	   separate keyframes name makes it restart rather than continue the fly-off */
	.landing .wing-l,
	.landing .wing-r {
		animation: flap-land 0.18s ease-in-out 12 alternate;
	}
	@keyframes flap-land {
		to {
			transform: scaleY(-0.8);
		}
	}
	@keyframes flap {
		to {
			transform: scaleY(-0.8);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.bird.away {
			animation: none;
			opacity: 0;
		}
		.bird.landing,
		.landing .face,
		.away .wing-l,
		.away .wing-r,
		.landing .wing-l,
		.landing .wing-r {
			animation: none;
		}
	}
</style>
