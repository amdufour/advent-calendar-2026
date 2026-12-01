<script>
	// Footer link that opens a modal table: each project step, and how much AI was used in it.
	import { AI_STEPS, AI_LEVELS } from '#lib/data/ai-usage.js';

	/** @type {HTMLDialogElement} */
	let dialog;

	// filled dots out of two: none ○○, light ●○, heavy ●●
	const DOTS = { none: 0, light: 1, heavy: 2 };
</script>

<button type="button" class="link" onclick={() => dialog.showModal()}>How AI was used</button>

<!-- clicking the backdrop (the dialog element itself, outside the panel) closes it -->
<dialog
	bind:this={dialog}
	aria-labelledby="ai-title"
	onclick={(e) => e.target === dialog && dialog.close()}
>
	<div class="panel">
		<header>
			<h2 id="ai-title">How AI was used</h2>
			<button type="button" class="close" aria-label="Close" onclick={() => dialog.close()}
				>×</button
			>
		</header>
		<p class="intro">
			This project was made by a human with help from AI. Here is what was done by whom.
		</p>
		<div class="scroll">
			<table>
				<thead>
					<tr>
						<th scope="col">Step</th>
						<th scope="col">Made by</th>
						<th scope="col">AI use</th>
					</tr>
				</thead>
				<tbody>
					{#each AI_STEPS as row (row.step)}
						<tr>
							<th scope="row">
								<span class="step">{row.step}</span>
								<span class="detail">{row.detail}</span>
							</th>
							<td><span class="tag {row.level}">{AI_LEVELS[row.level].label}</span></td>
							<td>
								<span class="dots" aria-hidden="true">
									{#each [0, 1] as i (i)}<span class="dot" class:on={i < DOTS[row.level]}
										></span>{/each}
								</span>
								<span class="dot-note">{AI_LEVELS[row.level].note}</span>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</div>
</dialog>

<style>
	.link {
		font-family: var(--font-secondary);
		color: inherit;
		font-size: 13px;
		opacity: 0.75;
	}
	.link:hover,
	.link:focus-visible {
		opacity: 1;
	}
	dialog {
		width: min(720px, calc(100vw - 24px));
		max-height: calc(100svh - 48px);
		margin: auto;
		padding: 0;
		border: 1px solid rgb(243 239 230 / 0.15);
		border-radius: 12px;
		background: #0f1f38;
		color: #f3efe6;
		/* it sits inside the footer, which is in the mono font for the link */
		font-family: var(--font-body);
		text-align: left;
	}
	dialog::backdrop {
		background: rgb(5 12 24 / 0.6);
		backdrop-filter: blur(3px);
	}
	.panel {
		display: flex;
		flex-direction: column;
		max-height: calc(100svh - 50px);
		padding: 20px 20px 16px;
	}
	header {
		display: flex;
		align-items: start;
		justify-content: space-between;
		gap: 16px;
	}
	h2 {
		margin: 0;
	}
	.close {
		font-size: 28px;
		line-height: 1;
		color: inherit;
		opacity: 0.7;
	}
	.close:hover,
	.close:focus-visible {
		opacity: 1;
	}
	.intro {
		margin: 10px 0 14px;
		font-size: 14px;
		color: rgb(243 239 230 / 0.75);
	}
	.scroll {
		overflow: auto;
	}
	table {
		width: 100%;
		border-collapse: collapse;
		font-size: 14px;
	}
	thead th {
		position: sticky;
		top: 0;
		background: #0f1f38;
		font-family: var(--font-secondary);
		font-size: 12px;
		font-weight: 500;
		text-transform: uppercase;
		letter-spacing: 0.5px;
		color: rgb(243 239 230 / 0.6);
	}
	th,
	td {
		padding: 9px 10px 9px;
		text-align: left;
		vertical-align: top;
		border-bottom: 1px solid rgb(243 239 230 / 0.12);
	}
	tbody th {
		font-weight: 400;
	}
	.step {
		display: block;
		font-weight: 600;
	}
	.detail {
		display: block;
		font-family: var(--font-secondary);
		font-size: 11px;
		color: rgb(243 239 230 / 0.65);
	}
	td {
		white-space: nowrap;
	}
	.tag {
		display: inline-block;
		padding: 1px 6px 3px;
		border-radius: 4px;
		font-family: var(--font-secondary);
		font-size: 13px;
		font-weight: 600;
		color: var(--color-base);
	}
	.tag.none {
		background: var(--color-pistachio);
	}
	.tag.light {
		background: var(--color-yellow);
	}
	.tag.heavy {
		background: var(--color-grapefruit);
	}
	.dots {
		display: inline-flex;
		gap: 3px;
		margin-right: 4px;
	}
	.dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		border: 1px solid currentColor;
		opacity: 0.6;
	}
	.dot.on {
		background: currentColor;
		opacity: 1;
	}
	.dot-note {
		font-size: 14px;
	}
	/* phone: the long cells wrap instead of forcing a sideways scroll */
	@media (max-width: 560px) {
		td {
			white-space: normal;
		}
	}
</style>
