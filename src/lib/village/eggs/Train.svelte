<svelte:options namespace="svg" />

<script>
	// The Polar Express (house 18): a black steam engine, a coach with warm windows
	// and a hot-chocolate car chug along the bottom of the screen, left to right,
	// steam puffing from the chimney and the headlamp blazing. Fog rolls in over the
	// left and right thirds; the train comes out of it about a third of the way
	// across and disappears into it again two thirds of the way.
	// Drawn in the forest strip's coordinates (ground at y = 0).
	// from, to: the strip's left and right edges.
	let { from, to, active = false } = $props();

	const uid = $props.id();
	const S = 2; // the whole train, a little bigger than the houses' scale
	const LEN = 116 * S; // engine + tender + two coaches, nose to tail
	// cross the whole strip in 7s (it's only out of the fog for the middle third)
	const dur = 7;
	// fog banks: puffs along the left and right thirds (fraction of the way across)
	const FOG = [0.02, 0.09, 0.16, 0.23, 0.3, 0.7, 0.77, 0.84, 0.91, 0.98];
	const COACHES = [0, 1];
	const PUFFS = [0, 1, 2, 3];
</script>

<!-- the train only shows in the middle third: it fades in and out at the fog -->
<linearGradient id={`${uid}-fade`} gradientUnits="userSpaceOnUse" x1={from} x2={to} y1="0" y2="0">
	<stop offset="0.28" stop-color="#fff" stop-opacity="0" />
	<stop offset="0.38" stop-color="#fff" stop-opacity="1" />
	<stop offset="0.62" stop-color="#fff" stop-opacity="1" />
	<stop offset="0.72" stop-color="#fff" stop-opacity="0" />
</linearGradient>
<mask
	id={`${uid}-mask`}
	maskUnits="userSpaceOnUse"
	x={from}
	y="-140"
	width={to - from}
	height="160"
>
	<rect x={from} y="-140" width={to - from} height="160" fill={`url(#${uid}-fade)`} />
</mask>
<radialGradient id={`${uid}-puff`}>
	<stop offset="0" stop-color="#dfe6ef" stop-opacity="0.85" />
	<stop offset="0.6" stop-color="#dfe6ef" stop-opacity="0.55" />
	<stop offset="1" stop-color="#dfe6ef" stop-opacity="0" />
</radialGradient>

<g
	class="train"
	class:active
	aria-hidden="true"
	style:--start={`${from - 8}px`}
	style:--end={`${to + LEN + 30}px`}
	style:--dur={`${dur}s`}
