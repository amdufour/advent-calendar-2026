<script>
	// The "Not yet!" old lady from the village, at the door of a little house in
	// the door's theme colour. Her 4.2s scene replays every few seconds, or on click.
	// With reduced motion she just stands in the open door (NotYet handles that).
	import { onMount } from 'svelte';
	import NotYet from '#lib/village/eggs/NotYet.svelte';

	/** @type {{ color: string, day: number }} */
	const { color, day } = $props();

	const REPLAY_MS = 6000;
	let run = $state(0);
	/** @type {ReturnType<typeof setInterval> | undefined} */
	let timer;

	function start() {
		clearInterval(timer);
		timer = setInterval(() => run++, REPLAY_MS);
	}

	function replay() {
		run++;
		start();
	}

	onMount(() => {
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		start();
		return () => clearInterval(timer);
	});
</script>

<button type="button" class="block w-72 max-w-full" onclick={replay} aria-label="Knock again">
	<svg
		viewBox="-34 -66 90 70"
		class="block w-full overflow-visible"
		role="img"
		aria-label="An old lady at the door of a house, shaking her cane: not yet!"
	>
		<!-- roof, wall, door number -->
		<path d="M-27,-40L0,-60L27,-40Z" fill="#9b3d1b" />
		<rect x="-23" y="-40" width="46" height="40" fill={color} />
		<rect x="18" y="-40" width="5" height="40" fill="#000" opacity="0.07" />
		<text x="-16" y="-31" class="num">{day}</text>
		<!-- ground -->
		<path d="M-32,0H32" stroke="#f3efe6" stroke-opacity="0.35" stroke-width="0.6" />
		{#key run}<NotYet />{/key}
	</svg>
</button>

<style>
	.num {
		font-family: var(--font-secondary);
		font-size: 6px;
		font-weight: 700;
		fill: #fff;
		text-anchor: middle;
	}
</style>
