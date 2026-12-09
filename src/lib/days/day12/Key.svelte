<script>
	// A treaty status's swatch, drawn the way the hexagons and nodules are: solid, hatched,
	// outline, grey or dashed.
	/** @type {{ fill: string }} */
	let { fill } = $props();
</script>

<span class="key {fill}" aria-hidden="true"></span>

<style>
	.key {
		display: inline-block;
		flex-shrink: 0;
		width: 12px;
		height: 12px;
		border-radius: 2px;
	}
	.solid {
		background: var(--color-teal);
	}
	.hatch {
		background: repeating-linear-gradient(
			45deg,
			var(--color-teal) 0 2px,
			rgb(33 189 194 / 0.12) 2px 4px
		);
	}
	.open {
		border: 1.6px solid var(--color-teal);
	}
	.grey {
		background: var(--color-grey-darker);
	}
	.dashed {
		border: 1.4px dashed var(--color-grey-darker);
	}
	.taken {
		background: rgb(243 239 230 / 0.55);
	}
</style>
