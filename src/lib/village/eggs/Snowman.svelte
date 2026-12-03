<svelte:options namespace="svg" />

<script>
	// A snowman built a little more each day of December (origin: ground at x).
	// day = today's date in December (0 before, 24 from Christmas Eve on).
	// It comes alive as it's built: the snow glints (base), the body sways (middle
	// ball), it blinks (face), waves its stick arm (arms), its scarf flutters
	// (scarf), it tips its hat (hat), and on Christmas Eve it hops for joy.
	// The piece added today pops on at `popAt` ms (page-load intro; null = no pop).
	// With `margu` (Klaus, house 9) Márgu runs up and plays with it, and it waves.
	import Margu from './Margu.svelte';

	let { x, day = 0, size = 1.8, popAt = null, margu = false } = $props();

	const has = (d) => day >= d;
	// the piece added today pops on
	const fresh = (d) => popAt != null && day === d;
	// three balls; sizes grow as more snow is rolled in
	const r1 = $derived(day >= 10 ? 9 : day >= 8 ? 8 : 6.5);
	const r2 = $derived(day >= 13 ? 7 : 6);
	const r3 = 5;
	const y1 = $derived(-r1);
	const y2 = $derived(-2 * r1 - r2 + 2);
	const y3 = $derived(-2 * r1 - 2 * r2 - r3 + 4);
</script>

