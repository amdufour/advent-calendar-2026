<svelte:options namespace="svg" />

<script>
	// Elf, up top (house 15; the revolving-door gag at the ground floor is hidden in
	// most layouts). Kept subtle: a grown man in a green elf suit, not the actor.
	// On hover: he leans out of the middle top window, beaming; paper chains and
	// paper snowflakes pop up across the front, rippling out from his window (he
	// decorates the whole store overnight); then a raccoon pops out of the gutter,
	// he reaches out for a hug, and it leaps onto his head and clings to his hat.
	// cols: window x's; floorsY: upper floors' window y's (bottom to top);
	// win: [width, height] of a window; eave: y of the top of the wall;
	// ground: [x, y] of each ground-floor window (they get a paper chain too).
	let { w, cols, floorsY, win, eave, ground = [], active = false } = $props();

	const K = 1.85; // characters are drawn bigger than life, at the same scale on every house
	const uid = $props.id();

	const mid = $derived(Math.floor(cols.length / 2));
	const buddy = $derived({ cx: cols[mid], cy: floorsY.at(-1), wh: win[1] });
	const sill = $derived(buddy.cy + buddy.wh / 2);

	// the decorations: a paper chain over each window, and a paper snowflake between
	// windows; each pops up after a delay that grows with its distance from his window
	const decor = $derived.by(() => {
		const gap = cols.length > 1 ? cols[1] - cols[0] : w / 2;
		const flakeXs = [
			cols[0] - gap / 2,
			...cols.slice(1).map((x, i) => (x + cols[i]) / 2),
			cols.at(-1) + gap / 2
		];
		const items = [];
		// a big paper chain swagged across the top of a window
		const chain = (cx, cy) => {
			const top = cy - win[1] / 2 - 3;
			const x0 = cx - win[0] / 2 - 2.5;
			const x1 = cx + win[0] / 2 + 2.5;
			const n = 8;
			const links = Array.from({ length: n }, (_, i) => {
				const t = (i + 0.5) / n;
				return [x0 + (x1 - x0) * t, top + 6 * 4 * t * (1 - t)];
			});
			items.push({ kind: 'chain', x: cx, y: top, links });
		};
		for (const cy of floorsY) {
			const top = cy - win[1] / 2 - 2.5;
			for (const cx of cols) chain(cx, cy);
			for (const fx of flakeXs) items.push({ kind: 'flake', x: fx, y: cy - 1, top });
		}
		for (const [gx, gy] of ground) chain(gx, gy);
		return items.map((it) => ({
			...it,
			delay: 0.7 + Math.hypot(it.x - buddy.cx, (it.y - buddy.cy) * 1.4) / 70
		}));
	});
	const LINK_COLORS = ['#d9262f', '#3f9a4a', '#f2c230'];

	// the raccoon: up out of the gutter over the next window, then onto his hat
	const gutter = $derived({ x: cols[Math.min(cols.length - 1, mid + 1)], y: eave });
	const hat = $derived({ x: buddy.cx + 0.4 * K, y: sill - 12.4 * K });
	const leap = $derived({ x: hat.x - gutter.x, y: hat.y - gutter.y });
</script>

