<script>
	// One country: a blue disc for its waters (area ∝ the waters' area within its size group),
	// a wedge for the share protected in the latest year (green if it grew since the first
	// year, grapefruit if it didn't), dashed radii where the share
	// stood in earlier years, and an arrow along the rim from the first year to the latest:
	// green and clockwise when it grew, grapefruit and anticlockwise when it shrank.
	// The country's silhouette sits in the middle; a tick on the rim marks the 30% target.
	// Wavy rings in the water mark every `step` km² (1 million in the largest group), glowing
	// softly: the circle's area is read like a tree's rings.
	import { TARGET } from './data.js';
	import { changeArrow } from './arrow.js';

	/**
	 * @type {{
	 *   country: import('./data.js').Country,
	 *   shape?: {d: string, dots: [number, number][]},
	 *   size: number,
	 *   r: number,
	 *   annotate?: boolean,
	 *   step?: number,
	 *   land?: number
	 * }}
	 */
	// annotate: name the 30% tick (on the first country of each group, and when zoomed in)
	// land: the silhouette's box, as a share of the radius (the world's wide map fills more)
	const { country, shape, size, r, annotate = false, step = 0, land = 1.2 } = $props();
	const uid = $props.id();

	const c = $derived(size / 2);
	const angle = (/** @type {number} */ v) => (Math.min(100, Math.max(0, v)) / 100) * 2 * Math.PI;
	const pt = (/** @type {number} */ a, /** @type {number} */ rad) =>
		`${(c + rad * Math.sin(a)).toFixed(2)},${(c - rad * Math.cos(a)).toFixed(2)}`;

	// the rings: a circle of area k × step sits at r × √(k × step / area); its edge waves
	// gently (about one wave every 7px), each ring a little out of phase with the next
	const rings = $derived.by(() => {
		if (!step || r < 12) return [];
		const out = [];
		for (let k = 1; k * step < country.area; k++) {
			const R0 = r * Math.sqrt((k * step) / country.area);
			// skip rings that would sit on the rim, as a share of the radius so the grid and
			// the zoomed card show the same rings
			if (R0 > r * 0.985 || R0 < 3) continue;
			const waves = Math.max(6, Math.round((2 * Math.PI * R0) / 12));
			const amp = 0.55 + r * 0.004;
			const n = waves * 8;
			let d = '';
			for (let i = 0; i <= n; i++) {
				const a = (i / n) * 2 * Math.PI;
				const rr = R0 + amp * Math.sin(waves * a + k * 1.3);
				d += `${i ? 'L' : 'M'}${(c + rr * Math.sin(a)).toFixed(2)},${(c - rr * Math.cos(a)).toFixed(2)}`;
			}
			out.push({ k, d: d + 'Z' });
		}
		return out;
	});

	const value = $derived(country.last[1]);
	const wedge = $derived.by(() => {
		const a = angle(value);
		if (a <= 0 || a >= 2 * Math.PI) return null;
		return `M${c},${c}L${pt(0, r)}A${r},${r} 0 ${a > Math.PI ? 1 : 0} 1 ${pt(a, r)}Z`;
	});

	// earlier years' shares, once each, the first year's drawn stronger
	const history = $derived.by(() => {
		const seen = [value.toFixed(1)]; // a plain list: built once per render
		const out = [];
		for (const [year, v] of country.series.slice(0, -1)) {
			const k = v.toFixed(1);
			if (seen.includes(k)) continue;
			seen.push(k);
			out.push({ year, a: angle(v), first: year === country.first[0] });
		}
		return out;
	});

	// the change arrow, a little away from the rim; its head grows a little with the circle
	// (the head's shape is in arrow.js)
	const ARROW_GAP = 6.5;
	const arrow = $derived.by(() => {
		if (country.trend === 'stable') return null;
		const a = changeArrow({
			cx: c,
			cy: c,
			R: r + ARROW_GAP,
			a0: angle(country.first[1]),
			a1: angle(value),
			head: 6.5 + r * 0.02
		});
		return { line: a.line, tri: a.head, up: a.up };
	});

	// the silhouette fills a square `land` × r wide in the middle of the disc
	const s = $derived((land * r) / 100);
	const ox = $derived(c - (land / 2) * r);
	// the land's inset shadow, in px on screen: blur, and how far right and down it falls
	// (light from the top left, so it lines the shape's top and left edges)
	const INSET_BLUR = 2.5;
	const INSET_DX = 1.5;
	const INSET_DY = 3.5;

	// the "30% target" label follows the rim outside the disc, centred on the tick, beyond
	// the change arrow; the arc runs anticlockwise so the text reads upright
	const ta = angle(TARGET);
	const labelArc = $derived.by(() => {
		const R = r + 18; // beyond the arrow
		return `M${pt(ta + 0.8, R)}A${R},${R} 0 0 0 ${pt(ta - 0.8, R)}`;
	});
