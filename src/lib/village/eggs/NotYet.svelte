<svelte:options namespace="svg" />

<script>
	// Shown when a locked house is clicked. An old lady with grey hair comes to
	// the door, shakes her cane — "Not yet!" — then goes back in and shuts the
	// door (about 4.2s in all).
	// At the door by default (origin: bottom centre of the door). When the door
	// is hidden behind houses in front, pass `window` = {cx, cy, ww, wh} and she
	// does the same at that window instead.
	let { window = null } = $props();
	const DOOR = 'M-9,0V-21a9,9 0 0,1 18,0V0Z';
	const uid = $props.id();
</script>

{#snippet front(full)}
	<g class="front">
		{#if full}
			<path d="M-5,0V-9Q-5,-13.6 0,-13.6Q5,-13.6 5,-9V0Z" class="dress" />
		{/if}
		<path d="M-5.4,-10.6Q0,-7 5.4,-10.6L4.6,-13.4Q0,-11.6 -4.6,-13.4Z" class="shawl" />
		<!-- head, grey hair with a bun, round glasses -->
		<circle cx="0" cy="-17" r="3.4" class="skin" />
		<path
			d="M-3.6,-17.2Q-3.8,-21.2 0,-21.2Q3.8,-21.2 3.6,-17.2Q2.6,-19.6 0,-19.6Q-2.6,-19.6 -3.6,-17.2Z"
			class="hair"
		/>
		<circle cx="0" cy="-22" r="1.7" class="hair" />
		<circle cx="-1.3" cy="-17" r="0.95" class="glasses" />
		<circle cx="1.3" cy="-17" r="0.95" class="glasses" />
		<path d="M-0.35,-17H0.35" class="glasses" />
		<!-- raised arm shaking the cane -->
		<g class="cane">
			<path d="M3.6,-12L6.4,-16.4" class="arm" />
			<path d="M6.2,-16.2L11.4,-27.6Q12,-29.2 13.4,-28.6" class="stick" />
		</g>
	</g>
{/snippet}

{#snippet bubble()}
	<path d="M0,0H30Q33,0 33,3V9Q33,12 30,12H8L3,16L4,12H0Q-3,12 -3,9V3Q-3,0 0,0Z" class="speech" />
	<text x="15" y="9" text-anchor="middle" class="txt">Not yet!</text>
{/snippet}

{#if window}
	{@const { cx, cy, ww, wh } = window}
	<g class="nope" transform={`translate(${cx},${cy})`} aria-hidden="true">
		<clipPath id={`win-${uid}`}>
			<rect x={-ww / 2} y={-wh / 2} width={ww} height={wh} />
		</clipPath>
		<rect x={-ww / 2} y={-wh / 2} width={ww} height={wh} class="inside" />
		<!-- framed by the window: shoulders resting on the sill -->
		<g clip-path={`url(#win-${uid})`}>
			<g transform={`translate(0,${wh / 2 + 9})`}>{@render front(false)}</g>
		</g>
		<!-- shutters: folded open, then pulled shut at the end -->
		<rect x={-ww / 2} y={-wh / 2} width={ww / 2} height={wh} class="shutter left" />
		<rect x="0" y={-wh / 2} width={ww / 2} height={wh} class="shutter right" />
		<g class="bubble" transform={`translate(${ww / 2 + 2},${-wh / 2 - 34})`}>
			{@render bubble()}
		</g>
	</g>
{:else}
	<g class="nope" aria-hidden="true">
		<path d={DOOR} class="inside" />
		{@render front(true)}
		<!-- the door, hinged on the left: swings open, then shut at the end -->
		<path d={DOOR} class="panel" />
		<g class="bubble" transform="translate(12,-44)">{@render bubble()}</g>
	</g>
{/if}

<style>
	/* Timeline (total 4.2s):
	   0–0.35s opens · 0.2s she appears · 0.45–3.33s cane shaking + "Not yet!"
	   3.55s gone · 3.6–3.95s door/shutters shut */
	.inside {
		fill: #6b5a48;
	}
	.panel {
		fill: #3a2a20;
		transform-box: fill-box;
		transform-origin: 0% 50%;
		animation: door 4.2s ease-in-out forwards;
	}
	@keyframes door {
		0% {
			transform: scaleX(1);
		}
		8%,
		85% {
			transform: scaleX(0.15);
		}
		94%,
		100% {
			transform: scaleX(1);
		}
	}
	.shutter {
		fill: #3d3239;
		transform-box: fill-box;
		animation: shutters 4.2s ease-in-out forwards;
	}
	.shutter.left {
		transform-origin: 0% 50%;
	}
	.shutter.right {
		transform-origin: 100% 50%;
	}
	@keyframes shutters {
		0% {
			transform: scaleX(1);
		}
		8%,
		85% {
			transform: scaleX(0.02);
		}
		94%,
		100% {
			transform: scaleX(1);
		}
	}
	.front {
		animation: front 4.2s linear forwards;
	}
	@keyframes front {
		0%,
		4% {
			opacity: 0;
		}
		8%,
		82% {
			opacity: 1;
		}
		85%,
		100% {
			opacity: 0;
		}
	}
	.dress {
		fill: #7c6c77;
	}
	.shawl {
		fill: #a8909c;
	}
	.skin {
		fill: #f1c7a6;
	}
	.hair {
		fill: #d6d9de;
	}
	.glasses {
		fill: none;
		stroke: #3d3239;
		stroke-width: 0.45;
	}
	.arm {
		stroke: #7c6c77;
		stroke-width: 1.8;
		stroke-linecap: round;
	}
	.stick {
		fill: none;
		stroke: #6b452c;
		stroke-width: 1.1;
		stroke-linecap: round;
	}
	/* shake the cane from the hand */
	.cane {
		transform-box: fill-box;
		transform-origin: 0% 100%;
		animation: shake 0.32s ease-in-out 450ms 9 alternate;
	}
	@keyframes shake {
		from {
			transform: rotate(-14deg);
		}
		to {
			transform: rotate(14deg);
		}
	}
	.speech {
		fill: #fffbf3;
		stroke: rgb(0 0 0 / 0.15);
		stroke-width: 0.5;
	}
	.txt {
		font-family: var(--font-secondary);
		font-size: 7px;
		font-weight: 700;
		fill: #0f1f38;
	}
	.bubble {
		animation: bubble 4.2s ease-out forwards;
	}
	@keyframes bubble {
		0%,
		10% {
			opacity: 0;
		}
		14%,
		78% {
			opacity: 1;
		}
		82%,
		100% {
			opacity: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		/* no movement: the door stays open with her facing you and the bubble */
		.panel,
		.shutter,
		.front,
		.cane,
		.bubble {
			animation: none;
		}
		.panel {
			transform: scaleX(0.15);
		}
		.shutter {
			transform: scaleX(0.02);
		}
	}
</style>
