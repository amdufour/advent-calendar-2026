<svelte:options namespace="svg" />

<script>
	import { onMount } from 'svelte';

	// Two kids in the snow at x1 (facing right) and x2 (facing left), throwing
	// snowballs at each other in arcs while `active`. Ground is y = 0.
	let { x1, x2, active = false, size = 2.2 } = $props();

	let reduced = $state(false);
	onMount(() => {
		reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	});

	const mid = $derived((x1 + x2) / 2);
	const peak = $derived(-26 * size - Math.abs(x2 - x1) * 0.18);
	// arcs from each kid's raised hand to the other kid (kid units × size)
	const arcAB = $derived(
		`M${x1 + 5 * size},${-17 * size}Q${mid},${peak} ${x2 - 3 * size},${-12 * size}`
	);
	const arcBA = $derived(
		`M${x2 - 5 * size},${-17 * size}Q${mid},${peak} ${x1 + 3 * size},${-12 * size}`
	);
	const COATS = ['#F87575', '#21BDC2'];
	const HATS = ['#21BDC2', '#E6AA68'];
</script>

{#snippet kid(i)}
	<!-- drawn facing right; the second kid is mirrored -->
	<g class="kid">
		<path d="M-2,-6L-3,0M2,-6L3,0" class="boots" />
		<path d="M-4,-6V-12Q-4,-15 0,-15Q4,-15 4,-12V-6Z" fill={COATS[i]} />
		<circle cx="0.5" cy="-17.6" r="2.8" class="face" />
		<path d="M-2.4,-18.6Q0.5,-23 3.4,-18.6Z" fill={HATS[i]} />
		<circle cx="0.5" cy="-21.6" r="1" class="pompom" />
		<g class="arm" style:animation-delay={i ? '-0.8s' : '0s'}>
			<path d="M2,-13L5,-17" stroke={COATS[i]} class="limb" />
			<circle cx="5.2" cy="-17.4" r="1.6" class="ball" />
		</g>
	</g>
{/snippet}

<g class="fight" class:active aria-hidden="true">
	<g transform={`translate(${x1},0) scale(${size})`}>{@render kid(0)}</g>
	<g transform={`translate(${x2},0) scale(${-size},${size})`}>{@render kid(1)}</g>
	{#if active && !reduced}
		<circle r={1.8 * size} class="ball">
			<animateMotion path={arcAB} dur="1.6s" repeatCount="indefinite" />
		</circle>
		<circle r={1.8 * size} class="ball">
			<animateMotion path={arcBA} dur="1.6s" begin="0.8s" repeatCount="indefinite" />
		</circle>
	{/if}
</g>

<style>
	.fight {
		opacity: 0;
		transform: translateY(8px);
		transition:
			opacity 400ms ease,
			transform 500ms ease;
	}
	.fight.active {
		opacity: 1;
		transform: translateY(0);
	}
	.face {
		fill: #f1c7a6;
	}
	.pompom,
	.ball {
		fill: #fff;
	}
	.boots {
		fill: none;
		stroke: #3d3239;
		stroke-width: 1.6;
		stroke-linecap: round;
	}
	.limb {
		fill: none;
		stroke-width: 1.6;
		stroke-linecap: round;
	}
	/* wind up and throw, in time with the snowballs */
	.arm {
		transform-box: fill-box;
		transform-origin: 0% 100%;
	}
	.active .arm {
		animation: throw 1.6s ease-in-out infinite;
	}
	@keyframes throw {
		0%,
		60%,
		100% {
			transform: rotate(0deg);
		}
		80% {
			transform: rotate(60deg);
		}
		90% {
			transform: rotate(-30deg);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.fight {
			transition: none;
		}
		.active .arm {
			animation: none;
		}
	}
</style>
