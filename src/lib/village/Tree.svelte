<svelte:options namespace="svg" />

<script>
	// An evergreen that starts out sad in the December rain (drooping, leaning,
	// dull) and perks up as snow settles on it towards Christmas.
	/** @type {{ tree: {sx:number, sy:number, h:number, w:number, flip:boolean, shade?:number}, progress: number }} */
	let { tree, progress = 0 } = $props();

	const clamp = (v) => Math.min(1, Math.max(0, v));
	// snow starts settling about a week in and is full by the 24th
	const snow = $derived(clamp((progress - 0.2) / 0.8));
	// sadness fades as the snow arrives
	const sad = $derived(1 - snow);

	const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
	const rgb = (c) => `rgb(${c.join(',')})`;
	const needles = $derived(rgb(mix([74, 84, 76], [38, 104, 78], snow)));
	const needlesDark = $derived(rgb(mix([58, 66, 60], [28, 82, 62], snow)));

	const trunkH = $derived(tree.h * 0.12);
	const TIERS = 3;

	// tiers from bottom (0) to top; each overlaps the one below
	const tiers = $derived(
		Array.from({ length: TIERS }, (_, i) => {
			const base = -trunkH - i * tree.h * 0.24;
			const th = tree.h * (0.42 - i * 0.04);
			const half = (tree.w / 2) * (1 - i * 0.24);
			const droop = 2 + sad * 7; // branch tips hang lower when sad
			return { base, th, half, droop, top: base - th };
		})
	);

	function tierPath({ base, th, half, droop, top }) {
		// concave sides, tips drooping below the base line, bottom edge curving up
		return `M0,${top}
			Q${-half * 0.35},${base - th * 0.35} ${-half},${base + droop}
			Q${-half * 0.5},${base - 3} 0,${base - 1}
			Q${half * 0.5},${base - 3} ${half},${base + droop}
			Q${half * 0.35},${base - th * 0.35} 0,${top}Z`;
	}

	function snowPath({ th, half, top }) {
		// cap from the tip down a fraction of the tier, with a scalloped edge
		const f = 0.3 + 0.45 * snow;
		const y = top + th * f;
		const x = half * f * 0.9;
		return `M0,${top - 1}
			Q${-x * 0.3},${top + th * f * 0.4} ${-x},${y}
			Q${-x * 0.66},${y + 4} ${-x * 0.33},${y}
			Q0,${y + 5} ${x * 0.33},${y}
			Q${x * 0.66},${y + 4} ${x},${y}
			Q${x * 0.3},${top + th * f * 0.4} 0,${top - 1}Z`;
	}

	// lean a little when sad, stand straight when snowy
	const lean = $derived((tree.flip ? 1 : -1) * 7 * sad);
</script>

<g
	transform={`translate(${tree.sx},${tree.sy})`}
	class="tree"
	aria-hidden="true"
	style:filter={tree.shade && tree.shade < 1 ? `brightness(${tree.shade}) saturate(0.8)` : null}
>
	<!-- soft contact shadow -->
	<ellipse cx="0" cy="0.5" rx={tree.w * 0.42} ry="2.2" fill="#000" opacity="0.22" />
	<g transform={`rotate(${lean})`}>
		<rect x="-3.5" y={-trunkH - 2} width="7" height={trunkH + 2} rx="1.5" class="trunk" />
		{#each tiers as t, i (i)}
			<path d={tierPath(t)} fill={i % 2 ? needlesDark : needles} />
			{#if snow > 0}
				<path d={snowPath(t)} class="snow" opacity={0.35 + 0.65 * snow} />
			{/if}
		{/each}
	</g>
	{#if snow > 0}
		<!-- drift around the foot of the tree -->
		<ellipse cx="0" cy="0" rx={(tree.w / 2) * (0.5 + 0.7 * snow)} ry={2 + 4 * snow} class="snow" />
	{/if}
</g>

<style>
	.trunk {
		fill: #3d2c22;
	}
	.snow {
		fill: #f4f7fb;
	}
	.tree path,
	.tree ellipse {
		transition:
			fill 600ms ease,
			opacity 600ms ease;
	}
</style>
