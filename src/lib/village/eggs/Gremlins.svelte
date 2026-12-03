<svelte:options namespace="svg" />

<script>
	// A nod to Gremlins: when `active` a cute, big-eared furball pops up in a
	// window, gets splashed with water (~1s)… and mischievous green creatures
	// pop up in the other windows one after another, grinning.
	// wins = [{ cx, cy, clip }] in house coordinates (clip = the window's path, unused now they lean out);
	// the first window gets the cute one. wh = window height.
	let { wins = [], wh = 14, active = false } = $props();
	const uid = $props.id();
	const K = 1.3; // drawn bigger than life, so they read
</script>

<g aria-hidden="true" class:active>
	{#each wins as wnd, i (i)}
		<!-- they lean out, so they're only cut off at the sill -->
		<clipPath id={`gw-${uid}-${i}`}
			><rect x={wnd.cx - 30} y={wnd.cy - 60} width="60" height={60 + wh / 2} /></clipPath
		>
		<g clip-path={`url(#gw-${uid}-${i})`}>
			<g transform={`translate(${wnd.cx},${wnd.cy + wh / 2}) scale(${K})`}>
				<g
					class={i === 0 ? 'pop cute' : 'pop gremlin'}
					style:--d={`${i === 0 ? 0.1 : 1.3 + (i - 1) * 0.22}s`}
				>
					{#if i === 0}
						<!-- the cute one: round, brown and cream, huge ears and eyes -->
						<path
							d="M-2.4,-7.4L-8,-10.4Q-6,-6.4 -2.6,-5.6ZM2.4,-7.4L8,-10.4Q6,-6.4 2.6,-5.6Z"
							class="ear"
						/>
						<ellipse cx="0" cy="-5" rx="3.8" ry="3.6" class="brown" />
						<ellipse cx="0" cy="-3.6" rx="2.4" ry="2" class="cream" />
						<circle cx="-1.3" cy="-5.6" r="1.05" class="eye" />
						<circle cx="1.3" cy="-5.6" r="1.05" class="eye" />
						<circle cx="-1" cy="-5.9" r="0.3" class="shine" />
						<circle cx="1.6" cy="-5.9" r="0.3" class="shine" />
						<ellipse cx="0" cy="0" rx="4" ry="2.4" class="brown" />
					{:else}
						<!-- the mean ones: scaly green, big jagged bat ears, red eyes under a
						     heavy brow, a wide grin full of sharp teeth; one has a white mohawk -->
						<ellipse cx="0" cy="0.4" rx="4.4" ry="2.6" class="green dark" />
						<path
							d="M-2.8,-6.6L-10,-9.6L-8.6,-7.8L-10,-6.6L-8,-5.8L-8.8,-4.4L-3,-4.4ZM2.8,-6.6L10,-9.6L8.6,-7.8L10,-6.6L8,-5.8L8.8,-4.4L3,-4.4Z"
							class="green"
						/>
						<path
							d="M-3.4,-5.8L-8.2,-7.8L-7.2,-5.2L-3.4,-5ZM3.4,-5.8L8.2,-7.8L7.2,-5.2L3.4,-5Z"
							class="ear-in"
						/>
						<ellipse cx="0" cy="-5" rx="4" ry="3.2" class="green" />
						<circle cx="-2.2" cy="-7" r="0.5" class="spot" />
						<circle cx="1.6" cy="-7.4" r="0.4" class="spot" />
						<circle cx="2.8" cy="-6.2" r="0.35" class="spot" />
						<ellipse cx="0" cy="-3.2" rx="2.9" ry="1.6" class="muzzle" />
						<path d="M-2.8,-6.6L-0.4,-5.6L-0.4,-5ZM2.8,-6.6L0.4,-5.6L0.4,-5Z" class="brow" />
						<path
							d="M-2.2,-5.3a0.9,0.7 0 0,0 1.6,0.2ZM2.2,-5.3a0.9,0.7 0 0,1 -1.6,0.2Z"
							class="red"
						/>
						<path d="M-2.8,-3.4Q0,-0.6 2.8,-3.4Z" class="mouth" />
						<path
							d="M-2.4,-3.3l0.4,0.9l0.4,-0.8l0.4,0.9l0.4,-0.9l0.4,0.9l0.4,-0.9l0.4,0.9l0.4,-0.9l0.4,0.9l0.4,-0.9l0.4,0.8Z"
							class="teeth"
						/>
						{#if i === 1}
							<path
								d="M-1.4,-7.9L-1,-10.8L-0.3,-8.4L0.4,-11.2L0.9,-8.3L1.6,-10.4L1.6,-7.8Z"
								class="mohawk"
							/>
						{/if}
					{/if}
				</g>
			</g>
		</g>
	{/each}
	{#if wins.length}
		<!-- a splash of water over the cute one -->
		<g transform={`translate(${wins[0].cx},${wins[0].cy + wh / 2 - 9 * K})`} class="splash">
			{#each [-4, -1.5, 1.5, 4] as dx, k (k)}
				<path
					d={`M${dx},${-1 - (k % 2) * 1.5}q0.9,1.6 0,2.2q-0.9,-0.6 0,-2.2Z`}
					class="drop"
					style:--dx={`${dx * 1.6}px`}
				/>
			{/each}
		</g>
	{/if}
</g>

<style>
	/* Timeline: cute one pops up (0.1s), splash (~0.9s), green ones pop up one
	   by one from 1.3s and keep bobbing while hovered. */
	.ear {
		fill: #b98a5e;
	}
	.brown {
		fill: #8a5a3a;
	}
	.cream {
		fill: #f3e4c8;
	}
	.eye {
		fill: #1d1a1a;
	}
	.shine {
		fill: #fff;
	}
	.green {
		fill: #6f8a62;
	}
	.green.dark {
		fill: #56704b;
	}
	.ear-in {
		fill: #d98a8a;
	}
	.spot {
		fill: #56704b;
	}
	.muzzle {
		fill: #a3b596;
	}
	.brow {
		fill: #33432d;
	}
	.red {
		fill: #ff3b2f;
	}
	.mohawk {
		fill: #f4f7fb;
	}
	.mouth {
		fill: #2a1a1a;
	}
	.teeth {
		fill: #fffbf3;
	}
	.drop {
		fill: #9fd8f0;
		opacity: 0;
	}
	.pop {
		transform: translateY(14px);
	}
	.active .pop.cute {
		animation: rise 0.35s ease-out var(--d) forwards;
	}
	.active .pop.gremlin {
		animation:
			rise 0.3s cubic-bezier(0.3, 1.6, 0.6, 1) var(--d) forwards,
			bob 0.5s ease-in-out calc(var(--d) + 0.3s) infinite alternate;
	}
	@keyframes rise {
		to {
			transform: translateY(0);
		}
	}
	@keyframes bob {
		from {
			transform: translateY(0) rotate(-6deg);
		}
		to {
			transform: translateY(-1px) rotate(6deg);
		}
	}
	.active .drop {
		animation: splash 0.6s ease-out 0.75s forwards;
	}
	@keyframes splash {
		0% {
			opacity: 0;
			transform: translate(0, -6px);
		}
		30% {
			opacity: 1;
		}
		100% {
			opacity: 0;
			transform: translate(var(--dx), 6px);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.active .pop.cute,
		.active .pop.gremlin,
		.active .drop {
			animation: none;
		}
		.active .pop {
			transform: none;
		}
	}
</style>
