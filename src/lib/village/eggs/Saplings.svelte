<svelte:options namespace="svg" />

<script>
	// A row of saplings that sprout along the ground (y = 0) when `active`,
	// one after another from the houses outwards.
	let { xs = [], active = false, size = 1.7 } = $props();
</script>

<g aria-hidden="true">
	{#each xs as x, i (i)}
		<g transform={`translate(${x},0) scale(${size})`}>
			<g class="sprout" class:active style:transition-delay={active ? `${i * 70}ms` : '0ms'}>
				<path d="M0,0V-9" class="stem" />
				<ellipse cx="-2.4" cy="-7" rx="2.6" ry="1.3" transform="rotate(-25 -2.4 -7)" class="leaf" />
				<ellipse cx="2.4" cy="-9" rx="2.6" ry="1.3" transform="rotate(25 2.4 -9)" class="leaf" />
				<ellipse cx="0" cy="-11" rx="1.4" ry="2.4" class="leaf" />
			</g>
		</g>
	{/each}
</g>

<style>
	.stem {
		stroke: #4c7a3d;
		stroke-width: 0.9;
		stroke-linecap: round;
	}
	.leaf {
		fill: #7cbf5a;
	}
	.sprout {
		transform-box: fill-box;
		transform-origin: 50% 100%;
		transform: scale(0);
		transition: transform 500ms cubic-bezier(0.3, 1.5, 0.5, 1);
	}
	.sprout.active {
		transform: scale(1);
	}
	@media (prefers-reduced-motion: reduce) {
		.sprout {
			transition: none;
		}
	}
</style>