</script>

<svg
	width={size}
	height={size}
	viewBox="0 0 {size} {size}"
	aria-hidden="true"
	class="block overflow-visible"
>
	<!-- depth: lighter near the coast in the middle, darker towards the open sea at the rim;
	     laid over water, slices and waves alike (stops in the .depth-* styles) -->
	<defs>
		<radialGradient id="{uid}-depth" cx="0.5" cy="0.5" r="0.5">
			<stop offset="0" class="depth-centre" />
			<stop offset="0.55" class="depth-mid" />
			<stop offset="1" class="depth-rim" />
		</radialGradient>
		<!-- the waves' glow stays inside the water -->
		<clipPath id="{uid}-disc"><circle cx={c} cy={c} {r} /></clipPath>
		<!-- a soft inset shadow on the land, as if lit from above: the shape's inverse, blurred,
		     nudged down and kept inside the shape. In the silhouette's own units (scaled by s),
		     so sizes are divided by s to stay the same on screen -->
		<filter id="{uid}-inset" x="-20%" y="-20%" width="140%" height="140%">
			<feComponentTransfer in="SourceAlpha">
				<feFuncA type="table" tableValues="1 0" />
			</feComponentTransfer>
			<feGaussianBlur stdDeviation={INSET_BLUR / s} />
			<feOffset dx={INSET_DX / s} dy={INSET_DY / s} result="shade" />
			<feFlood class="inset-colour" />
			<feComposite in2="shade" operator="in" />
			<feComposite in2="SourceAlpha" operator="in" />
			<feMerge>
				<feMergeNode in="SourceGraphic" />
				<feMergeNode />
			</feMerge>
		</filter>
	</defs>
	<circle cx={c} cy={c} {r} class="water" />
	{#if value >= 100}
		<circle cx={c} cy={c} {r} class="protected" class:worse={country.trend !== 'up'} />
	{:else if wedge}
		<path d={wedge} class="protected" class:worse={country.trend !== 'up'} />
	{/if}
	<!-- the rings run over the slice too: the water goes on under the protection. Over the
	     slice they're drawn again, clipped to it, in the water's blue so they read on the
	     light green and red -->
	{#if rings.length}
		<g class="rings" clip-path="url(#{uid}-disc)">
			{#each rings as ring (ring.k)}<path d={ring.d} />{/each}
		</g>
		{#if value >= 100 || wedge}
			<clipPath id="{uid}-slice">
				{#if value >= 100}<circle cx={c} cy={c} {r} />{:else}<path d={wedge} />{/if}
			</clipPath>
			<g class="rings on-slice" clip-path="url(#{uid}-slice)">
				{#each rings as ring (ring.k)}<path d={ring.d} />{/each}
			</g>
		{/if}
	{/if}
	<circle cx={c} cy={c} {r} fill="url(#{uid}-depth)" class="depth" />
	{#each history as h (h.year)}
		<line
			x1={c}
			y1={c}
			x2={c + r * Math.sin(h.a)}
			y2={c - r * Math.cos(h.a)}
			class="past"
			class:first={h.first}
		/>
	{/each}
	{#if shape && r >= 9}
		<g transform="translate({ox} {ox}) scale({s})" class="land-shadow">
			<path
				d={shape.d}
				class="land"
				vector-effect="non-scaling-stroke"
				filter="url(#{uid}-inset)"
			/>
		</g>
		{#each shape.dots as [x, y], i (i)}
			<circle cx={ox + x * s} cy={ox + y * s} r={Math.max(0.6, 0.6 * s)} class="land dot" />
		{/each}
	{/if}
	<line
		x1={c + (r - 4) * Math.sin(angle(TARGET))}
		y1={c - (r - 4) * Math.cos(angle(TARGET))}
		x2={c + (r + (annotate ? 5 : 1)) * Math.sin(angle(TARGET))}
		y2={c - (r + (annotate ? 5 : 1)) * Math.cos(angle(TARGET))}
		class="target"
	/>
	{#if annotate}
		<path id="{uid}-t" d={labelArc} fill="none" />
		<text class="target-label"
			><textPath href="#{uid}-t" startOffset="50%" text-anchor="middle">30% target</textPath></text
		>
	{/if}
	{#if arrow}
		<g class={arrow.up ? 'up' : 'down'}>
			{#if arrow.line}<path d={arrow.line} class="arc" />{/if}
			<path d={arrow.tri} class="head" />
		</g>
	{/if}
</svg>

<style>
	.water {
		fill: var(--water);
	}
	.protected {
		fill: var(--color-pistachio);
	}
	.protected.worse {
		fill: var(--color-grapefruit);
	}
	.target-label {
		fill: var(--ink);
		stroke: var(--gap);
		stroke-width: 2.5px;
		stroke-linejoin: round;
		paint-order: stroke;
		font-family: var(--font-secondary);
		font-size: 10px;
	}
	.past {
		stroke: var(--ink);
		stroke-width: 0.8;
		stroke-dasharray: 2 1.5;
		opacity: 0.45;
	}
	.past.first {
		opacity: 0.9;
	}
	.depth {
		pointer-events: none;
	}
	.depth-centre {
		stop-color: #fff;
		stop-opacity: 0.12;
	}
	.depth-mid {
		stop-color: #fff;
		stop-opacity: 0;
	}
	.depth-rim {
		stop-color: #08142a;
		stop-opacity: 0.5;
	}
	.rings {
		fill: none;
		stroke: rgb(160 205 240 / 0.5);
		stroke-width: 1.4;
		filter: drop-shadow(0 0 3px rgb(160 205 240 / 0.9));
	}
	.rings.on-slice {
		stroke: var(--water);
		stroke-opacity: 0.75;
		stroke-width: 1;
		filter: drop-shadow(0 0 3px rgb(58 109 153 / 0.9)); /* the water blue, glowing */
	}
	/* a dark edge under the cream, so the land reads on the green and red slices too */
	.land {
		fill: var(--ink);
		stroke: var(--gap);
		stroke-width: 1.3px;
		stroke-linejoin: round;
		paint-order: stroke;
	}
	/* the soft shadow around the land (on its group: the path's own filter is the inset) */
	.land-shadow {
		filter: drop-shadow(0 0 1.5px rgb(5 28 28 / 0.6));
	}
	/* the inset shadow's colour and strength */
	.inset-colour {
		flood-color: #0f1f38;
		flood-opacity: 0.55;
	}
	/* islands too small to outline: no edge, or they turn into dark specks */
	.land.dot {
		stroke: none;
		filter: none;
	}
	.target {
		stroke: var(--ink);
		stroke-width: 1.5;
	}
	.arc {
		fill: none;
		stroke-width: 1.75;
		stroke-linecap: round;
	}
	.up .arc {
		stroke: var(--color-pistachio);
	}
	/* a thin stroke in the same colour rounds the head's corners */
	.head {
		stroke-width: 1;
		stroke-linejoin: round;
	}
	.up .head {
		fill: var(--color-pistachio);
		stroke: var(--color-pistachio);
	}
	.down .arc {
		stroke: var(--color-grapefruit);
	}
	.down .head {
		fill: var(--color-grapefruit);
		stroke: var(--color-grapefruit);
	}
</style>
