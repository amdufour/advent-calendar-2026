<svelte:options namespace="svg" />

<script>
	// A nod to Seinfeld's Festivus (December 23rd): a bare aluminium pole stands
	// by the door, no tinsel. When `active` Frank Costanza (George's father) pops up at the window,
	// "A Festivus for the rest of us!", then the Airing of Grievances.
	// Coordinates are the house's: pole = x of the pole's foot (on the ground),
	// win = { cx, cy, ww, wh } the window he appears at.
	let { pole, win, active = false } = $props();
	const uid = $props.id();
</script>

{#snippet bubble(lines, w)}
	<path
		d={`M${-w / 2},0H${w / 2}Q${w / 2 + 3},0 ${w / 2 + 3},3V${lines.length * 7 + 3}Q${w / 2 + 3},${lines.length * 7 + 6} ${w / 2},${lines.length * 7 + 6}H4L0,${lines.length * 7 + 10}L-1,${lines.length * 7 + 6}H${-w / 2}Q${-w / 2 - 3},${lines.length * 7 + 6} ${-w / 2 - 3},${lines.length * 7 + 3}V3Q${-w / 2 - 3},0 ${-w / 2},0Z`}
		class="speech"
	/>
	{#each lines as line, i (i)}
		<text x="0" y={8 + i * 7} text-anchor="middle" class="txt">{line}</text>
	{/each}
{/snippet}

<g aria-hidden="true" class:active>
	<!-- the Festivus pole: plain aluminium on a little stand, with a glint -->
	<g transform={`translate(${pole},0)`}>
		<path d="M-4,0L-1.2,-2.4H1.2L4,0Z" class="stand" />
		<g class="sway">
			<rect x="-1.3" y="-34" width="2.6" height="32" rx="0.8" class="pole" />
			<rect x="-0.6" y="-33.4" width="0.7" height="31" class="shine" />
			<rect x="-1.3" y="-34" width="2.6" height="4" class="glint" />
		</g>
	</g>

	<!-- Frank Costanza at the window, fist up -->
	<g transform={`translate(${win.cx},${win.cy})`}>
		<clipPath id={`fw-${uid}`}>
			<rect x={-win.ww / 2} y={-win.wh / 2} width={win.ww} height={win.wh} />
		</clipPath>
		<rect x={-win.ww / 2} y={-win.wh / 2} width={win.ww} height={win.wh} class="room" />
		<g clip-path={`url(#fw-${uid})`}>
			<g transform={`translate(0,${win.wh / 2})`}>
				<g class="man">
					<!-- cardigan over a collared shirt -->
					<path d="M-5.4,0V-4Q-5.4,-7.4 0,-7.4Q5.4,-7.4 5.4,-4V0Z" class="cardigan" />
					<path d="M-1.8,-7.3L0,-4.6L1.8,-7.3Z" class="shirt" />
					<path d="M-2.2,-7.4L-0.6,-6.2L0,-7.3ZM2.2,-7.4L0.6,-6.2L0,-7.3Z" class="collar" />
					<!-- broad face, thick pale brown hair swept back -->
					<ellipse cx="0" cy="-10.2" rx="3.4" ry="3.5" class="skin" />
					<path
						d="M-3.5,-10.4Q-4,-14.6 0,-14.8Q3.8,-14.8 3.6,-10.6Q3,-12.6 1.6,-13Q0,-12.2 -1.6,-12.8Q-3,-12.4 -3.5,-10.4Z"
						class="hair"
					/>
					<path d="M-3.6,-10.2Q-4,-8.6 -3.2,-8M3.6,-10.2Q4,-8.6 3.2,-8" class="sides" />
					<!-- eyes under bushy brows pulled down -->
					<circle cx="-1.3" cy="-10.4" r="0.45" class="eye" />
					<circle cx="1.3" cy="-10.4" r="0.45" class="eye" />
					<path d="M-2.6,-11.9L-0.5,-11.3M2.6,-11.9L0.5,-11.3" class="brow" />
					<!-- yelling, under a moustache -->
					<ellipse cx="0" cy="-7.6" rx="1.1" ry="0.8" class="mouth" />
					<path
						d="M-2,-8.3Q-1,-9.4 0,-8.8Q1,-9.4 2,-8.3Q1,-8.5 0,-8.2Q-1,-8.5 -2,-8.3Z"
						class="hair"
					/>
					<g class="fist">
						<path d="M3.8,-5L6.2,-10" class="arm" />
						<circle cx="6.4" cy="-10.6" r="1.2" class="skin" />
					</g>
				</g>
			</g>
		</g>
		<g transform={`translate(0,${-win.wh / 2 - 26})`}>
			<g class="say one">{@render bubble(['A Festivus', 'for the rest of us!'], 56)}</g>
			<g class="say two">{@render bubble(['I got a lot of problems', 'with you people!'], 70)}</g>
		</g>
	</g>
</g>

<style>
	/* Timeline: he pops up (0.2s), "A Festivus for the rest of us!" (0.4–2s),
	   then the grievances from 2.2s, staying while the house is hovered. */
	/* the pole wobbles on its stand, swinging less and less */
	.sway {
		transform-box: fill-box;
		transform-origin: 50% 100%;
	}
	.active .sway {
		animation: sway 2.6s ease-in-out 0.3s;
	}
	@keyframes sway {
		0%,
		100% {
			transform: rotate(0deg);
		}
		12% {
			transform: rotate(7deg);
		}
		28% {
			transform: rotate(-5.5deg);
		}
		44% {
			transform: rotate(4deg);
		}
		60% {
			transform: rotate(-2.5deg);
		}
		76% {
			transform: rotate(1.4deg);
		}
		90% {
			transform: rotate(-0.6deg);
		}
	}
	.stand {
		fill: #8d949e;
	}
	.pole {
		fill: #b4bac4;
		stroke: #8d949e;
		stroke-width: 0.3;
	}
	.shine {
		fill: #f4f7fb;
		opacity: 0.8;
	}
	.glint {
		fill: #fff;
		opacity: 0;
	}
	.active .glint {
		animation: glint 1.2s ease-in-out 0.2s;
	}
	@keyframes glint {
		0% {
			opacity: 0;
			transform: translateY(0);
		}
		30% {
			opacity: 0.9;
		}
		100% {
			opacity: 0;
			transform: translateY(28px);
		}
	}
	.room {
		fill: #6b5a48;
		opacity: 0;
	}
	.active .room {
		opacity: 1;
	}
	.cardigan {
		fill: #7a2a2a;
	}
	.skin {
		fill: #f1c7a6;
	}
	.hair {
		fill: #b8956f;
	}
	.sides {
		fill: none;
		stroke: #b8956f;
		stroke-width: 0.9;
		stroke-linecap: round;
	}
	.eye {
		fill: #2a2a30;
	}
	.brow {
		fill: none;
		stroke: #8a6a4a;
		stroke-width: 0.8;
		stroke-linecap: round;
	}
	.mouth {
		fill: #5a2a2a;
	}
	.shirt {
		fill: #fffbf3;
	}
	.collar {
		fill: #f4f7fb;
	}
	.arm {
		stroke: #7a2a2a;
		stroke-width: 1.6;
		stroke-linecap: round;
	}
	.man {
		transform: translateY(16px);
	}
	.active .man {
		animation: rise 0.35s ease-out 0.2s forwards;
	}
	@keyframes rise {
		to {
			transform: translateY(0);
		}
	}
	.fist {
		transform-box: fill-box;
		transform-origin: 0% 100%;
	}
	.active .fist {
		animation: shake 0.25s ease-in-out 2.2s infinite alternate;
	}
	@keyframes shake {
		from {
			transform: rotate(-12deg);
		}
		to {
			transform: rotate(10deg);
		}
	}
	.speech {
		fill: #fffbf3;
		stroke: rgb(0 0 0 / 0.15);
		stroke-width: 0.5;
	}
	.txt {
		font-family: var(--font-secondary);
		font-size: 5.2px;
		font-weight: 700;
		fill: #0f1f38;
	}
	.say {
		opacity: 0;
	}
	.active .say.one {
		animation: say-one 2s ease-out 0.4s forwards;
	}
	.active .say.two {
		animation: say-two 0.3s ease-out 2.2s forwards;
	}
	@keyframes say-one {
		0% {
			opacity: 0;
		}
		10%,
		85% {
			opacity: 1;
		}
		100% {
			opacity: 0;
		}
	}
	@keyframes say-two {
		to {
			opacity: 1;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.active .man,
		.active .sway,
		.active .fist,
		.active .glint,
		.active .say {
			animation: none;
		}
		.active .man {
			transform: none;
		}
		.active .say.two {
			opacity: 1;
		}
	}
</style>
