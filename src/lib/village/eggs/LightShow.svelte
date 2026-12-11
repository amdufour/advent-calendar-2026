<svelte:options namespace="svg" />

<script>
	// A nod to Christmas Vacation: a house wrapped in far too many lights.
	// The wires and dark bulbs are always there; when `active` the bulbs come
	// on strand by strand (~1.1s), the house blazes, and the neighbours'
	// windows flicker out (handled by the houses themselves, `brownout`).
	// strands = [{ d: wire path, bulbs: [[x, y], ...] }] in house coordinates;
	// delay: seconds before the first bulb comes on.
	let { strands = [], active = false, delay = 0 } = $props();
	const COLORS = ['#ffd166', '#F87575', '#21BDC2', '#FFB7C3', '#CACF85'];
	const flat = $derived(strands.flatMap((s) => s.bulbs));
	const total = $derived(flat.length);
</script>

<g aria-hidden="true" class:active>
	{#each strands as s, i (i)}
		<path d={s.d} class="wire" />
	{/each}
	{#each flat as [x, y], i (i)}
		{@const c = COLORS[i % COLORS.length]}
		<g
			class="bulb"
			style:--on={`${Math.round(delay * 1000 + (i / total) * 1100)}ms`}
			style:--tw={`${delay + (i % 7) * 0.13}s`}
		>
			<circle cx={x} cy={y} r="3" fill={c} class="halo" />
			<circle cx={x} cy={y} r="1.05" fill={c} class="core" />
		</g>
	{/each}
</g>

<style>
	.wire {
		fill: none;
		stroke: #2a2a30;
		stroke-width: 0.45;
		opacity: 0.7;
	}
	.halo {
		opacity: 0;
	}
	.core {
		filter: url(#dim-bulb);
	}
	.active .bulb .core {
		animation: on 80ms var(--on) forwards;
	}
	.active .bulb .halo {
		animation:
			glow 80ms var(--on) forwards,
			twinkle 0.9s ease-in-out calc(1.4s + var(--tw)) infinite alternate;
	}
	@keyframes on {
		to {
			filter: none;
		}
	}
	@keyframes glow {
		to {
			opacity: 0.35;
		}
	}
	@keyframes twinkle {
		from {
			opacity: 0.35;
		}
		to {
			opacity: 0.7;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.active .bulb .core,
		.active .bulb .halo {
			animation: none;
			filter: none;
		}
		.active .bulb .halo {
			opacity: 0.4;
		}
	}
</style>
