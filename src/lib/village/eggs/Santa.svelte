<svelte:options namespace="svg" />

<script>
	// Santa's sleigh and reindeer taking off from (x, y) when `active`, flying
	// up and away by (dx, dy). Hidden otherwise.
	let { x, y, dx = 600, dy = -300, active = false } = $props();
	const deer = [0, 16, 32];
</script>

<g transform={`translate(${x},${y}) scale(2)`} aria-hidden="true">
	<g class="flight" class:active style:--dx={`${dx}px`} style:--dy={`${dy}px`}>
		<!-- reins -->
		<path d="M14,-8L58,-12" class="rein" />
		{#each deer as off, i (i)}
			<g transform={`translate(${24 + off},${-10 - i * 1.5})`}>
				<g class="legs">
					<path d="M-4,1L-6,5M-2,1L-1,5M3,1L2,5M5,1L7,4" class="leg" />
				</g>
				<ellipse cx="0" cy="0" rx="6" ry="2.6" class="deer" />
				<path d="M5,-1L7.5,-5.5L10,-5" class="neck" />
				<circle cx="9.6" cy="-5.6" r="1.8" class="deer" />
				<path
					d="M8.6,-7.2L7.6,-10.4M7.9,-9L6,-9.6M10,-7.4L10.6,-10.6M10.4,-9.2L12.2,-9.8"
					class="antler"
				/>
				{#if i === deer.length - 1}
					<circle cx="11.6" cy="-5.2" r="2.4" class="nose-glow" />
					<circle cx="11.4" cy="-5.3" r="0.9" class="nose" />
				{/if}
			</g>
		{/each}
		<!-- sleigh with Santa and his sack -->
		<circle cx="-2" cy="-14" r="4" class="sack" />
		<path
			d="M-8,-4H12Q16,-4 16,-9V-12H10V-8H-6Q-9,-8 -9,-12V-14H-12V-8Q-12,-4 -8,-4Z"
			class="sleigh"
		/>
		<path d="M-12,0H16Q19,0 19,-3" class="runner" />
		<path d="M-6,-4V0M10,-4V0" class="runner" />
		<circle cx="4" cy="-12" r="3.6" class="suit" />
		<circle cx="4.4" cy="-17" r="2.2" class="skin" />
		<path d="M2.4,-16.4Q4.4,-12.4 6.4,-16.4Z" class="beard" />
		<path d="M2,-18L4.4,-23L6.8,-18Z" class="suit" />
		<circle cx="4.4" cy="-23" r="0.9" class="beard" />
	</g>
</g>

<style>
	.flight {
		opacity: 0;
	}
	.flight.active {
		animation: fly 5s ease-in forwards;
	}
	@keyframes fly {
		0% {
			opacity: 0;
			transform: translate(0, 0) scale(0.8);
		}
		12% {
			opacity: 1;
		}
		100% {
			opacity: 1;
			transform: translate(var(--dx), var(--dy)) scale(1.1);
		}
	}
	.active .legs {
		animation: gallop 0.35s ease-in-out infinite alternate;
	}
	@keyframes gallop {
		to {
			transform: translateY(-1px) skewX(14deg);
		}
	}
	.deer {
		fill: #8a5a3a;
	}
	.neck,
	.leg {
		fill: none;
		stroke: #8a5a3a;
		stroke-width: 1.4;
		stroke-linecap: round;
	}
	.antler {
		fill: none;
		stroke: #d8c8a4;
		stroke-width: 0.8;
		stroke-linecap: round;
	}
	.nose {
		fill: #ff3b3b;
	}
	.nose-glow {
		fill: #ff3b3b;
		opacity: 0.35;
	}
	.rein {
		fill: none;
		stroke: #e6aa68;
		stroke-width: 0.6;
	}
	.sleigh {
		fill: #d36135;
	}
	.runner {
		fill: none;
		stroke: #e6aa68;
		stroke-width: 1.2;
		stroke-linecap: round;
	}
	.sack {
		fill: #7c6c77;
	}
	.suit {
		fill: #d60028;
	}
	.skin {
		fill: #f1c7a6;
	}
	.beard {
		fill: #fff;
	}
	@media (prefers-reduced-motion: reduce) {
		.flight.active {
			animation: none;
			opacity: 1;
			transform: translate(calc(var(--dx) * 0.3), calc(var(--dy) * 0.3));
		}
		.active .legs {
			animation: none;
		}
	}
</style>
