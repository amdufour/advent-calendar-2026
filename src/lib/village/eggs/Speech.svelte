<svelte:options namespace="svg" />

<script>
	// A speech bubble sized to its text. Its tail tip is at (0, 0) and the
	// bubble sits above it, centred `shift` units to the side of the tail.
	let { lines, shift = 0 } = $props();

	const PAD_X = 4; // space between the text and the bubble's sides
	const LINE = 8.2; // line height
	const H = $derived(lines.length * LINE + 4.4); // box height
	const TAIL = 4; // gap from the box to the tail tip

	/** @type {SVGGElement | undefined} */
	let textEl = $state();
	let measured = $state(0);
	// a first guess until the text can be measured (e.g. on the server)
	const textW = $derived(measured || Math.max(...lines.map((l) => l.length)) * 3.8);
	$effect(() => {
		if (!textEl) return;
		const measure = () => {
			const w = textEl?.getBBox().width;
			if (w) measured = w;
		};
		measure();
		document.fonts?.ready.then(measure); // re-measure once the web font is in
	});

	const box = $derived.by(() => {
		const half = textW / 2 + PAD_X;
		const r = 3;
		const [x0, x1, y0, y1] = [shift - half, shift + half, -TAIL - H, -TAIL];
		// keep the tail within the box's straight bottom edge
		const t = Math.min(Math.max(0, x0 + r + 1), x1 - r - 3);
		return `M${x0 + r},${y0}H${x1 - r}Q${x1},${y0} ${x1},${y0 + r}V${y1 - r}Q${x1},${y1} ${x1 - r},${y1}H${t + 3}L0,0L${t - 1},${y1}H${x0 + r}Q${x0},${y1} ${x0},${y1 - r}V${y0 + r}Q${x0},${y0} ${x0 + r},${y0}Z`;
	});
</script>

<path d={box} class="speech" />
<g bind:this={textEl}>
	{#each lines as line, i (i)}
		<text x={shift} y={-TAIL - H + 8 + i * LINE} text-anchor="middle" class="txt">{line}</text>
	{/each}
</g>

<style>
	.speech {
		fill: #fffbf3;
		stroke: rgb(0 0 0 / 0.15);
		stroke-width: 0.5;
	}
	.txt {
		font-family: var(--font-secondary);
		font-size: 6.5px;
		font-weight: 700;
		fill: #0f1f38;
	}
</style>
