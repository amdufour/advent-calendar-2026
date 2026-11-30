<script>
	// "How to read a house": a button that opens a panel explaining each
	// feature of a house, with small houses drawn to show every variant.
	import { THEME_COLORS, SCOPE_WIDTH, ROOF, G } from './encoding.js';
	import { onMount } from 'svelte';
	import { page } from '$app/state';

	/** @type {HTMLDialogElement} */
	let dialog;
	// dev-only: ?legend opens the panel straight away (for screenshots)
	onMount(() => {
		if (import.meta.env.DEV && page.url.searchParams.has('legend')) dialog.showModal();
	});

	const NEUTRAL = '#e9dfcf';
	const WIN = { square: [12, 13], tall: [11, 19], arched: [12, 19], round: [14, 14] };
	const K = 0.36; // px per house unit

	// a small house; anything not given takes a plain, neutral default
	const base = {
		w: 82,
		floors: 2,
		roof: 'flat',
		color: NEUTRAL,
		win: 'square',
		tex: null,
		boxes: 0
	};

	const ROWS = [
		{
			name: 'Colour',
			what: 'Theme',
			items: Object.entries(THEME_COLORS).map(([label, color]) => ({ label, h: { color } }))
		},
		{
			name: 'Width',
			what: 'Reach of the news',
			items: Object.entries(SCOPE_WIDTH)
				.reverse()
				.map(([label, w]) => ({ label, h: { w } }))
		},
		{
			name: 'Height',
			what: 'How far back the data goes',
			items: [
				{ label: 'Since 2015', h: { floors: 1 } },
				{ label: '2000–2014', h: { floors: 2 } },
				{ label: 'Before 2000', h: { floors: 3 } }
			]
		},
		{
			name: 'Roof',
			what: 'Kind of win',
			items: [
				{ label: 'Record or first', h: { roof: 'pointy' } },
				{ label: 'Improving trend', h: { roof: 'flat' } },
				{ label: 'Law or treaty', h: { roof: 'arch' } }
			]
		},
		{
			name: 'Windows',
			what: 'What is measured',
			items: [
				{ label: 'Count', h: { win: 'square' } },
				{ label: 'Amount', h: { win: 'tall' } },
				{ label: 'Share', h: { win: 'arched' } },
				{ label: 'Legal status', h: { win: 'round' } }
			]
		},
		{
			name: 'Walls',
			what: 'How we know',
			items: [
				{ label: 'Direct count', h: { tex: null } },
				{ label: 'Official record', h: { tex: 'courses' } },
				{ label: 'Satellite', h: { tex: 'dots' } },
				{ label: 'Survey', h: { tex: 'hatch' } },
				{ label: 'Modelled estimate', h: { tex: 'stipple' } }
			]
		},
		{
			name: 'Flower boxes',
			what: 'Size of the change',
			items: [
				{ label: 'Small (under 15%)', h: { boxes: 1 } },
				{ label: 'Medium (15–40%)', h: { boxes: 2 } },
				{ label: 'Large (40% or more)', h: { boxes: 3 } }
			]
		}
	];

	function geo(opts) {
		const o = { ...base, ...opts };
		const wallH = G.ground + o.floors * G.floor;
		const roofH = ROOF[Object.keys(ROOF).find((k) => ROOF[k].shape === o.roof)].h;
		const per = o.w >= 90 ? 3 : 2;
		const cols = Array.from({ length: per }, (_, k) => (o.w * (k + 1)) / (per + 1));
		const rows = Array.from({ length: o.floors }, (_, i) => -(G.ground + (i + 0.5) * G.floor));
		return { ...o, wallH, roofH, cols, rows, H: wallH + roofH };
	}

	function roofPath(g) {
		const top = -g.wallH;
		if (g.roof === 'pointy') return `M-4,${top}L${g.w / 2},${top - g.roofH}L${g.w + 4},${top}Z`;
		if (g.roof === 'arch') return `M0,${top}A${g.w / 2},${g.roofH} 0 0,1 ${g.w},${top}Z`;
		return `M0,${top}h${g.w}v${-g.roofH}h${-g.w}Z`;
	}

	function windowPath(s, cx, cy) {
		const [ww, wh] = WIN[s];
		const x = cx - ww / 2;
		const y = cy - wh / 2;
		if (s === 'round') {
			const r = ww / 2;
			return `M${cx - r},${cy}a${r},${r} 0 1,0 ${2 * r},0a${r},${r} 0 1,0 ${-2 * r},0Z`;
		}
		if (s === 'arched') {
			const r = ww / 2;
			return `M${x},${y + wh}V${y + r}a${r},${r} 0 0,1 ${ww},0V${y + wh}Z`;
		}
		return `M${x},${y}h${ww}v${wh}h${-ww}Z`;
	}

	// which windows get a flower box (same rule as the village)
	function boxed(g, fi, ci) {
		if (g.boxes === 0) return false;
		if (g.boxes === 3) return true;
		if (fi !== 0) return false;
		if (g.boxes === 2) return true;
		return ci === Math.floor(g.cols.length / 2);
	}
