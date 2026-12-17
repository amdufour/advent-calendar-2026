<script>
	// A tooltip beside the pointer, flipped and clamped so it stays on screen. Its position is
	// given in viewport coordinates and turned back into the box's.
	/**
	 * @typedef {{cx: number, cy: number, bx: number, by: number, title: string, big?: string,
	 *   unit?: string, lines?: {k: string, v: string}[]}} TipData
	 */
	/** @type {{tip: TipData | null}} */
	let { tip } = $props();

	let w = $state(0);
	let h = $state(0);
	const at = $derived.by(() => {
		if (!tip) return { x: 0, y: 0 };
		const M = 8;
		const O = 14;
		const vw = typeof document === 'undefined' ? 1e4 : document.documentElement.clientWidth;
		const vh = typeof window === 'undefined' ? 1e4 : window.innerHeight;
		let x = tip.cx + O;
		if (x + w > vw - M) x = tip.cx - O - w;
		x = Math.max(M, Math.min(x, vw - M - w));
		let y = tip.cy + O;
		if (y + h > vh - M) y = tip.cy - O - h;
		y = Math.max(M, Math.min(y, vh - M - h));
		return { x: x - tip.bx, y: y - tip.by };
	});
</script>

{#if tip}
	<div
		class="tooltip"
		bind:offsetWidth={w}
		bind:offsetHeight={h}
		style:left="{at.x}px"
		style:top="{at.y}px"
	>
		<div class="title">{tip.title}</div>
		{#if tip.big}
			<div class="stats">
				<span class="big">{tip.big}</span><span class="unit">{tip.unit}</span>
			</div>
		{/if}
		{#if tip.lines?.length}
			<div class="grid">
				{#each tip.lines as l (l.k)}
					<span>{l.k}</span><span class="v">{l.v}</span>
				{/each}
			</div>
		{/if}
	</div>
{/if}

<style>
	.tooltip {
		position: absolute;
		z-index: 20;
		width: max-content;
		max-width: 260px;
		padding: 8px 12px;
		border-radius: 8px;
		font-size: 13px;
		line-height: 1.45;
		pointer-events: none;
		color: var(--ink);
		background: var(--panel);
		backdrop-filter: blur(6px);
		box-shadow: 0 4px 18px rgb(0 0 0 / 0.35);
	}
	.title {
		font-weight: 600;
	}
	.stats {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0 6px;
	}
	.big {
		font-family: var(--font-secondary);
		font-size: 22px;
		font-weight: 600;
		line-height: 1.1;
		white-space: nowrap;
	}
	.unit {
		font-size: 12px;
		color: var(--ink-soft);
	}
	.grid {
		display: grid;
		grid-template-columns: auto auto;
		gap: 0 14px;
		font-size: 12px;
		color: var(--ink-soft);
	}
	.v {
		text-align: right;
		font-family: var(--font-secondary);
		color: var(--ink);
	}
</style>
