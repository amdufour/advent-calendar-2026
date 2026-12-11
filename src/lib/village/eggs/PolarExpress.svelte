<svelte:options namespace="svg" />

<script>
	// The Polar Express (house 18), kept subtle: a generic kid in pyjamas and a
	// dressing gown, a golden ticket and a silver sleigh bell. (The train itself runs
	// along the bottom of the screen, with its hot-chocolate car: Train.svelte.)
	// On hover: the kid pops up at the top-right window; a golden ticket flutters
	// down from the sky into one raised hand and gets punched, hole by hole; then a
	// little silver bell drops into the other hand and the kid rings it, beaming.
	// cols: window x's; cy: top floor's window y; wh: window height.
	let { cols, cy, wh, active = false } = $props();

	const K = 1.85; // characters are drawn bigger than life, at the same scale on every house
	const uid = $props.id();

	const cx = $derived(cols.at(-1));
	const sill = $derived(cy + wh / 2);
	// the kid's raised hands, in house coordinates
	const right = $derived({ x: cx + 5.1 * K, y: sill - 9 * K });
	const left = $derived({ x: cx - 5.1 * K, y: sill - 9 * K });
	const FALL = 46; // how far above the hand the ticket and the bell start
	// the punched holes in the ticket, and the bits that fall out
	const HOLES = [-1.3, 0, 1.3];
</script>