>
	<g mask={`url(#${uid}-mask)`}>
		<g class="go">
			<!-- the train faces right; its nose is at x = 0 and it trails off to the left -->
			<!-- lifted a little so the wheels run on the settled snow -->
			<g transform={`translate(0,-4) scale(${S})`}>
				<!-- the coach (last), then the hot-chocolate car -->
				{#each COACHES as c (c)}
					{@const x0 = -116 + c * 36}
					{@const cocoa = c === 1}
					<g transform={`translate(${x0},0)`}>
						<rect x="0" y="-20" width="33" height="15" rx="1.4" class={cocoa ? 'cocoa' : 'coach'} />
						<path d="M-0.6,-20.2Q16.5,-24 33.6,-20.2Z" class="coach-roof" />
						<rect x="0" y="-9.5" width="33" height="1.2" class="trim" />
						{#if cocoa}
							<!-- windows at the ends, and a big steaming mug on a round sign -->
							{#each [2.5, 25] as wx (wx)}
								<rect x={wx} y="-17.5" width="5.5" height="6" rx="0.6" class="pane" />
							{/each}
							<circle cx="16.5" cy="-14.6" r="5.2" class="sign" />
							<path
								d="M13.4,-16.6H18.6V-12.6Q18.6,-11.2 17.2,-11.2H14.8Q13.4,-11.2 13.4,-12.6Z"
								class="mug"
							/>
							<path
								d="M18.6,-15.6Q20.6,-15.4 20.2,-13.6Q19.8,-12.4 18.6,-12.8"
								class="mug-handle"
							/>
							<path d="M13.4,-16.6H18.6" class="cocoa-top" />
							{#each [14.8, 17.2] as sx, i (i)}
								<path d={`M${sx},-17.6q-0.8,-1 0,-2q0.8,-1 0,-2`} class="mug-steam" />
							{/each}
							<!-- real steam off the roof -->
							{#each [8, 25] as sx, i (i)}
								<path
									d={`M${sx},-23q-1.5,-2.5 0,-5q1.5,-2.5 0,-5`}
									class="roof-steam"
									style:--s={`${i * 0.6}s`}
								/>
							{/each}
						{:else}
							{#each [3, 10, 17, 24] as wx (wx)}
								<rect x={wx} y="-17.5" width="5.5" height="6" rx="0.6" class="pane" />
							{/each}
						{/if}
						<rect x="33" y="-11" width="3" height="1.2" class="coupler" />
						{#each [6, 27] as wx (wx)}
							<g transform={`translate(${wx},-3)`}>
								<g class="spin"
									><circle r="3" class="wheel" /><path d="M-3,0H3M0,-3V3" class="spoke" /></g
								>
							</g>
						{/each}
					</g>
				{/each}
				<!-- the tender -->
				<g transform="translate(-44,0)">
					<rect x="0" y="-15" width="15" height="10" rx="1" class="engine" />
					<path d="M1,-15Q7.5,-19 14,-15Z" class="coal" />
					<rect x="0" y="-9.5" width="15" height="1.2" class="trim" />
					<rect x="15" y="-9" width="3" height="1.2" class="coupler" />
					{#each [4, 11] as wx (wx)}
						<g transform={`translate(${wx},-3)`}>
							<g class="spin"
								><circle r="3" class="wheel" /><path d="M-3,0H3M0,-3V3" class="spoke" /></g
							>
						</g>
					{/each}
				</g>
				<!-- the engine -->
				<g transform="translate(-26,0)">
					<!-- cab with a lit window -->
					<rect x="0" y="-24" width="10" height="17" rx="0.8" class="engine" />
					<path d="M-1,-24H11V-25.6H-1Z" class="engine" />
					<rect x="2.5" y="-21.5" width="5" height="5" rx="0.6" class="pane" />
					<!-- boiler, smokebox, chimney, dome -->
					<rect x="10" y="-18" width="14" height="10" rx="1" class="engine" />
					<rect x="22" y="-18.5" width="4" height="11" rx="1" class="smokebox" />
					<path d="M16.5,-18V-26H20.5V-18Z" class="engine" />
					<path d="M15.6,-26H21.4V-27.6H15.6Z" class="trim-fill" />
					<path d="M12,-18Q13.5,-21.4 15,-18Z" class="brass" />
					<rect x="10" y="-11" width="16" height="1.2" class="trim" />
					<!-- headlamp, blazing ahead -->
					<path d="M26,-20L60,-30V-6Z" class="beam" />
					<rect x="24" y="-22.4" width="3" height="3" rx="0.6" class="lamp" />
					<!-- cowcatcher -->
					<path d="M24,-7.5L29,-2.5H24Z" class="trim-fill" />
					<!-- wheels and the rod that drives them -->
					{#each [4, 13.5, 20.5] as wx, i (i)}
						<g transform={`translate(${wx},${i === 0 ? -4 : -3.2})`}>
							<g class="spin">
								<circle r={i === 0 ? 4 : 3.2} class="wheel" />
								<path d={i === 0 ? 'M-4,0H4M0,-4V4' : 'M-3.2,0H3.2M0,-3.2V3.2'} class="spoke" />
							</g>
						</g>
					{/each}
					<path d="M4,-4H20.5" class="rod" />
					<!-- puffs of steam from the chimney, drifting back -->
					{#each PUFFS as p (p)}
						<circle cx="18.5" cy="-29" r="2.6" class="puff" style:--p={`${p * 0.32}s`} />
					{/each}
				</g>
			</g>
		</g>
	</g>

	<!-- fog banks over the left and right thirds, rolling in and drifting -->
	<g class="fog">
		{#each FOG as f, i (i)}
			<ellipse
				cx={from + (to - from) * f}
				cy={-14 - (i % 3) * 7}
				rx={(to - from) * 0.09}
				ry={26 + (i % 2) * 8}
				fill={`url(#${uid}-puff)`}
				class="puff-fog"
				style:--d={`${(i % 4) * 0.7}s`}
			/>
		{/each}
	</g>
</g>

<style>
	.engine {
		fill: #23232a;
		stroke: #0e0e12;
		stroke-width: 0.3;
	}
	.smokebox {
		fill: #34343c;
	}
	.coal {
		fill: #3a3a40;
	}
	.coach {
		fill: #6e1f24;
		stroke: #2a0c0e;
		stroke-width: 0.3;
	}
	.coach-roof {
		fill: #2b2b31;
	}
	.trim {
		fill: #c9a46a;
	}
	.trim-fill {
		fill: #8a2a2a;
	}
	.brass {
		fill: #c9a46a;
	}
	.pane {
		fill: #ffd98a;
		stroke: #2a0c0e;
		stroke-width: 0.3;
	}
	.coupler {
		fill: #1a1a1e;
	}
	.wheel {
		fill: #8a2a2a;
		stroke: #1a1a1e;
		stroke-width: 0.6;
	}
	.spoke {
		stroke: #1a1a1e;
		stroke-width: 0.5;
	}
	.rod {
		stroke: #c9c9cf;
		stroke-width: 0.9;
		stroke-linecap: round;
	}
	.lamp {
		fill: #fff3b0;
	}
	.beam {
		fill: #fff3b0;
		opacity: 0.22;
	}
	.cocoa {
		fill: #6b3a22;
		stroke: #2a120a;
		stroke-width: 0.3;
	}
	.sign {
		fill: #f4ead8;
		stroke: #c9a46a;
		stroke-width: 0.5;
	}
	.mug {
		fill: #c0272d;
		stroke: #5a1212;
		stroke-width: 0.25;
	}
	.mug-handle {
		fill: none;
		stroke: #c0272d;
		stroke-width: 0.7;
	}
	.cocoa-top {
		stroke: #6b3a22;
		stroke-width: 0.6;
	}
	.mug-steam {
		fill: none;
		stroke: #8a8f99;
		stroke-width: 0.35;
		stroke-linecap: round;
	}
	.roof-steam {
		fill: none;
		stroke: #fff;
		stroke-width: 0.8;
		stroke-linecap: round;
		opacity: 0;
	}
	.active .roof-steam {
		animation: rise 1.3s ease-out var(--s) infinite;
	}
	@keyframes rise {
		from {
			opacity: 0.8;
			transform: none;
		}
		to {
			opacity: 0;
			transform: translate(-4px, -6px);
		}
	}
	/* fog: rolls in as the train sets off, lifts once it has gone */
	.fog {
		opacity: 0;
	}
	.active .fog {
		animation: fog calc(var(--dur) + 1.2s) ease-in-out both;
	}
	@keyframes fog {
		0% {
			opacity: 0;
		}
		12%,
		88% {
			opacity: 1;
		}
		100% {
			opacity: 0;
		}
	}
	.puff-fog {
		transform-box: fill-box;
		transform-origin: center;
	}
	.active .puff-fog {
		animation: drift 2.4s ease-in-out var(--d) infinite alternate;
	}
	@keyframes drift {
		to {
			transform: translateX(8px) scale(1.08);
		}
	}
	.puff {
		fill: #f4f4f6;
		opacity: 0;
		transform-box: fill-box;
		transform-origin: center;
	}

	/* waiting off the left edge until house 18 is hovered */
	.go {
		transform: translateX(var(--start));
		visibility: hidden;
	}
	.active .go {
		visibility: visible;
		animation: go var(--dur) linear 0.4s both;
	}
	@keyframes go {
		from {
			transform: translateX(var(--start));
		}
		to {
			transform: translateX(var(--end));
		}
	}
	.active .spin {
		animation: spin 0.5s linear infinite;
	}
	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}
	.active .puff {
		animation: puff 1.3s ease-out var(--p) infinite;
	}
	@keyframes puff {
		from {
			opacity: 0.9;
			transform: none;
		}
		to {
			opacity: 0;
			transform: translate(-16px, -14px) scale(2.4);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.active .spin,
		.active .puff,
		.active .roof-steam,
		.active .puff-fog {
			animation: none;
		}
	}
</style>
