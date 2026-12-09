<script>
	// Marine gene patents as a strand of DNA: 100 rungs, one per 1% of the patented sequences
	// from marine life (Blasiak et al. 2018). 47 belong to one company, BASF (Germany); 51 to the
	// rest of the 10 countries that hold 98%; 2 to the rest of the world. It turns while its
	// step is on screen.
	/** @type {{ width: number, active?: boolean }} */
	let { width, active = false } = $props();
	const uid = $props.id();

	const GROUPS = [
		{ n: 47, color: 'var(--color-teal)', name: 'BASF, one German company', value: '47%' },
		{
			n: 51,
			color: 'var(--color-cream)',
			name: 'The rest of the top 10 countries, led by Germany, the US and Japan',
			value: '51%'
		},
		{ n: 2, color: 'var(--color-grapefruit)', name: 'Rest of the world', value: '2%' }
	];
	const rungs = GROUPS.flatMap((g, gi) => Array.from({ length: g.n }, () => gi));

	const M = 6;
	const step = $derived((width - 2 * M) / 100);
	// half the strand's height: tall on desktop, where the strand has the whole width
	const A = $derived(width >= 900 ? 70 : 26);
	const mid = $derived(A + 30); // room above for the smallest group's label
	const height = $derived(mid + A + (width < 480 ? 104 : 84));
	// where each group starts and ends along the strand
	const spans = $derived.by(() => {
		let at = 0;
		return GROUPS.map((g) => {
			const x0 = M + at * step;
			at += g.n;
			return { ...g, x0, x1: M + at * step };
		});
	});
</script>

<svg {width} {height} class="block" class:active role="img" aria-labelledby={`${uid}-desc`}>
	<desc id={`${uid}-desc`}>
		Patented gene sequences from marine life: {GROUPS.map((g) => `${g.name}, ${g.value}`).join(
			'; '
		)}.
	</desc>
	{#each rungs as g, i (i)}
		<g transform={`translate(${M + (i + 0.5) * step},${mid})`}>
			<g class="twist" style:--d={`${-i * 0.09}s`} style:--s={Math.cos(i * 0.45)}>
				<line y1={-A} y2={A} stroke={GROUPS[g].color} stroke-width={Math.max(1.2, step * 0.5)} />
				<circle cy={-A} r={A > 40 ? 2.8 : 2} class="bead" />
				<circle cy={A} r={A > 40 ? 2.8 : 2} class="bead" />
			</g>
		</g>
	{/each}

	<!-- each group: a bracket under its rungs, its share and name; the smallest (2%) is too
	     narrow for that: its label sits above the strand's end, right-aligned -->
	{#each spans as s, i (s.name)}
		{#if i < spans.length - 1}
			{@const y = mid + A + 12}
			<path d={`M${s.x0 + 1},${y} v4 H${s.x1 - 1} v-4`} class="bracket" />
			<text x={s.x0 + 1} y={y + 22} class="value">{s.value}</text>
			<foreignObject x={s.x0} y={y + 28} width={Math.max(60, s.x1 - s.x0 - 8)} height="60">
				<p class="name">{s.name}</p>
			</foreignObject>
		{:else}
			<path d={`M${s.x0 + 1},${mid - A - 8} v-4 H${s.x1 - 1} v4`} class="bracket" />
			<text x={s.x1 - 1} y={mid - A - 18} text-anchor="end" class="name-svg">
				{s.name}
				<tspan class="value" dx="6">{s.value}</tspan>
			</text>
		{/if}
	{/each}
</svg>

<style>
	.bead {
		fill: var(--ink);
		opacity: 0.85;
	}
	.twist {
		transform: scaleY(var(--s));
	}
	@media (prefers-reduced-motion: no-preference) {
		.active .twist {
			animation: twist 2.4s ease-in-out var(--d) infinite alternate;
		}
	}
	@keyframes twist {
		from {
			transform: scaleY(1);
		}
		to {
			transform: scaleY(-1);
		}
	}
	.bracket {
		fill: none;
		stroke: var(--ink-soft);
		stroke-width: 1;
	}
	.value {
		fill: var(--ink);
		font-family: var(--font-secondary);
		font-size: 18px;
		font-weight: 600;
	}
	.name {
		margin: 0;
		font-size: 12px;
		line-height: 1.3;
		color: var(--ink-soft);
	}
	.name-svg {
		fill: var(--ink-soft);
		font-size: 12px;
	}
</style>
