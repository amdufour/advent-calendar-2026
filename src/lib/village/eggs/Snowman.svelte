<svelte:options namespace="svg" />

<script>
	// A snowman built a little more each day of December (origin: ground at x).
	// day = today's date in December (0 before, 24 from Christmas Eve on).
	let { x, day = 0, size = 1.8 } = $props();

	const has = (d) => day >= d;
	// three balls; sizes grow as more snow is rolled in
	const r1 = $derived(day >= 10 ? 9 : day >= 8 ? 8 : 6.5);
	const r2 = $derived(day >= 13 ? 7 : 6);
	const r3 = 5;
	const y1 = $derived(-r1);
	const y2 = $derived(-2 * r1 - r2 + 2);
	const y3 = $derived(-2 * r1 - 2 * r2 - r3 + 4);
</script>

{#if has(6)}
	<g transform={`translate(${x},0) scale(${size})`} aria-hidden="true">
		<ellipse cx="0" cy="0.4" rx={r1 + 2} ry="1.8" class="shadow" />
		<circle cy={y1} r={r1} class="snow" />
		{#if has(11)}
			{#if has(19)}
				<!-- stick arms -->
				<path
					d={`M${-r2 + 1},${y2}L${-r2 - 8},${y2 - 6}M${-r2 - 5},${y2 - 4}L${-r2 - 7},${y2 - 8}M${r2 - 1},${y2}L${r2 + 8},${y2 - 5}M${r2 + 5},${y2 - 3}L${r2 + 8},${y2 - 1}`}
					class="stick"
				/>
			{/if}
			<circle cy={y2} r={r2} class="snow" />
			{#if has(17)}
				{#each [-2.5, 0.5, 3.5] as b (b)}
					<circle cy={y2 + b} r="0.8" class="coal" />
				{/each}
			{/if}
		{/if}
		{#if has(14)}
			<circle cy={y3} r={r3} class="snow" />
			{#if has(16)}
				<circle cx="-1.8" cy={y3 - 1} r="0.75" class="coal" />
				<circle cx="1.8" cy={y3 - 1} r="0.75" class="coal" />
				{#each [-1.8, -0.6, 0.6, 1.8] as m, i (i)}
					<circle cx={m} cy={y3 + 2 + Math.abs(m) * -0.35} r="0.45" class="coal" />
				{/each}
			{/if}
			{#if has(24)}
				<!-- the carrot nose arrives on Christmas Eve -->
				<path d={`M0,${y3}L6,${y3 + 0.9}L0,${y3 + 1.6}Z`} class="carrot" />
			{/if}
			{#if has(21)}
				<path
					d={`M${-r3},${y3 + r3 - 1.5}Q0,${y3 + r3 + 1} ${r3},${y3 + r3 - 1.5}L${r3},${y3 + r3 + 0.6}Q0,${y3 + r3 + 3} ${-r3},${y3 + r3 + 0.6}Z`}
					class="scarf"
				/>
				<path d={`M${r3 - 2},${y3 + r3}l1.6,6h2.4l-1.4,-6Z`} class="scarf" />
			{/if}
			{#if has(23)}
				<rect x="-5.5" y={y3 - r3 - 1} width="11" height="1.6" rx="0.5" class="hat" />
				<rect x="-3.6" y={y3 - r3 - 7} width="7.2" height="6.4" rx="0.8" class="hat" />
				<rect x="-3.6" y={y3 - r3 - 2.6} width="7.2" height="1.2" class="band" />
			{/if}
		{/if}
	</g>
{/if}

<style>
	.snow {
		fill: #f4f7fb;
		stroke: #d9e2ea;
		stroke-width: 0.6;
	}
	.shadow {
		fill: #000;
		opacity: 0.2;
	}
	.coal {
		fill: #2a2a30;
	}
	.carrot {
		fill: #e6893a;
	}
	.stick {
		fill: none;
		stroke: #5b3a26;
		stroke-width: 1;
		stroke-linecap: round;
	}
	.scarf {
		fill: #f87575;
	}
	.hat {
		fill: #2a2a30;
	}
	.band {
		fill: #d36135;
	}
</style>
