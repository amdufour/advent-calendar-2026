<script>
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { DOORS, isUnlocked, isToday, resolveToday, seasonProgress } from '#lib/data/doors.js';
	import { THEME_COLORS } from './encoding.js';
	import { PROFILES, profileFor, stackHouses, plantForest, toScene } from './layout.js';
	import House from './House.svelte';
	import Weather from './Weather.svelte';
	import Tree from './Tree.svelte';
	import Prop from './Prop.svelte';
	import { buildScenery } from './scenery.js';

	let { lang = 'en' } = $props();

	let width = $state(0);
	/** @type {Date | null} — set on the client so SSR and visitor timezone never disagree */
	let mounted = $state(false);
	onMount(() => (mounted = true));
	const today = $derived(mounted ? resolveToday(page.url) : null);
	// 0 on Dec 1 (rain) → 1 on Dec 24 (snow)
	const progress = $derived(today ? seasonProgress(today) : 0);

	const profile = $derived(profileFor(width));
	const scene = $derived(toScene(stackHouses(DOORS, PROFILES[profile])));
	const scenery = $derived(buildScenery(scene));
	// the tree on house 23's roof stands at the end away from 24's door (24 sits on 23)
	const roofTreeAt = $derived.by(() => {
		const h23 = scene.houses.find((h) => h.d.day === 23);
		const h24 = scene.houses.find((h) => h.d.day === 24);
		return h24.sx + h24.w / 2 < h23.sx + h23.w / 2 ? 0.82 : 0.18;
	});

	// has the door for this day opened yet?
	const opened = (day) => (today ? isUnlocked(DOORS[day - 1], today) : false);

	const drawOrder = $derived(
		[
			...scene.houses.map((h) => ({ key: `h${h.d.day}`, base: h.base, z: h.z, house: h })),
			...scenery.carts.map((c, i) => ({ key: `c${i}`, base: c.base, z: 0, cart: c }))
		].sort((a, b) => b.base - a.base || a.z - b.z)
	);

	// hillside colours: night sage, turning snowy as December goes on
	const snow = $derived(Math.min(1, Math.max(0, (progress - 0.2) / 0.8)));
	const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`;
	const hill = $derived(mix([96, 110, 98], [178, 192, 202], snow));
	// paths and ledges whiten as snow settles
	const pathColor = $derived(mix([216, 200, 164], [234, 239, 244], snow * 0.9));
	const LIGHTS = ['#ffd166', '#F87575', '#21BDC2', '#FFB7C3'];
	// bulbs along a sagging string: points on a quadratic curve
	function bulbs(l) {
		const n = Math.max(3, Math.round((l.x1 - l.x0) / 7));
		return Array.from({ length: n }, (_, i) => {
			const t = (i + 0.5) / n;
			return [l.x0 + (l.x1 - l.x0) * t, l.y + 2 * l.sag * t * (1 - t) * 2 + 1.6];
		});
	}

	// Forest along the bottom of the screen, drawn at the same scale as the houses
	// and spanning the full window width (viewBox in scene units).
	let stageW = $state(0);
	let viewportW = $state(0);
	const scale = $derived(stageW ? stageW / scene.width : 1);
	const forestH = 140;
	const forest = $derived.by(() => {
		const wu = viewportW / scale;
		const from = scene.width / 2 - wu / 2;
		return { from, wu, trees: plantForest(scene, from, from + wu) };
	});

	const themes = Object.entries(THEME_COLORS);
</script>

<svelte:window bind:innerWidth={viewportW} />
<Weather {progress} />

<div class="village" bind:clientWidth={width}>
	{#if width}
		<ul class="legend" aria-label="Colour key">
			{#each themes as [name, c] (name)}
				<li><span class="dot" style:background={c}></span>{name}</li>
			{/each}
		</ul>
		<div
			class="stage"
			bind:clientWidth={stageW}
			style:--aspect={scene.width / scene.height}
			class:fit={profile !== 'phone'}
		>
			<svg
				viewBox={`0 0 ${scene.width} ${scene.height}`}
				role="group"
				aria-label="Advent calendar: 24 houses stacked on a hillside, one per day"
			>
				<defs>
					<radialGradient id="window-glow">
						<stop offset="0" stop-color="#fbe0b8" stop-opacity="0.85" />
						<stop offset="0.45" stop-color="#e6aa68" stop-opacity="0.4" />
						<stop offset="1" stop-color="#e6aa68" stop-opacity="0" />
					</radialGradient>
					<pattern id="tex-courses" width="10" height="7" patternUnits="userSpaceOnUse">
						<path d="M0,6.5H10M5,0V3.5" stroke="#000" stroke-opacity="0.09" stroke-width="0.8" />
					</pattern>
					<pattern id="tex-dots" width="5" height="5" patternUnits="userSpaceOnUse">
						<circle cx="2.5" cy="2.5" r="0.7" fill="#000" fill-opacity="0.13" />
					</pattern>
					<pattern
						id="tex-hatch"
						width="5"
						height="5"
						patternUnits="userSpaceOnUse"
						patternTransform="rotate(45)"
					>
						<path d="M0,0V5" stroke="#000" stroke-opacity="0.09" stroke-width="0.8" />
					</pattern>
					<pattern id="tex-stipple" width="12" height="12" patternUnits="userSpaceOnUse">
						<g fill="#000" fill-opacity="0.13">
							<circle cx="1.5" cy="2" r="0.6" /><circle cx="7" cy="1" r="0.5" />
							<circle cx="10" cy="6" r="0.7" /><circle cx="4" cy="7.5" r="0.5" />
							<circle cx="8.5" cy="10.5" r="0.6" /><circle cx="2" cy="11" r="0.4" />
						</g>
					</pattern>
					<pattern id="slats" width="4" height="2.4" patternUnits="userSpaceOnUse">
						<path d="M0,2H4" stroke="#000" stroke-opacity="0.25" stroke-width="0.6" />
					</pattern>
				</defs>

				<!-- retaining walls under each house -->
				{#each scene.houses as h (h.d.door)}
					<rect
						x={h.sx}
						y={h.sy}
						width={h.w}
						height={scene.groundY - h.sy}
						class="rock"
						fill={hill}
					/>
				{/each}

				<!-- footpath between neighbouring doors -->
				<path d={scenery.walk} class="path" stroke={pathColor} />

				<!-- snow settling on the flat ground between houses -->
				{#if snow > 0}
					{#each scenery.ledges as l, i (i)}
						<rect
							x={l.x0 - 1}
							y={l.y - 1 - 4 * snow}
							width={l.x1 - l.x0 + 2}
							height={2 + 4 * snow}
							rx={1 + 2 * snow}
							class="ground-snow"
						/>
					{/each}
				{/if}

				<!-- trees and village objects in the gaps between houses -->
				{#each scenery.props as p, i (i)}
					{#if p.kind === 'tree'}
						<Tree tree={{ ...p, sx: p.x, sy: p.y }} {progress} />
					{:else}
						<Prop prop={p} {snow} lit={p.day ? opened(p.day) : true} />
					{/if}
				{/each}

				<!-- strings of Christmas lights across the wider gaps -->
				{#each scenery.lights as l, i (i)}
					<path
						d={`M${l.x0},${l.y}Q${(l.x0 + l.x1) / 2},${l.y + l.sag * 2} ${l.x1},${l.y}`}
						class="wire"
					/>
					{#each bulbs(l) as [bx, by], j (j)}
						<circle cx={bx} cy={by} r="3.2" fill={LIGHTS[j % LIGHTS.length]} opacity="0.25" />
						<circle cx={bx} cy={by} r="1.5" fill={LIGHTS[j % LIGHTS.length]} />
					{/each}
				{/each}

				<!-- the higher a house sits on the hill, the further back it is drawn; carts
				     on the roads slot in just in front of the houses their road links -->
				{#each drawOrder as item (item.key)}
					{#if item.cart}
						<Prop prop={item.cart} {snow} />
					{:else}
						{@const h = item.house}
						<House
							house={h}
							{snow}
							decor={scenery.doorDecor[h.d.day]}
							roofTree={h.d.day === 23 ? roofTreeAt : null}
							unlocked={today ? isUnlocked(h.d, today) : false}
							today={today ? isToday(h.d, today) : false}
							href={resolve('/[lang]/day/[door]', { lang, door: String(h.d.day) })}
						/>
					{/if}
				{/each}
			</svg>
		</div>

		{#if stageW && viewportW}
			<!-- full-width strip of trees in the free space beside the waterfront row -->
			<svg
				class="forest"
				viewBox={`${forest.from} ${-forestH} ${forest.wu} ${forestH}`}
				style:height={`${forestH * scale}px`}
				aria-hidden="true"
			>
				{#each forest.trees as t, i (i)}
					<Tree tree={{ ...t, sx: t.x, sy: -t.base }} {progress} />
				{/each}
				<!-- snow settling on the ground -->
				{#if progress > 0.2}
					<rect
						x={forest.from}
						y={-6 * ((progress - 0.2) / 0.8)}
						width={forest.wu}
						height={6 * ((progress - 0.2) / 0.8)}
						class="ground-snow"
					/>
				{/if}
			</svg>
		{/if}
	{/if}
</div>

<style>
	/* fill the screen so the first row sits on the bottom edge */
	.village {
		position: relative;
		width: 100%;
		min-height: calc(100svh - 24px); /* minus main top padding */
		display: flex;
		flex-direction: column;
	}
	.stage {
		position: relative;
		width: 100%;
		margin: auto auto 0;
	}
	/* on tablet/desktop, fit the whole hill in the viewport */
	.stage.fit {
		max-width: min(1200px, calc((100svh - 70px) * var(--aspect)));
	}
	svg {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}
	.forest {
		position: absolute;
		bottom: 0;
		left: 50%;
		width: 100vw;
		transform: translateX(-50%);
		pointer-events: none;
	}
	.ground-snow {
		fill: #f4f7fb;
	}
	.wire {
		fill: none;
		stroke: #2a2a30;
		stroke-width: 0.6;
	}
	.path {
		fill: none;
		stroke-width: 9;
		stroke-linejoin: round;
		stroke-linecap: round;
	}
	.rock {
		stroke: rgb(0 0 0 / 0.12);
		stroke-width: 1;
	}

	.dot {
		display: inline-block;
		width: 10px;
		height: 10px;
		border-radius: 50%;
		border: 1px solid rgb(0 0 0 / 0.15);
	}

	.legend {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 6px 16px;
		margin: 0 0 16px;
		padding: 0;
		list-style: none;
		font-family: var(--font-secondary);
		font-size: 12px;
		color: #f3efe6;
	}
	.legend li {
		display: flex;
		align-items: center;
		gap: 6px;
	}
</style>