<g class="polar" class:active aria-hidden="true">
	<!-- the kid at the top-right window -->
	<g transform={`translate(${cx},${cy})`}>
		<clipPath id={`${uid}-sill`}>
			<rect x="-30" y="-60" width="60" height={60 + wh / 2} />
		</clipPath>
		<g clip-path={`url(#${uid}-sill)`}>
			<g transform={`translate(0,${wh / 2}) scale(${K})`}>
				<g class="pop">
					<!-- striped pyjamas under a dark red dressing gown -->
					<path d="M-1.4,-6.6H1.4V0H-1.4Z" class="pj" />
					<path d="M-1.4,-5H1.4M-1.4,-3.4H1.4M-1.4,-1.8H1.4" class="stripes" />
					<path
						d="M-3,0V-4.4Q-3,-6.6 -0.6,-6.8L-0.9,0ZM3,0V-4.4Q3,-6.6 0.6,-6.8L0.9,0Z"
						class="gown"
					/>
					<path d="M-0.8,-6.8L-0.9,0M0.8,-6.8L0.9,0" class="lapel" />
					<path d="M-3,-2.6H3" class="belt" />
					<g class="arm arm-l">
						<path d="M-2.6,-5.6L-4.9,-8.6" class="sleeve" />
						<circle cx="-5.1" cy="-9" r="0.75" class="skin" />
					</g>
					<g class="arm arm-r">
						<path d="M2.6,-5.6L4.9,-8.6" class="sleeve" />
						<circle cx="5.1" cy="-9" r="0.75" class="skin" />
					</g>
					<!-- head: tousled brown hair, wide eyes -->
					<circle cx="0" cy="-9.3" r="2.3" class="skin" />
					<path
						d="M-2.4,-9.4Q-2.8,-12.2 0,-12Q2.9,-12.3 2.4,-9.6Q2,-10.8 1,-11Q0.4,-10.2 -0.4,-10.9Q-1.4,-10.3 -2.4,-9.4Z"
						class="hair"
					/>
					<circle cx="-0.8" cy="-9.4" r="0.3" class="ink" />
					<circle cx="0.8" cy="-9.4" r="0.3" class="ink" />
					<!-- an "oh!" of wonder, then a big smile with the bell -->
					<ellipse cx="0" cy="-8" rx="0.4" ry="0.5" class="oh" />
					<path d="M-1,-8.3Q0,-7.1 1,-8.3Z" class="smile" />
				</g>
			</g>
		</g>
	</g>

	<!-- the golden ticket: flutters down into the right hand, then gets punched -->
	<g transform={`translate(${right.x},${right.y})`}>
		<g class="fall ticket-fall" style:--fall={`${-FALL}px`}>
			<g class="sway">
				<g transform={`scale(${K})`}>
					<g transform="translate(0,-1.4) rotate(-12)">
						<rect x="-3" y="-1.7" width="6" height="3.4" rx="0.3" class="ticket" />
						<rect x="-2.5" y="-1.2" width="5" height="2.4" rx="0.2" class="ticket-edge" />
						<path d="M-1.8,-0.3H1.8M-1.2,0.5H1.2" class="ticket-text" />
						{#each HOLES as hx, i (i)}
							<circle cx={hx} cy="-0.9" r="0.32" class="hole" style:--h={`${2.6 + i * 0.3}s`} />
						{/each}
					</g>
				</g>
			</g>
		</g>
		<!-- the bits punched out, falling away -->
		{#each HOLES as hx, i (i)}
			<circle cx={hx * K} cy={-3.6 * K} r="0.55" class="chad" style:--h={`${2.6 + i * 0.3}s`} />
		{/each}
	</g>

	<!-- the silver bell: drops into the left hand, and rings -->
	<g transform={`translate(${left.x},${left.y})`}>
		<g class="fall bell-fall" style:--fall={`${-FALL}px`}>
			<g transform={`scale(${K})`}>
				<g class="ring">
					<path d="M-0.5,-3.6Q0,-4.4 0.5,-3.6" class="loop" />
					<path d="M-1.6,-0.6Q-1.7,-3.4 0,-3.6Q1.7,-3.4 1.6,-0.6L2,0H-2Z" class="bell" />
					<path d="M-0.9,-2.8Q-1.1,-1.6 -1,-0.6" class="shine" />
					<circle cx="0" cy="0.35" r="0.45" class="bell-clapper" />
					<path d="M-0.9,-3.4L0,-2.9L0.9,-3.4" class="ribbon" />
				</g>
				<!-- the ring: little arcs either side -->
				<g class="waves">
					<path d="M2.6,-3Q3.4,-1.8 2.6,-0.6M3.7,-3.6Q4.9,-1.8 3.7,0" class="wave" />
					<path d="M-2.6,-3Q-3.4,-1.8 -2.6,-0.6M-3.7,-3.6Q-4.9,-1.8 -3.7,0" class="wave" />
				</g>
			</g>
		</g>
	</g>
</g>

<style>
	.ink {
		fill: #2a1a10;
	}
	.skin {
		fill: #f3cfa8;
		stroke: #2a1a10;
		stroke-width: 0.25;
	}
	.hair {
		fill: #7a4a26;
	}
	.pj {
		fill: #e8eef8;
	}
	.stripes {
		stroke: #6f8fc9;
		stroke-width: 0.45;
	}
	.gown {
		fill: #8e2a2a;
		stroke: #2a1a10;
		stroke-width: 0.25;
	}
	.lapel {
		fill: none;
		stroke: #c9a46a;
		stroke-width: 0.35;
	}
	.belt {
		stroke: #c9a46a;
		stroke-width: 0.45;
	}
	.sleeve {
		fill: none;
		stroke: #8e2a2a;
		stroke-width: 1.3;
		stroke-linecap: round;
	}
	.oh {
		fill: #5a1e1e;
	}
	.smile {
		fill: #5a1e1e;
		opacity: 0;
	}
	.ticket {
		fill: #f2c230;
		stroke: #8a6414;
		stroke-width: 0.2;
	}
	.ticket-edge {
		fill: none;
		stroke: #b8860b;
		stroke-width: 0.15;
		stroke-dasharray: 0.4 0.3;
	}
	.ticket-text {
		stroke: #8a6414;
		stroke-width: 0.3;
		stroke-linecap: round;
	}
	.hole {
		fill: #3a2a10;
		opacity: 0;
	}
	.chad {
		fill: #f2c230;
		opacity: 0;
	}
	.bell {
		fill: #d6dbe2;
		stroke: #5a6270;
		stroke-width: 0.22;
	}
	.shine {
		fill: none;
		stroke: #fff;
		stroke-width: 0.35;
		stroke-linecap: round;
	}
	.loop {
		fill: none;
		stroke: #5a6270;
		stroke-width: 0.3;
	}
	.bell-clapper {
		fill: #5a6270;
	}
	.ribbon {
		fill: none;
		stroke: #c0272d;
		stroke-width: 0.5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.wave {
		fill: none;
		stroke: #fff6d8;
		stroke-width: 0.3;
		stroke-linecap: round;
		opacity: 0;
	}

	/* hidden until hovered */
	.pop {
		transform: translateY(18px);
	}
	.fall {
		opacity: 0;
	}

	/* the kid pops up, arms up in wonder */
	.active .pop {
		animation: pop 0.4s cubic-bezier(0.3, 1.5, 0.5, 1) 0.2s both;
	}
	@keyframes pop {
		from {
			transform: translateY(18px);
		}
		to {
			transform: none;
		}
	}

	/* the ticket flutters down from the sky into the right hand... */
	.active .ticket-fall {
		animation: fall 1.4s ease-out 0.6s both;
	}
	@keyframes fall {
		from {
			opacity: 1;
			transform: translateY(var(--fall));
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	.active .sway {
		animation: sway 0.47s ease-in-out 0.6s 3 alternate both;
	}
	@keyframes sway {
		from {
			transform: translateX(-6px) rotate(-18deg);
		}
		to {
			transform: translateX(6px) rotate(18deg);
		}
	}
	/* ...and gets punched, hole by hole */
	.active .hole {
		animation: show 0.01s linear var(--h) forwards;
	}
	@keyframes show {
		to {
			opacity: 1;
		}
	}
	.active .chad {
		animation: chad 0.7s ease-in var(--h) forwards;
	}
	@keyframes chad {
		from {
			opacity: 1;
			transform: none;
		}
		to {
			opacity: 0;
			transform: translateY(14px);
		}
	}

	/* the bell drops into the other hand and rings */
	.active .bell-fall {
		animation: fall 0.6s cubic-bezier(0.5, 0, 0.8, 0.4) 3.6s forwards;
	}
	.ring {
		transform-origin: 0 -3.6px;
	}
	.active .ring {
		animation: ring 0.18s ease-in-out 4.3s 8 alternate;
	}
	@keyframes ring {
		from {
			transform: rotate(-22deg);
		}
		to {
			transform: rotate(22deg);
		}
	}
	.active .wave {
		animation: wave 0.45s ease-out 4.3s 3;
	}
	@keyframes wave {
		from {
			opacity: 1;
			transform: scale(0.6);
		}
		to {
			opacity: 0;
			transform: scale(1.3);
		}
	}
	/* wide-eyed "oh!" until the bell rings, then a big smile */
	.active .oh {
		animation: hide 0.01s linear 4.3s forwards;
	}
	.active .smile {
		animation: show 0.01s linear 4.3s forwards;
	}
	@keyframes hide {
		to {
			opacity: 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.active .pop,
		.active .ticket-fall,
		.active .bell-fall {
			animation: show 0.01s linear both;
			transform: none;
		}
		.active .sway,
		.active .ring,
		.active .wave,
		.active .chad {
			animation: none;
		}
	}
</style>
