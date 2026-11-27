<svelte:options namespace="svg" />

<script>
	// A nod to A Christmas Story: a bundled-up kid stands by a lamp post
	// (origin: foot of the post). When `active` the kid licks the frozen post,
	// then can't pull away: the tongue stretches, arms flail, "!!".
	// The post itself is drawn by the house (its own lamp) or by `lamp`.
	import Prop from '../Prop.svelte';

	// flip: the kid stands on the right of the post, facing left (kept away from the door)
	let { active = false, lamp = false, snow = 0, flip = false } = $props();
</script>

<g aria-hidden="true">
	{#if lamp}
		<Prop prop={{ kind: 'lamp', x: 0, y: 0 }} {snow} />
	{/if}
	<g transform={`scale(${flip ? -1.25 : 1.25},1.25)`}>
		<!-- the tongue, anchored on the post and stretched by the kid pulling back -->
		<rect x="-4.6" y="-13.5" width="3.6" height="1.6" rx="0.8" class="tongue" class:active />
		<g class="kid" class:active>
			<!-- legs, coat, scarf, head, hat with pompom; faces right (towards the post) -->
			<rect x="-8.6" y="-4" width="1.5" height="4" class="legs" />
			<rect x="-6.6" y="-4" width="1.5" height="4" class="legs" />
			<path d="M-10,-3.6L-9,-10.6Q-7,-11.8 -5,-10.6L-4,-3.6Z" class="coat" />
			<g class="arms" class:active>
				<path d="M-9.6,-9.4L-12,-6.4M-4.6,-9.4L-2.6,-6.8" class="sleeve" />
			</g>
			<rect x="-9.4" y="-11.4" width="4.8" height="1.4" rx="0.6" class="scarf" />
			<circle cx="-7" cy="-13.4" r="2.5" class="skin" />
			<circle cx="-5.6" cy="-13.9" r="0.35" class="eye" />
			<path d="M-9.6,-14.2Q-9.4,-17 -7,-17Q-4.6,-17 -4.4,-14.4Z" class="hat" />
			<circle cx="-7.4" cy="-17.4" r="1" class="pompom" />
		</g>
	</g>
	<g class="alarm" class:active transform={`translate(${flip ? 7 : -12},-28)`}>
		<text class="bang">!!</text>
	</g>
</g>

<style>
	/* Timeline (2.4s, stays stuck while hovered): lean in and lick (0–0.6s),
	   then tug back again and again, tongue stretching, arms flailing. */
	.legs {
		fill: #3d4250;
	}
	.coat {
		fill: #21bdc2;
	}
	.sleeve {
		stroke: #21bdc2;
		stroke-width: 1.4;
		stroke-linecap: round;
	}
	.scarf {
		fill: #ffd166;
	}
	.skin {
		fill: #f1c7a6;
	}
	.eye {
		fill: #2a2a30;
	}
	.hat {
		fill: #e6aa68;
	}
	.pompom {
		fill: #fffbf3;
	}
	.tongue {
		fill: #ff4f7b;
		stroke: #c2185b;
		stroke-width: 0.3;
		opacity: 0;
		transform-box: fill-box;
		transform-origin: 100% 50%;
	}
	.bang {
		font-family: var(--font-secondary);
		font-size: 8px;
		font-weight: 800;
		fill: #ffd166;
	}
	.alarm {
		opacity: 0;
	}
	/* the kid's mouth sits 3.6px from the post; tongue width follows the tug */
	.kid.active {
		animation: tug 2.4s ease-in-out forwards;
	}
	.tongue.active {
		animation: stretch 2.4s ease-in-out forwards;
	}
	@keyframes tug {
		0% {
			transform: translateX(0);
		}
		22%,
		30% {
			transform: translateX(3px);
		}
		44% {
			transform: translateX(-1.6px) rotate(-6deg);
		}
		54% {
			transform: translateX(0.6px);
		}
		66% {
			transform: translateX(-2.2px) rotate(-8deg);
		}
		76% {
			transform: translateX(0);
		}
		90%,
		100% {
			transform: translateX(-2px) rotate(-6deg);
		}
	}
	@keyframes stretch {
		0%,
		20% {
			opacity: 0;
			transform: scaleX(0.17);
		}
		22%,
		30% {
			opacity: 1;
			transform: scaleX(0.17);
		}
		44% {
			opacity: 1;
			transform: scaleX(1.8);
		}
		54% {
			opacity: 1;
			transform: scaleX(0.83);
		}
		66% {
			opacity: 1;
			transform: scaleX(2.1);
		}
		76% {
			opacity: 1;
			transform: scaleX(1);
		}
		90%,
		100% {
			opacity: 1;
			transform: scaleX(1.9);
		}
	}
	.kid {
		transform-box: fill-box;
		transform-origin: 50% 100%;
	}
	.arms {
		transform-box: fill-box;
		transform-origin: 50% 0%;
	}
	.arms.active {
		animation: flail 0.18s ease-in-out 0.9s infinite alternate;
	}
	@keyframes flail {
		to {
			transform: scaleY(-1);
		}
	}
	.alarm.active {
		animation: blink 0.4s steps(1) 0.9s infinite alternate;
	}
	@keyframes blink {
		from {
			opacity: 1;
		}
		to {
			opacity: 0.2;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.kid.active,
		.tongue.active,
		.arms.active,
		.alarm.active {
			animation: none;
		}
		.kid.active {
			transform: translateX(-2px) rotate(-6deg);
		}
		.tongue.active {
			opacity: 1;
			transform: scaleX(1.9);
		}
		.alarm.active {
			opacity: 1;
		}
	}
</style>