</script>

{#snippet mini(opts)}
	{@const g = geo(opts)}
	<svg
		viewBox={`-6 ${-g.H - 2} ${g.w + 12} ${g.H + 3}`}
		width={(g.w + 12) * K}
		height={(g.H + 3) * K}
		aria-hidden="true"
	>
		<path d={roofPath(g)} class={`roof roof-${g.roof}`} style:--wall={g.color} />
		<rect x="0" y={-g.wallH} width={g.w} height={g.wallH} fill={g.color} />
		{#if g.tex}
			<rect x="0" y={-g.wallH} width={g.w} height={g.wallH} fill={`url(#lg-${g.tex})`} />
		{/if}
		{#each g.rows as cy, fi (fi)}
			{#each g.cols as cx, ci (ci)}
				<path d={windowPath(g.win, cx, cy)} class="glass" />
				{#if boxed(g, fi, ci)}
					<rect
						x={cx - 9}
						y={cy + WIN[g.win][1] / 2 + 0.5}
						width="18"
						height="5"
						rx="1"
						class="box"
					/>
					{#each [-6, 0, 6] as fx (fx)}
						<circle cx={cx + fx} cy={cy + WIN[g.win][1] / 2} r="2.6" class="fl" />
					{/each}
				{/if}
			{/each}
		{/each}
		<path d={`M${g.w / 2 - 9},0V-21a9,9 0 0,1 18,0V0Z`} class="door" />
	</svg>
{/snippet}

<button type="button" class="open" onclick={() => dialog.showModal()}>
	<span class="i" aria-hidden="true">i</span> How to read a house
</button>

<dialog
	bind:this={dialog}
	aria-labelledby="legend-title"
	onclick={(e) => e.target === dialog && dialog.close()}
>
	<div class="panel">
		<header>
			<h2 id="legend-title">How to read a house</h2>
			<button type="button" class="close" onclick={() => dialog.close()} aria-label="Close">
				×
			</button>
		</header>
		<p class="lead">
			Every house is one piece of good news, and every part of it tells you something about the
			story behind it.
		</p>

		<!-- wall textures shared by the little houses -->
		<svg width="0" height="0" class="defs" aria-hidden="true">
			<defs>
				<pattern id="lg-courses" width="30" height="21" patternUnits="userSpaceOnUse">
					<path d="M0,19.5H30M15,0V10.5" stroke="#000" stroke-opacity="0.38" stroke-width="3.3" />
				</pattern>
				<pattern id="lg-dots" width="15" height="15" patternUnits="userSpaceOnUse">
					<circle cx="7.5" cy="7.5" r="3.3" fill="#000" fill-opacity="0.42" />
				</pattern>
				<pattern
					id="lg-hatch"
					width="15"
					height="15"
					patternUnits="userSpaceOnUse"
					patternTransform="rotate(45)"
				>
					<path d="M0,0V15" stroke="#000" stroke-opacity="0.38" stroke-width="3.3" />
				</pattern>
				<pattern id="lg-stipple" width="36" height="36" patternUnits="userSpaceOnUse">
					<g fill="#000" fill-opacity="0.42">
						<circle cx="4.5" cy="6" r="2.7" /><circle cx="21" cy="3" r="2.4" />
						<circle cx="30" cy="18" r="3" /><circle cx="12" cy="22.5" r="2.4" />
						<circle cx="25.5" cy="31.5" r="2.7" /><circle cx="6" cy="33" r="2.1" />
					</g>
				</pattern>
			</defs>
		</svg>

		<dl>
			{#each ROWS as row (row.name)}
				<div class="row">
					<dt><strong>{row.name}</strong><span>{row.what}</span></dt>
					<dd>
						<!-- houses an equal gap apart, labels centred below; items sit on the bottom of the row -->
						<ul style:--ground={`${Math.max(...row.items.map((it) => geo(it.h).H + 3)) * K}px`}>
							{#each row.items as it (it.label)}
								<li>
									<div class="plot">{@render mini(it.h)}</div>
									<span>{it.label}</span>
								</li>
							{/each}
						</ul>
					</dd>
				</div>
			{/each}
		</dl>

		<p class="foot">
			Dark houses haven't opened yet; open ones glow. Today's house wears a wreath. And keep an eye
			out: some houses hide a little surprise.
		</p>
	</div>
</dialog>

<style>
	.open {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		margin-top: 2px;
		padding: 4px 12px 4px 5px;
		border: 1px solid rgb(243 239 230 / 0.3);
		border-radius: 999px;
		background: rgb(255 255 255 / 0.06);
		color: #f3efe6;
		font-family: var(--font-secondary);
		font-size: 13px;
		cursor: pointer;
	}
	.open:hover {
		background: rgb(255 255 255 / 0.15);
	}
	.i {
		display: grid;
		place-items: center;
		width: 18px;
		height: 18px;
		border-radius: 50%;
		background: #ffd166;
		color: #0f1f38;
		font-weight: 800;
		font-style: italic;
		font-family: Georgia, serif;
	}

	dialog {
		margin: auto;
		width: min(640px, calc(100vw - 32px));
		max-height: calc(100svh - 48px);
		padding: 0;
		border: none;
		border-radius: 16px;
		background: #13223d;
		color: #f3efe6;
		box-shadow: 0 20px 60px rgb(0 0 0 / 0.5);
	}
	dialog::backdrop {
		background: rgb(5 10 25 / 0.6);
	}
	.panel {
		padding: 20px 24px 24px;
	}
	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}
	h2 {
		margin: 0;
		font-size: 24px;
	}
	.close {
		width: 32px;
		height: 32px;
		border: none;
		border-radius: 50%;
		background: rgb(255 255 255 / 0.08);
		color: inherit;
		font-size: 22px;
		line-height: 1;
		cursor: pointer;
	}
	.close:hover {
		background: rgb(255 255 255 / 0.18);
	}
	.lead,
	.foot {
		margin: 8px 0 16px;
		font-size: 14px;
		line-height: 1.45;
		opacity: 0.85;
	}
	.foot {
		margin: 16px 0 0;
	}
	.defs {
		position: absolute;
	}
	dl {
		margin: 0;
	}
	.row {
		display: grid;
		grid-template-columns: 150px 1fr;
		gap: 12px;
		padding: 12px 0;
		border-top: 1px solid rgb(243 239 230 / 0.12);
	}
	dt {
		display: flex;
		flex-direction: column;
		gap: 2px;
		font-size: 14px;
	}
	dt span {
		font-size: 13px;
		font-family: var(--font-secondary);
		opacity: 0.7;
	}
	dd {
		margin: 0;
	}
	/* each item is exactly as wide as its house, so the gap between houses is
	   always the same; labels (up to --label wide) hang centred below and may
	   reach past the house, so the gap leaves room for two labels to meet */
	ul {
		--label: 76px;
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: 12px 46px;
		margin: 0;
		padding: 0 calc(var(--label) / 2 - 14px);
		list-style: none;
	}
	li {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 4px;
		font-size: 12px;
		line-height: 1.2;
		text-align: center;
	}
	.plot {
		display: flex;
		align-items: flex-end;
		height: var(--ground);
	}
	li span {
		width: var(--label);
		/* negative side margins so the label doesn't widen the item */
		margin-inline: calc(var(--label) / -2);
		flex-shrink: 0;
	}
	li span {
		display: block;
		min-height: 30px;
	}
	.roof-pointy {
		fill: #9b3d1b;
	}
	.roof-arch {
		fill: #17868a;
	}
	.roof-flat {
		fill: var(--wall);
		filter: brightness(0.9);
	}
	.glass {
		fill: #f9dcb3;
		stroke: #3d3239;
		stroke-width: 1.4;
	}
	.door {
		fill: #6e4630;
	}
	.box {
		fill: #3d3239;
	}
	.fl {
		fill: #f87575;
	}

	/* phone: the panel becomes a sheet sliding up from the bottom */
	@media (max-width: 640px) {
		dialog {
			width: 100vw;
			max-width: 100vw;
			max-height: 85svh;
			margin: auto 0 0;
			border-radius: 16px 16px 0 0;
		}
		.panel {
			padding: 16px 16px 24px;
		}
		.row {
			grid-template-columns: 1fr;
			gap: 8px;
		}
	}
</style>
