<svelte:options namespace="svg" />

<script>
	// A small wind turbine standing on a roof (origin: foot of the mast).
	// Its blades spin when `active`.
	let { active = false, h = 30 } = $props();
	const BLADE = 'M0,0L-1.3,-2.4L0,-13L1.3,-2.4Z';
</script>

<g aria-hidden="true">
	<path d={`M-0.9,0L-0.5,${-h}H0.5L0.9,0Z`} class="mast" />
	<g transform={`translate(0,${-h})`}>
		<g class="rotor" class:active>
			<!-- invisible circle keeps the rotor's box centred on the hub -->
			<circle r="13" fill="none" />
			{#each [0, 120, 240] as a (a)}
				<path d={BLADE} transform={`rotate(${a})`} class="blade" />
			{/each}
			<circle r="1.6" class="hub" />
		</g>
	</g>
</g>

<style>
	.mast,
	.blade {
		fill: #e9eef2;
	}
	.hub {
		fill: #b9c2c9;
	}
	.rotor {
		transform-box: fill-box;
		transform-origin: center;
		transition: transform 1.2s ease-out;
	}
	.rotor.active {
		animation: spin 1.1s linear infinite;
	}
	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.rotor.active {
			animation: none;
		}
	}
</style>
