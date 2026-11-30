<script>
	// Travel back through December: pick any day from Dec 1 up to today (`max`).
	// Days after today are shown, dashed and locked, but can't be reached.
	import { YEAR } from '#lib/data/doors.js';
	import Carret from '#lib/assets/Carret.svelte';
	import Lock from '#lib/assets/Lock.svelte';

	/** @type {{ value: number, max: number }} */
	let { value = $bindable(), max } = $props();

	const LAST = 24;
	const fmt = new Intl.DateTimeFormat('en', { weekday: 'short', month: 'short', day: 'numeric' });
	const label = $derived(fmt.format(new Date(YEAR, 11, value)));
	// positions along the track, as percentages
	const pct = (d) => ((d - 1) / (LAST - 1)) * 100;

	function set(d) {
		value = Math.max(1, Math.min(max, d));
	}
</script>

<div class="slider" style:--val={`${pct(value)}%`} style:--max={`${pct(max)}%`}>
	<div class="top">
		<button type="button" class="step" onclick={() => set(value - 1)} disabled={value <= 1}>
			<span class="icon" aria-hidden="true"><Carret /></span><span class="sr">Previous day</span>
		</button>
		<output for="village-date" class="date">{label}</output>
		<button type="button" class="step next" onclick={() => set(value + 1)} disabled={value >= max}>
			<span class="icon" aria-hidden="true"><Carret /></span><span class="sr">Next day</span>
		</button>
		{#if value < max}
			<button type="button" class="today" onclick={() => set(max)}>Today</button>
		{/if}
	</div>
	<div class="track">
		<input
			id="village-date"
			type="range"
			min="1"
			max={LAST}
			step="1"
			{value}
			oninput={(e) => {
				set(Number(e.currentTarget.value));
				e.currentTarget.value = String(value); // snap back if dragged into the future
			}}
			aria-label="Show the village as it was on"
			aria-valuetext={label}
		/>
		{#if max < LAST}
			<span class="lock" aria-hidden="true"><Lock /> </span>
		{/if}
	</div>
	<div class="ticks" aria-hidden="true">
		<span>Dec 1</span>
		<span>Dec 24</span>
	</div>
</div>

<style>
	.slider {
		width: 100%;
		font-family: var(--font-secondary);
		color: #f3efe6;
	}
	.top {
		display: flex;
		align-items: center;
		gap: 12px;
		margin-bottom: 4px;
	}
	.date {
		min-width: 96px;
		text-align: center;
		font-size: 16px;
		font-weight: 700;
	}
	.step,
	.today {
		border: 1px solid rgb(243 239 230 / 0.3);
		border-radius: 999px;
		background: rgb(255 255 255 / 0.06);
		color: inherit;
		font: inherit;
		cursor: pointer;
	}
	.step {
		width: 32px;
		height: 32px;
		font-size: 16px;
		line-height: 1;
	}
	.icon {
		display: grid;
		place-items: center;
	}
	/* the caret points left; flip it for "next" */
	.next .icon {
		transform: scaleX(-1);
	}
	.step:disabled {
		opacity: 0.3;
		cursor: default;
	}
	.today {
		margin-left: auto;
		padding: 3px 10px;
		font-size: 13px;
	}
	.step:not(:disabled):hover,
	.today:hover {
		background: rgb(255 255 255 / 0.15);
	}
	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}
	.track {
		position: relative;
		display: flex;
		align-items: center;
		gap: 6px;
	}
	input {
		flex: 1;
		height: 20px;
		margin: 0;
		appearance: none;
		background: transparent;
		cursor: pointer;
	}
	/* track: chosen part filled, rest up to today faint, the future dashed */
	input::-webkit-slider-runnable-track {
		height: 4px;
		border-radius: 2px;
		background:
			linear-gradient(
				to right,
				#ffd166 0 var(--val),
				rgb(243 239 230 / 0.45) var(--val) var(--max),
				transparent var(--max)
			),
			repeating-linear-gradient(to right, rgb(243 239 230 / 0.25) 0 4px, transparent 4px 8px);
	}
	input::-moz-range-track {
		height: 4px;
		border-radius: 2px;
		background:
			linear-gradient(
				to right,
				#ffd166 0 var(--val),
				rgb(243 239 230 / 0.45) var(--val) var(--max),
				transparent var(--max)
			),
			repeating-linear-gradient(to right, rgb(243 239 230 / 0.25) 0 4px, transparent 4px 8px);
	}
	input::-webkit-slider-thumb {
		appearance: none;
		width: 16px;
		height: 16px;
		margin-top: -6px;
		border-radius: 50%;
		background: #ffd166;
		border: 2px solid #0f1f38;
		box-shadow: 0 0 0 1px #ffd166;
	}
	input::-moz-range-thumb {
		width: 14px;
		height: 14px;
		border-radius: 50%;
		background: #ffd166;
		border: 2px solid #0f1f38;
	}
	input:focus-visible {
		outline: 2px solid #ffd166;
		outline-offset: 4px;
		border-radius: 4px;
	}
	.lock {
		display: flex;
		opacity: 0.6;
	}
	.lock :global(svg) {
		width: 13px;
		height: 13px;
	}
	.ticks {
		display: flex;
		justify-content: space-between;
		padding-right: 15px;
		font-size: 13px;
		opacity: 0.6;
	}
</style>