{#if has(6)}
	<g
		transform={`translate(${x},0) scale(${size})`}
		aria-hidden="true"
		style:--pop={`${popAt ?? 0}ms`}
		class:margu
	>
		<ellipse cx="0" cy="0.4" rx={r1 + 2} ry="1.8" class="shadow" />
		<g class:hop={has(24)}>
			<g class:fresh={fresh(6)}>
				<circle cy={y1} r={r1} class="snow" />
				<!-- the snow glints: icy blue sparkles that twinkle in turn -->
				{#each [[-0.5, -0.25], [0.45, 0.1], [-0.15, 0.5], [0.15, -0.45]] as [gx, gy], i (i)}
					<g transform={`translate(${gx * r1},${y1 + gy * r1})`}>
						<g class="glint" style:--g={`${i * 0.7}s`}>
							<path
								d="M0,-2.4L0.45,-0.45L2.4,0L0.45,0.45L0,2.4L-0.45,0.45L-2.4,0L-0.45,-0.45Z"
								class="sparkle"
							/>
							<circle r="0.5" class="sparkle-core" />
						</g>
					</g>
				{/each}
			</g>
			{#if has(11)}
				<g class="sway">
					{#if has(19)}
						<g class:fresh={fresh(19)}>
							<!-- stick arms; the right one waves -->
							<path
								d={`M${-r2 + 1},${y2}L${-r2 - 8},${y2 - 6}M${-r2 - 5},${y2 - 4}L${-r2 - 7},${y2 - 8}`}
								class="stick"
							/>
							<g class="wave" style:transform-origin={`${r2 - 1}px ${y2}px`}>
								<path
									d={`M${r2 - 1},${y2}L${r2 + 8},${y2 - 5}M${r2 + 5},${y2 - 3}L${r2 + 8},${y2 - 1}`}
									class="stick"
								/>
							</g>
						</g>
					{/if}
					<g class:fresh={fresh(11)}><circle cy={y2} r={r2} class="snow" /></g>
					{#if has(17)}
						<g class:fresh={fresh(17)}>
							{#each [-2.5, 0.5, 3.5] as b (b)}
								<circle cy={y2 + b} r="0.8" class="coal" />
							{/each}
						</g>
					{/if}
					{#if has(14)}
						<g class:fresh={fresh(14)}><circle cy={y3} r={r3} class="snow" /></g>
						{#if has(16)}
							<g class:fresh={fresh(16)}>
								<g class="blink">
									<circle cx="-1.8" cy={y3 - 1} r="0.75" class="coal" />
									<circle cx="1.8" cy={y3 - 1} r="0.75" class="coal" />
								</g>
								{#each [-1.8, -0.6, 0.6, 1.8] as m, i (i)}
									<circle cx={m} cy={y3 + 2 + Math.abs(m) * -0.35} r="0.45" class="coal" />
								{/each}
							</g>
						{/if}
						{#if has(24)}
							<!-- the carrot nose arrives on Christmas Eve -->
							<g class:fresh={fresh(24)}>
								<path d={`M0,${y3}L6,${y3 + 0.9}L0,${y3 + 1.6}Z`} class="carrot" />
							</g>
						{/if}
						{#if has(21)}
							<g class:fresh={fresh(21)}>
								<path
									d={`M${-r3},${y3 + r3 - 1.5}Q0,${y3 + r3 + 1} ${r3},${y3 + r3 - 1.5}L${r3},${y3 + r3 + 0.6}Q0,${y3 + r3 + 3} ${-r3},${y3 + r3 + 0.6}Z`}
									class="scarf"
								/>
								<path d={`M${r3 - 2},${y3 + r3}l1.6,6h2.4l-1.4,-6Z`} class="scarf flutter" />
							</g>
						{/if}
						{#if has(23)}
							<g class:fresh={fresh(23)}>
								<g class="tip">
									<rect x="-5.5" y={y3 - r3 - 1} width="11" height="1.6" rx="0.5" class="hat" />
									<rect x="-3.6" y={y3 - r3 - 7} width="7.2" height="6.4" rx="0.8" class="hat" />
									<rect x="-3.6" y={y3 - r3 - 2.6} width="7.2" height="1.2" class="band" />
								</g>
							</g>
						{/if}
					{/if}
				</g>
			{/if}
		</g>
		{#if margu}
			<!-- Márgu (Klaus) runs up from the right and pats the snowman -->
			<g transform={`translate(${r1 + 6},0) scale(1.4)`}>
				<g class="run"><g class="kid-hop"><Margu active mode="play" /></g></g>
			</g>
		{/if}
	</g>
{/if}

<style>
	.snow {
		fill: #f4f7fb;
		stroke: #d9e2ea;
		stroke-width: 0.6;
	}
	.shadow {
		fill: #000;
		opacity: 0.2;
	}
	.coal {
		fill: #2a2a30;
	}
	.carrot {
		fill: #e6893a;
	}
	.stick {
		fill: none;
		stroke: #5b3a26;
		stroke-width: 1;
		stroke-linecap: round;
	}
	.scarf {
		fill: #f87575;
	}
	.hat {
		fill: #2a2a30;
	}
	.band {
		fill: #d36135;
	}
	.sparkle {
		fill: #8ec5ef;
	}
	.sparkle-core {
		fill: #fff;
	}
	.glint {
		opacity: 0;
		animation: glint 2.8s ease-in-out var(--g) infinite;
	}
	@keyframes glint {
		0%,
		55%,
		100% {
			opacity: 0;
			transform: scale(0.2) rotate(0);
		}
		70% {
			opacity: 1;
			transform: scale(1) rotate(45deg);
		}
		85% {
			opacity: 0;
			transform: scale(0.4) rotate(90deg);
		}
	}

	/* the body sways gently on its base */
	.sway {
		transform-box: fill-box;
		transform-origin: 50% 100%;
		animation: sway 3s ease-in-out infinite alternate;
	}
	@keyframes sway {
		from {
			transform: rotate(-1.2deg);
		}
		to {
			transform: rotate(1.2deg);
		}
	}
	/* it blinks */
	.blink {
		transform-box: fill-box;
		transform-origin: 50% 50%;
		animation: blink 4.6s infinite;
	}
	@keyframes blink {
		0%,
		90%,
		96%,
		100% {
			transform: scaleY(1);
		}
		93% {
			transform: scaleY(0.1);
		}
	}
	/* now and then it waves its right arm (and keeps waving while Márgu plays) */
	.wave {
		animation: wave 8s ease-in-out 2s infinite;
	}
	@keyframes wave {
		0%,
		20%,
		100% {
			transform: rotate(0);
		}
		5%,
		15% {
			transform: rotate(-28deg);
		}
		10% {
			transform: rotate(-8deg);
		}
	}
	.margu .wave {
		animation: wave-on 0.5s ease-in-out 1.2s infinite alternate;
	}
	@keyframes wave-on {
		from {
			transform: rotate(-30deg);
		}
		to {
			transform: rotate(-4deg);
		}
	}
	/* the scarf's tail flutters */
	.flutter {
		transform-box: fill-box;
		transform-origin: 30% 0%;
		animation: flutter 1.3s ease-in-out infinite alternate;
	}
	@keyframes flutter {
		from {
			transform: rotate(-6deg);
		}
		to {
			transform: rotate(10deg);
		}
	}
	/* it tips its hat */
	.tip {
		transform-box: fill-box;
		transform-origin: 0% 100%;
		animation: tip 8s ease-in-out 6s infinite;
	}
	@keyframes tip {
		0%,
		16%,
		100% {
			transform: none;
		}
		5%,
		10% {
			transform: translateY(-2px) rotate(-14deg);
		}
	}
	/* Christmas Eve: a hop for joy */
	.hop {
		animation: hop 8s ease-in-out 4s infinite;
	}
	@keyframes hop {
		0%,
		8%,
		100% {
			transform: translateY(0);
		}
		3% {
			transform: translateY(-3px);
		}
		5% {
			transform: translateY(0);
		}
		6% {
			transform: translateY(-1.2px);
		}
	}
	/* the piece added today pops on during the page-load intro */
	.fresh {
		transform-box: fill-box;
		transform-origin: 50% 100%;
		animation: fresh 0.6s cubic-bezier(0.3, 1.6, 0.5, 1) var(--pop) both;
	}
	@keyframes fresh {
		from {
			opacity: 0;
			transform: translateY(-6px) scale(0.4);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	/* Márgu runs up, then hops about as she plays */
	.run {
		animation: run 1s ease-out both;
	}
	@keyframes run {
		from {
			transform: translateX(26px);
		}
		to {
			transform: none;
		}
	}
	.margu .kid-hop {
		animation:
			kid-hop 0.25s ease-in-out 4 alternate,
			kid-jump 1.4s ease-in-out 1.4s infinite;
	}
	@keyframes kid-hop {
		from {
			transform: translateY(0);
		}
		to {
			transform: translateY(-1px);
		}
	}
	@keyframes kid-jump {
		0%,
		60%,
		100% {
			transform: translateY(0);
		}
		75% {
			transform: translateY(-2.4px);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.glint {
			opacity: 0;
		}
		.glint,
		.sway,
		.blink,
		.wave,
		.margu .wave,
		.flutter,
		.tip,
		.hop,
		.fresh,
		.run,
		.margu .kid-hop {
			animation: none;
		}
	}
</style>
