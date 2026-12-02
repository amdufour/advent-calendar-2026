<svelte:options namespace="svg" />

<script>
	// A nod to Merry Christmas Mr. Bean: when `active` Mr. Bean (tweed jacket,
	// skinny tie) pops up at a top window with the raw Christmas turkey stuck on
	// his head, staggering about blind.
	// win = { cx, cy, ww, wh } the window (house coordinates), glass = its
	// outline drawn around (0, 0).
	let { win, glass, active = false } = $props();
	const uid = $props.id();

	// goose bumps on the turkey's skin
	const BUMPS = [
		[-1.8, -15.4],
		[-0.4, -12.6],
		[1.4, -14.8],
		[-2.2, -11],
		[0.8, -10],
		[1.6, -17],
		[-1, -17.4]
	];
</script>

<g aria-hidden="true" class:active transform={`translate(${win.cx},${win.cy})`}>
	<!-- he leans out, so he's only cut off at the sill -->
	<clipPath id={`bean-${uid}`}
		><rect x="-40" y="-60" width="80" height={60 + win.wh / 2} /></clipPath
	>
	<path d={glass} class="room" />
	<g clip-path={`url(#bean-${uid})`}>
		<g transform={`translate(0,${win.wh / 2}) scale(1.7)`}>
			<g class="man">
				<g class="stagger">
					<!-- arms flailing about, feeling for the way -->
					<g class="arm left"><path d="M-4.4,-5.6L-6.4,-9.6" class="sleeve" /></g>
					<g class="arm right"><path d="M4.4,-5.6L6.4,-9.6" class="sleeve" /></g>
					<!-- tweed jacket, white shirt, skinny tie -->
					<path d="M-5.2,0V-4Q-5.2,-7 0,-7Q5.2,-7 5.2,-4V0Z" class="jacket" />
					<path d="M-1.7,-7L0,-3.4L1.7,-7Z" class="shirt" />
					<path d="M-0.35,-6.6H0.35L0.5,-2.6L0,-2.2L-0.5,-2.6Z" class="tie" />
					<!-- the raw turkey, his head stuck inside it: sitting upright on his
					     shoulders, wings drooping out, plump thighs with the drumsticks
					     hanging down onto his shoulders, the neck end on top -->
					<path
						d="M-3.6,-15.6Q-7.4,-15.4 -8,-11.6Q-8.2,-9.6 -7.2,-9Q-6.6,-11.6 -4.2,-12.2Z"
						class="bird"
					/>
					<path
						d="M3.6,-15.6Q7.4,-15.4 8,-11.6Q8.2,-9.6 7.2,-9Q6.6,-11.6 4.2,-12.2Z"
						class="bird"
					/>
					<path
						d="M0,-19.6C3,-19.6 4.4,-16.4 4.5,-13.2C4.6,-9.8 3.4,-7.4 0,-7.2C-3.4,-7.4 -4.6,-9.8 -4.5,-13.2C-4.4,-16.4 -3,-19.6 0,-19.6Z"
						class="bird"
					/>
					<path d="M2.4,-18.6Q5,-14 3,-8Q4.8,-10.4 4.5,-13.4Q4.2,-17 2.4,-18.6Z" class="shade" />
					<!-- thighs, then drumsticks down to his shoulders with knobbly ends -->
					<ellipse cx="-3.6" cy="-9.4" rx="2.3" ry="2.6" class="bird" />
					<ellipse cx="3.6" cy="-9.4" rx="2.3" ry="2.6" class="bird" />
					<path d="M-4.6,-8.4L-5.6,-5.6M4.6,-8.4L5.6,-5.6" class="leg" />
					<circle cx="-5.8" cy="-5.2" r="0.9" class="bird" />
					<circle cx="5.8" cy="-5.2" r="0.9" class="bird" />
					<!-- the neck end, a floppy flap of skin -->
					<path
						d="M-1.6,-19.2Q-1.4,-21 0,-20.8Q1.8,-21.2 1.7,-19.2Q0,-18.6 -1.6,-19.2Z"
						class="bird"
					/>
					<ellipse cx="0" cy="-19.8" rx="0.7" ry="0.35" class="cavity" />
					{#each BUMPS as [x, y], i (i)}
						<circle cx={x} cy={y} r="0.24" class="bump" />
					{/each}
				</g>
			</g>
		</g>
	</g>
</g>

<style>
	/* Timeline: once his Mini has parked below, he pops up (1.8s) staggering blind with the turkey on his
	   head, arms flailing, and keeps tottering while the house is hovered. */
	.room {
		fill: #6b5a48;
		opacity: 0;
	}
	/* an animation, not a transition: the house is moved in the DOM as it
	   comes to the front, which skips transitions */
	.active .room {
		animation: room-on 0.2s ease 1.6s both;
	}
	@keyframes room-on {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}
	.jacket {
		fill: #7d6243;
	}
	.sleeve {
		stroke: #7d6243;
		stroke-width: 1.8;
		stroke-linecap: round;
	}
	.shirt {
		fill: #f4f1ea;
	}
	.tie {
		fill: #8a2a2a;
	}
	.bird {
		fill: #efcdb6;
		stroke: #b98b72;
		stroke-width: 0.35;
	}
	.leg {
		fill: none;
		stroke: #e6c0a6;
		stroke-width: 1.4;
		stroke-linecap: round;
	}
	.shade {
		fill: #d9ad94;
	}
	.cavity {
		fill: #8a5a4a;
	}
	.bump {
		fill: #c99a80;
	}

	.man {
		transform: translateY(22px);
	}
	.active .man {
		animation: rise 0.35s ease-out 1.8s forwards;
	}
	@keyframes rise {
		to {
			transform: translateY(0);
		}
	}
	/* blind: tottering side to side from the hips */
	.stagger {
		transform-box: fill-box;
		transform-origin: 50% 100%;
	}
	.active .stagger {
		animation: stagger 1.1s ease-in-out 1.9s infinite;
	}
	@keyframes stagger {
		0%,
		100% {
			transform: translateX(0) rotate(0);
		}
		25% {
			transform: translateX(-1.4px) rotate(-9deg);
		}
		75% {
			transform: translateX(1.4px) rotate(9deg);
		}
	}
	.arm {
		transform-box: fill-box;
	}
	.arm.left {
		transform-origin: 100% 100%;
	}
	.arm.right {
		transform-origin: 0% 100%;
	}
	.active .arm.left {
		animation: flail-left 0.45s ease-in-out 1.8s infinite alternate;
	}
	.active .arm.right {
		animation: flail-right 0.45s ease-in-out 2s infinite alternate;
	}
	@keyframes flail-left {
		to {
			transform: rotate(-35deg);
		}
	}
	@keyframes flail-right {
		to {
			transform: rotate(35deg);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		/* no movement: him at the window with the turkey on his head */
		.active .man,
		.active .stagger,
		.active .arm {
			animation: none;
		}
		.active .room {
			animation: none;
			opacity: 1;
		}
		.active .man {
			transform: none;
		}
	}
</style>
