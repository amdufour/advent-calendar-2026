<svelte:options namespace="svg" />

<script>
	// Small village objects for the gaps between houses. Origin is the centre of
	// the object's footprint on the ground; y grows downward (so up is negative).
	/** @type {{ prop: {kind: string, x: number, y: number, scale?: number}, snow?: number, lit?: boolean, pour?: boolean }} */
	let { prop, snow = 0, lit = true, pour = false } = $props();

	// shadow half-widths per object
	const SHADOW = { fountain: 14, cart: 0, lamp: 4, gifts: 9, xmas: 8 };
	const PALETTE = ['#21BDC2', '#F87575', '#FFB7C3', '#E6AA68', '#CACF85', '#D36135'];
	// thickness of snow caps
	const cap = $derived(0.6 + 2.4 * snow);
</script>

<g transform={`translate(${prop.x},${prop.y}) scale(${prop.scale ?? 1})`} aria-hidden="true">
	{#if prop.kind === 'fountain'}
		<!-- stone basin, central column and bowl; the water freezes as snow arrives -->
		<path d="M-12,0V-7Q0,-10 12,-7V0Z" class="stone" />
		<ellipse cx="0" cy="-7" rx="12" ry="2.6" class="stone-light" />
		<ellipse cx="0" cy="-7" rx="9.5" ry="1.7" fill={snow > 0.6 && !pour ? '#e3eef4' : '#7fc4d6'} />
		<rect x="-1.6" y="-15" width="3.2" height="8" class="stone" />
		<ellipse cx="0" cy="-15" rx="4.5" ry="1.4" class="stone-light" />
		{#if pour}
			<!-- easter egg: water pouring (even when frozen) -->
			<path
				d="M0,-16V-23M0,-23Q-5,-26 -9,-8M0,-23Q5,-26 9,-8M0,-16Q-3,-19 -5,-8M0,-16Q3,-19 5,-8"
				class="jet"
			/>
			<circle cx="-8" cy="-8.5" r="0.7" class="drop" />
			<circle cx="8" cy="-8.5" r="0.7" class="drop d2" />
		{:else if snow <= 0.6}
			<path d="M0,-16Q-3,-21 -6,-9M0,-16Q3,-21 6,-9" class="spray" />
		{/if}
		{#if snow > 0}
			<ellipse cx="0" cy={-7.8} rx="12" ry={cap * 0.6} class="snow" />
			<ellipse cx="0" cy={-15.6} rx="4.5" ry={cap * 0.5} class="snow" />
		{/if}
	{:else if prop.kind === 'cart'}
		<!-- wooden hand cart loaded with presents, parked on the road -->
		<g transform={`scale(${prop.dir ?? 1},1)`}>
			<g>
				<ellipse cx="0" cy="0.5" rx="16" ry="2.2" class="shadow" />
				<line x1="12" y1="-9" x2="19" y2="-3" class="wood-line" />
				<rect x="-5" y="-17" width="7" height="6" class="gift" fill={PALETTE[1]} />
				<rect x="2" y="-15" width="6" height="4" class="gift" fill={PALETTE[0]} />
				<rect x="-10" y="-15" width="5" height="4" class="gift" fill={PALETTE[3]} />
				<rect x="-13" y="-11" width="25" height="6" rx="1" class="wood" />
				{#each [-7, 6] as wx (wx)}
					<g>
						<circle cx={wx} cy="-4" r="4" class="wheel" />
						<path d={`M${wx},-7.4V-0.6M${wx - 3.4},-4H${wx + 3.4}`} class="spoke" />
						<circle cx={wx} cy="-4" r="0.9" class="hub" />
					</g>
				{/each}
				{#if snow > 0}
					<ellipse cx="-1" cy={-17.4} rx="5" ry={cap * 0.5} class="snow" />
				{/if}
			</g>
		</g>
	{:else if prop.kind === 'lamp'}
		<!-- street lamp with a warm glow -->
		<circle cx="0" cy="-29" r="11" fill="url(#window-glow)" class="glowing" />
		<rect x="-1" y="-26" width="2" height="26" class="iron" />
		<rect x="-3" y="-1.5" width="6" height="1.5" class="iron" />
		<path d="M-3.5,-26H3.5L2.5,-32H-2.5Z" class="iron" />
		<rect x="-2" y="-31" width="4" height="4" class="flame glowing" />
		{#if snow > 0}
			<ellipse cx="0" cy="-32.3" rx="3.2" ry={cap * 0.4} class="snow" />
		{/if}
	{:else if prop.kind === 'gifts'}
		<!-- a little stack of presents -->
		<rect x="-8" y="-7" width="8" height="7" fill={PALETTE[0]} />
		<rect x="-4.5" y="-7" width="1" height="7" class="ribbon" />
		<rect x="0" y="-5" width="7" height="5" fill={PALETTE[2]} />
		<rect x="3" y="-5" width="1" height="5" class="ribbon" />
		<rect x="-5" y="-11" width="6" height="4" fill={PALETTE[3]} />
		<rect x="-2.5" y="-11" width="1" height="4" class="ribbon" />
		{#if snow > 0}
			<ellipse cx="-2" cy="-11.2" rx="3.5" ry={cap * 0.35} class="snow" />
		{/if}
	{:else if prop.kind === 'xmas'}
		<!-- a decorated little Christmas tree; baubles and star glow once its house opens -->
		<rect x="-1.5" y="-4" width="3" height="4" class="trunk" />
		<path d="M0,-25L-8,-4H8Z" class="needles" />
		<path d="M0,-25L-6,-12H6Z" class="needles-light" />
		{#each [[-3, -8, 0], [3, -10, 1], [-1, -15, 2], [2, -6, 3], [-5, -5, 5], [1, -19, 4]] as [bx, by, ci], i (i)}
			{#if lit}
				<circle cx={bx} cy={by} r="3" fill={PALETTE[ci]} fill-opacity="0.3" class="glowing" />
			{/if}
			<circle cx={bx} cy={by} r="1.3" fill={PALETTE[ci]} class="bauble" class:unlit={!lit} />
		{/each}
		{#if lit}
			<circle cx="0" cy="-26" r="6" fill="#ffd166" fill-opacity="0.3" class="glowing" />
		{/if}
		<path
			d="M0,-29.5L1,-26.8L3.8,-26.8L1.5,-25.2L2.4,-22.6L0,-24.2L-2.4,-22.6L-1.5,-25.2L-3.8,-26.8L-1,-26.8Z"
			class="star"
			class:unlit={!lit}
		/>
		{#if snow > 0}
			<path d={`M-6,-12Q0,${-13 - cap} 6,-12`} class="snow-line" stroke-width={cap * 0.8} />
		{/if}
	{/if}
</g>

<style>
	.stone {
		fill: #646b73;
	}
	.stone-light {
		fill: #8e959d;
	}
	.shadow {
		fill: #000;
		opacity: 0.25;
	}
	.jet {
		fill: none;
		stroke: #a9e2f0;
		stroke-width: 1.1;
		stroke-linecap: round;
		stroke-dasharray: 2 1.6;
		animation: flow 0.45s linear infinite;
	}
	.drop {
		fill: #a9e2f0;
		animation: splash 0.6s ease-out infinite;
	}
	.d2 {
		animation-delay: 0.3s;
	}
	@keyframes flow {
		to {
			stroke-dashoffset: -3.6;
		}
	}
	@keyframes splash {
		from {
			transform: translateY(0);
			opacity: 1;
		}
		to {
			transform: translateY(-3px);
			opacity: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.jet,
		.drop {
			animation: none;
		}
	}
	.spray {
		fill: none;
		stroke: #9fd6e4;
		stroke-width: 0.9;
		opacity: 0.8;
	}
	.wood {
		fill: #8a5a3a;
	}
	.wood-line {
		stroke: #6b452c;
		stroke-width: 2;
		stroke-linecap: round;
	}
	.spoke {
		stroke: #3d2c22;
		stroke-width: 0.6;
	}
	.wheel {
		fill: none;
		stroke: #3d2c22;
		stroke-width: 1.8;
	}
	.hub {
		fill: #3d2c22;
	}
	.gift {
		stroke: rgb(0 0 0 / 0.15);
		stroke-width: 0.5;
	}
	.ribbon {
		fill: #fff;
		opacity: 0.85;
	}
	.iron {
		fill: #2a2a30;
	}
	.flame {
		fill: #ffd98a;
	}
	.trunk {
		fill: #3d2c22;
	}
	.needles {
		fill: #2f7d55;
	}
	.needles-light {
		fill: #3a8f62;
	}
	.bauble {
		stroke: #fff;
		stroke-width: 0.3;
	}
	.star {
		fill: #ffd166;
	}
	.unlit {
		filter: url(#dim-prop);
	}
	.snow {
		fill: #f4f7fb;
	}
	.snow-line {
		fill: none;
		stroke: #f4f7fb;
		stroke-linecap: round;
	}
</style>
