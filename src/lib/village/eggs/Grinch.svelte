<svelte:options namespace="svg" />

<script>
	// A nod to the Grinch: presents wait on a stone ledge beside a window
	// (origin: bottom centre of the window). When `active` the window goes dark
	// and a long, furry green arm reaches out and snatches the presents one by
	// one. `side` = 1 for the ledge on the right, -1 on the left.
	// win = the window's outline (same origin), ww = window width.
	let { active = false, side = 1, win = '', ww = 12 } = $props();
	const uid = $props.id();
	const S = 1.5; // the hand and the presents are drawn bigger than life, to be seen
	// presents start beyond the open shutter, side by side; the hand grabs each at x - S
	const x0 = $derived(ww + 4);
	const GIFTS = $derived.by(() => {
		let at = x0;
		return [
			{ w: 5.2, h: 4.6, fill: '#F87575', ribbon: '#ffd166' },
			{ w: 4.4, h: 6, fill: '#FFB7C3', ribbon: '#fffbf3' },
			{ w: 5, h: 4, fill: '#E6AA68', ribbon: '#D36135' }
		].map((g) => {
			const gift = { ...g, w: g.w * S, h: g.h * S, x: at + (g.w * S) / 2 };
			at += g.w * S + 0.8;
			return gift;
		});
	});
	const ledge = $derived(GIFTS.at(-1).x + GIFTS.at(-1).w / 2 + 2);
	const START = $derived(-ww / 2 - 6 * S); // where the hand waits, inside the room
</script>

<g transform={`scale(${side},1)`} class:active aria-hidden="true">
	<clipPath id={`out-${uid}`}>
		<rect x={-ww / 2} y="-30" width={ledge + ww / 2 + 2} height="31" />
	</clipPath>
	<!-- the stone ledge the presents stand on -->
	<rect x={-ww / 2 - 1.5} y="0" width={ledge + ww / 2} height="1.8" rx="0.5" class="ledge" />
	<!-- the room goes dark while the arm is out -->
	<path d={win} class="dark" />
	<g clip-path={`url(#out-${uid})`}>
		{#each GIFTS as g, i (i)}
			<g class="gift" style:--g={g.x - S - START} style:--d={`${0.35 + i * 1.05}s`}>
				<rect x={g.x - g.w / 2} y={-g.h} width={g.w} height={g.h} fill={g.fill} />
				<rect x={g.x - 0.5 * S} y={-g.h} width={S} height={g.h} fill={g.ribbon} />
				<path
					d={`M${g.x},${-g.h}l${-1.8 * S},${-1.4 * S}v${1.4 * S}ZM${g.x},${-g.h}l${1.8 * S},${-1.4 * S}v${1.4 * S}Z`}
					fill={g.ribbon}
				/>
			</g>
			<!-- the arm: hand at x = START, furry forearm trailing back into the room -->
			<g class="arm" style:--g={g.x - S - START} style:--d={`${0.35 + i * 1.05}s`}>
				<g transform={`translate(${START},0) scale(${S})`}>
					<path d="M-60,-7.4H-3.4L-2.6,-6L-3.4,-4.2H-60Z" class="fur" />
					<path
						d="M-58,-7.4l1.4,-1l1.2,1l1.4,-1.1l1.2,1.1l1.4,-1l1.2,1l1.4,-1.1l1.2,1.1l1.4,-1l1.2,1l1.4,-1.1l1.2,1.1l1.4,-1l1.2,1l1.4,-1.1l1.2,1.1l1.4,-1l1.2,1l1.4,-1.1l1.2,1.1l1.4,-1l1.2,1l1.4,-1.1l1.2,1.1l1.4,-1l1.2,1l1.4,-1l1.2,1l1.4,-1l1.2,1l1.4,-1l1.2,1l1.4,-1l1.2,1l1.4,-1l1.2,1l1.4,-1l1.2,1Z"
						class="fur"
					/>
					<!-- long curling fingers hooked over the present -->
					<path
						d="M-3,-7Q1.6,-10.4 2.6,-7.2M-3,-6Q2.6,-7.8 3,-4.4M-3,-4.8Q1.4,-4.4 1.6,-2.4"
						class="fingers"
					/>
				</g>
			</g>
		{/each}
	</g>
</g>

<style>
	/* Timeline (3.9s): the window goes dark (0–0.3s), three snatches at 0.35s,
	   1.4s and 2.45s (1s each), the light comes back at ~3.5s. The presents stay
	   gone while hovered. */
	.ledge {
		fill: #d9d2c6;
	}
	.dark {
		fill: #241a16;
		opacity: 0;
	}
	.active .dark {
		animation: dark 3.9s ease-in-out forwards;
	}
	@keyframes dark {
		0% {
			opacity: 0;
		}
		8%,
		88% {
			opacity: 1;
		}
		100% {
			opacity: 0;
		}
	}
	.fur {
		fill: #5fa83a;
	}
	.fingers {
		fill: none;
		stroke: #4d8f2c;
		stroke-width: 0.9;
		stroke-linecap: round;
	}
	.arm {
		visibility: hidden;
	}
	.active .arm {
		visibility: visible;
		animation: reach 1s ease-in-out var(--d) both;
	}
	@keyframes reach {
		0%,
		100% {
			transform: translateX(0);
		}
		40%,
		55% {
			transform: translateX(calc(var(--g) * 1px));
		}
	}
	.active .gift {
		animation: snatch 1s ease-in-out var(--d) both;
	}
	@keyframes snatch {
		0%,
		55% {
			transform: translateX(0);
		}
		100% {
			transform: translateX(calc(var(--g) * -1px));
		}
	}
	@media (prefers-reduced-motion: reduce) {
		/* no movement: the presents are simply gone */
		.active .dark,
		.active .arm,
		.active .gift {
			animation: none;
		}
		.active .arm {
			visibility: hidden;
		}
		.active .gift {
			opacity: 0;
		}
	}
</style>