<g class="buddy" class:active aria-hidden="true">
	<!-- paper chains and snowflakes -->
	{#each decor as d, i (i)}
		<g class="deco" style:--d={`${d.delay}s`}>
			{#if d.kind === 'chain'}
				<g class="drop" style:transform-origin={`${d.x}px ${d.y}px`}>
					{#each d.links as [lx, ly], j (j)}
						<ellipse
							cx={lx}
							cy={ly}
							rx="1.9"
							ry="1.2"
							fill={LINK_COLORS[(i + j) % 3]}
							class="link"
						/>
					{/each}
				</g>
			{:else}
				<g class="drop" style:transform-origin={`${d.x}px ${d.top}px`}>
					<path d={`M${d.x},${d.top}V${d.y - 2.6}`} class="thread" />
					<g transform={`translate(${d.x},${d.y})`}>
						<g class="twirl" style:--d={`${d.delay}s`}>
							<path
								d="M0,-2.6V2.6M-2.25,-1.3L2.25,1.3M-2.25,1.3L2.25,-1.3M-0.6,-2.1L0,-1.5L0.6,-2.1M-0.6,2.1L0,1.5L0.6,2.1M-2.1,-0.6L-1.35,-0.75L-1.5,-1.5M2.1,0.6L1.35,0.75L1.5,1.5M-2.1,0.6L-1.35,0.75L-1.5,1.5M2.1,-0.6L1.35,-0.75L1.5,-1.5"
								class="flake-edge"
							/>
							<path
								d="M0,-2.6V2.6M-2.25,-1.3L2.25,1.3M-2.25,1.3L2.25,-1.3M-0.6,-2.1L0,-1.5L0.6,-2.1M-0.6,2.1L0,1.5L0.6,2.1M-2.1,-0.6L-1.35,-0.75L-1.5,-1.5M2.1,0.6L1.35,0.75L1.5,1.5M-2.1,0.6L-1.35,0.75L-1.5,1.5M2.1,-0.6L1.35,-0.75L1.5,-1.5"
								class="flake"
							/>
						</g>
					</g>
				</g>
			{/if}
		</g>
	{/each}

	<!-- the man in the elf suit, leaning out of the middle top window -->
	<g transform={`translate(${buddy.cx},${buddy.cy})`}>
		<clipPath id={`${uid}-sill`}>
			<rect x="-30" y="-60" width="60" height={60 + buddy.wh / 2} />
		</clipPath>
		<g clip-path={`url(#${uid}-sill)`}>
			<g transform={`translate(0,${buddy.wh / 2}) scale(${K})`}>
				<g class="pop">
					<g class="wobble">
						<path d="M-3.2,0V-4.6Q-3.2,-6.8 0,-7Q3.2,-6.8 3.2,-4.6V0Z" class="suit" />
						<rect x="-3.2" y="-2.4" width="6.4" height="0.8" class="belt" />
						<path d="M-2.1,-6.8L0,-5.2L2.1,-6.8" class="collar" />
						<g class="arm arm-l">
							<path d="M-2.8,-5.8L-5,-8.8" class="sleeve" />
							<circle cx="-5.1" cy="-9" r="0.8" class="skin" />
						</g>
						<g class="arm arm-r">
							<path d="M2.8,-5.8L5,-8.8" class="sleeve" />
							<circle cx="5.1" cy="-9" r="0.8" class="skin" />
						</g>
						<!-- a big happy face -->
						<circle cx="0" cy="-9.8" r="2.5" class="skin" />
						<path d="M-2.4,-10.2Q-2.5,-12 -1,-12.2M2.4,-10.2Q2.5,-12 1,-12.2" class="hair" />
						<path
							d="M-1.4,-11.2Q-0.9,-11.6 -0.4,-11.2M0.4,-11.2Q0.9,-11.6 1.4,-11.2"
							class="line"
						/>
						<circle cx="-0.9" cy="-10.3" r="0.28" class="ink" />
						<circle cx="0.9" cy="-10.3" r="0.28" class="ink" />
						<path d="M-1.3,-9Q0,-7.4 1.3,-9Z" class="grin" />
						<path d="M-1.1,-8.9H1.1" class="teeth" />
						<!-- pointy elf hat with a yellow band, tip flopping over -->
						<path d="M-2.6,-11.4Q-1.4,-15.6 1.6,-17.2Q1.1,-14.4 2.6,-11.4Z" class="hat" />
						<path d="M-2.7,-11.4Q0,-12.2 2.7,-11.4" class="band" />
					</g>
				</g>
			</g>
		</g>
	</g>

	<!-- the raccoon: up out of the gutter, then a leap onto his hat -->
	<g transform={`translate(${gutter.x},${gutter.y})`}>
		<g class="leap-x" style:--lx={`${leap.x}px`}>
			<g class="leap-y" style:--ly={`${leap.y}px`}>
				<clipPath id={`${uid}-gutter`}>
					<rect x="-30" y="-30" width="60" height="30" />
				</clipPath>
				<g clip-path={`url(#${uid}-gutter)`}>
					<g transform={`scale(${K})`}>
						<g class="raccoon">
							<g class="cling">
								<path d="M2.6,-1.2Q5,-1.4 5.6,-3.2" class="tail" />
								<path d="M2.6,-1.2Q5,-1.4 5.6,-3.2" class="tail-rings" />
								<ellipse cx="0.8" cy="-1.6" rx="2.8" ry="1.7" class="fur" />
								<ellipse cx="-2.4" cy="-0.3" rx="0.6" ry="0.4" class="paw" />
								<ellipse cx="0.6" cy="-0.1" rx="0.6" ry="0.4" class="paw" />
								<path
									d="M-3.5,-3.4L-3.3,-4.5L-2.6,-3.8ZM-1.8,-3.8L-1.4,-4.6L-1,-3.6Z"
									class="fur"
								/>
								<circle cx="-2.2" cy="-2.6" r="1.5" class="face" />
								<path
									d="M-3.6,-2.8Q-2.2,-3.6 -0.8,-2.9L-0.9,-2.3Q-2.2,-2.9 -3.5,-2.2Z"
									class="mask"
								/>
								<circle cx="-2.8" cy="-2.65" r="0.22" class="glint" />
								<circle cx="-1.6" cy="-2.7" r="0.22" class="glint" />
								<ellipse cx="-3.4" cy="-1.9" rx="0.55" ry="0.4" class="snout" />
								<circle cx="-3.9" cy="-2" r="0.2" class="ink" />
							</g>
						</g>
					</g>
				</g>
			</g>
		</g>
	</g>
</g>

<style>
	.ink {
		fill: #2a1a10;
	}
	.line {
		fill: none;
		stroke: #2a1a10;
		stroke-width: 0.25;
		stroke-linecap: round;
	}
	.skin {
		fill: #f3cfa8;
		stroke: #2a1a10;
		stroke-width: 0.25;
	}
	.hair {
		fill: none;
		stroke: #6b4226;
		stroke-width: 0.8;
		stroke-linecap: round;
	}
	.suit,
	.hat {
		fill: #3f9a4a;
		stroke: #2a1a10;
		stroke-width: 0.25;
	}
	.sleeve {
		fill: none;
		stroke: #3f9a4a;
		stroke-width: 1.4;
		stroke-linecap: round;
	}
	.collar,
	.band {
		fill: none;
		stroke: #f2c230;
		stroke-width: 0.8;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.belt {
		fill: #2a1a10;
	}
	.grin {
		fill: #5a1e1e;
	}
	.teeth {
		stroke: #fff;
		stroke-width: 0.35;
	}
	.link {
		stroke: #fff6e6;
		stroke-width: 0.3;
	}
	.thread {
		fill: none;
		stroke: #fff6e6;
		stroke-width: 0.25;
		opacity: 0.8;
	}
	.flake,
	.flake-edge {
		fill: none;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.flake {
		stroke: #fff;
		stroke-width: 0.45;
	}
	.flake-edge {
		stroke: #9aa7b8;
		stroke-width: 0.95;
	}
	.fur {
		fill: #8e8e98;
		stroke: #3a3a40;
		stroke-width: 0.25;
	}
	.face {
		fill: #a4a4ae;
		stroke: #3a3a40;
		stroke-width: 0.25;
	}
	.mask {
		fill: #2a2a30;
	}
	.glint {
		fill: #fff;
	}
	.snout {
		fill: #e4e4ea;
	}
	.paw {
		fill: #3a3a40;
	}
	.tail,
	.tail-rings {
		fill: none;
		stroke-linecap: round;
		stroke-width: 1.1;
	}
	.tail {
		stroke: #8e8e98;
	}
	.tail-rings {
		stroke: #3a3a40;
		stroke-dasharray: 0.5 0.5;
	}

	/* hidden until hovered */
	.pop {
		transform: translateY(18px);
	}
	.deco,
	.raccoon {
		opacity: 0;
	}
	.drop {
		transform: scaleY(0);
	}

	/* he leans out, beaming, arms up */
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

	/* the decorations ripple out from his window */
	.active .deco {
		animation: show 0.01s linear var(--d) forwards;
	}
	@keyframes show {
		to {
			opacity: 1;
		}
	}
	.active .drop {
		animation: drop 0.35s cubic-bezier(0.3, 1.6, 0.5, 1) var(--d) both;
	}
	@keyframes drop {
		from {
			transform: scaleY(0);
		}
		to {
			transform: none;
		}
	}
	.active .twirl {
		animation: twirl 2.4s ease-in-out calc(var(--d) + 0.3s) infinite alternate;
	}
	@keyframes twirl {
		from {
			transform: rotate(-18deg);
		}
		to {
			transform: rotate(18deg);
		}
	}

	/* a raccoon pops out of the gutter... */
	.raccoon {
		transform: translateY(6px);
	}
	.active .raccoon {
		animation: peek 0.4s ease-out 2.3s both;
	}
	@keyframes peek {
		from {
			opacity: 1;
			transform: translateY(6px);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	/* ...he reaches out to hug it... */
	.arm-l {
		transform-origin: -2.8px -5.8px;
	}
	.arm-r {
		transform-origin: 2.8px -5.8px;
	}
	.active .arm-r {
		animation: reach 0.4s ease-out 2.7s both;
	}
	@keyframes reach {
		to {
			transform: rotate(35deg);
		}
	}
	/* ...and it leaps onto his head */
	.active .leap-x {
		animation: leap-x 0.5s linear 3.1s both;
	}
	@keyframes leap-x {
		to {
			transform: translateX(var(--lx));
		}
	}
	.active .leap-y {
		animation: leap-y 0.5s linear 3.1s both;
	}
	@keyframes leap-y {
		0% {
			transform: none;
			animation-timing-function: ease-out;
		}
		40% {
			transform: translateY(-8px);
			animation-timing-function: ease-in;
		}
		100% {
			transform: translateY(var(--ly));
		}
	}
	/* he staggers about with it clinging to his hat, arms flailing */
	.wobble {
		transform-origin: 0 0;
	}
	.active .wobble {
		animation: stagger 0.5s ease-in-out 3.6s infinite alternate;
	}
	@keyframes stagger {
		from {
			transform: rotate(-5deg);
		}
		to {
			transform: rotate(5deg);
		}
	}
	.active .arm-l {
		animation: flail 0.25s ease-in-out 3.6s infinite alternate;
	}
	.active .arm-r {
		animation:
			reach 0.4s ease-out 2.7s both,
			flail 0.25s ease-in-out 3.6s infinite alternate-reverse;
	}
	@keyframes flail {
		from {
			transform: rotate(-25deg);
		}
		to {
			transform: rotate(25deg);
		}
	}
	.cling {
		transform-origin: 0 0;
	}
	.active .cling {
		animation: stagger 0.5s ease-in-out 3.6s infinite alternate;
	}

	@media (prefers-reduced-motion: reduce) {
		.active * {
			animation: none !important;
		}
		/* hovered: all decorated, raccoon on his hat */
		.active .pop,
		.active .drop {
			transform: none;
		}
		.active .deco,
		.active .raccoon {
			opacity: 1;
		}
		.active .raccoon {
			transform: none;
		}
		.active .leap-x {
			transform: translateX(var(--lx));
		}
		.active .leap-y {
			transform: translateY(var(--ly));
		}
	}
</style>
