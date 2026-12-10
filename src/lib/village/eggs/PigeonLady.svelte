<svelte:options namespace="svg" />

<script>
	// Home Alone 2 (house 22, pointed roof), kept subtle: a generic figure and the
	// telling props. On hover: a woman in a layered coat, scarf and woolly hat leans
	// out of the middle top window and scatters crumbs; pigeons fly in from both
	// sides and settle along the roof and the sills, then on her arm and her hat.
	// w: house width; roofAt(x): y of the roof surface (snow included) at local x;
	// cols: window x's; cy: top floor window y; wh: window height;
	// ground: [x, y] of each ground-floor window (pigeons on those sills too).
	let { w, roofAt, cols, cy, wh, ground = [], active = false } = $props();

	const K = 1.85; // characters are drawn bigger than life, at the same scale on every house
	const uid = $props.id();

	const lady = $derived({ cx: cols[Math.floor(cols.length / 2)], sill: cy + wh / 2 });

	// where each pigeon lands, and when; they fly in from the nearer side
	const pigeons = $derived.by(() => {
		const spots = [
			{ x: w * 0.15, y: roofAt(w * 0.15), d: 1.0 },
			{ x: w * 0.9, y: roofAt(w * 0.9), d: 1.2 },
			{ x: w * 0.42, y: roofAt(w * 0.42), d: 1.5 },
			{ x: w * 0.74, y: roofAt(w * 0.74), d: 1.7 },
			{ x: cols[0] - 2, y: lady.sill, d: 1.9 },
			{ x: cols.at(-1) + 2, y: lady.sill, d: 2.1 },
			{ x: w * 0.58, y: roofAt(w * 0.58), d: 2.4 },
			{ x: lady.cx + 6.3 * K, y: lady.sill - 7.5 * K, d: 2.7 }, // on her arm
			{ x: lady.cx - 0.3 * K, y: lady.sill - 13.1 * K, d: 3.2 }, // on her hat
			// ...and more keep coming
			{ x: w * 0.36, y: roofAt(w * 0.36), d: 1.35 },
			{ x: w * 0.5, y: roofAt(w * 0.5), d: 2.0 },
			{ x: w * 0.66, y: roofAt(w * 0.66), d: 2.25 },
			{ x: w * 0.82, y: roofAt(w * 0.82), d: 1.6 },
			{ x: cols[0] + 4, y: lady.sill, d: 2.55 },
			{ x: cols.at(-1) - 4, y: lady.sill, d: 2.9 },
			...ground.map(([x, y], i) => ({ x: x + (i ? 2 : -2), y: y + wh / 2, d: 3.0 + i * 0.3 })),
			{ x: lady.cx - 3.2 * K, y: lady.sill - 6.6 * K, d: 3.5 } // on her other shoulder
		];
		return spots.map((p, i) => {
			const fromRight = p.x > w / 2;
			// in the pigeon's own (scaled, maybe mirrored) units
			const fx = (fromRight ? 90 : -90) - (i % 3) * 8;
			const fy = -50 - (i % 4) * 10;
			return {
				...p,
				flip: fromRight, // face the way it's flying
				fx: (fromRight ? -fx : fx) / K,
				fy: fy / K,
				peck: 0.9 + (i % 3) * 0.35
			};
		});
	});

	// crumbs thrown from her hand
	const CRUMBS = [
		[3, 1.5],
		[5, 3],
		[7, 2],
		[4.5, 5],
		[8.5, 4.5],
		[6, 6.5]
	];
</script>

{#snippet pigeon()}
	<path d="M-2.3,-1.5L-3.7,-1.1L-3.5,-2Z" class="tail" />
	<path d="M-0.4,-0.5L-0.5,0M0.3,-0.5L0.4,0" class="feet" />
	<ellipse cx="-0.6" cy="-1.6" rx="2" ry="1.15" class="body" />
	<path d="M0.5,-2.1Q1,-2.6 1,-3.1" class="sheen" />
	<circle cx="1.1" cy="-3.2" r="0.75" class="head" />
	<circle cx="1.38" cy="-3.32" r="0.17" class="eye" />
	<path d="M1.8,-3.25L2.45,-3.05L1.8,-2.9Z" class="beak" />
	<g class="wing">
		<path d="M-2.1,-1.9Q-0.6,-2.7 0.5,-1.9Q-0.6,-1.2 -2.1,-1.4Z" class="wing-fill" />
		<path d="M-1.6,-1.75L-0.6,-1.95M-1.4,-1.5L-0.4,-1.7" class="bar" />
	</g>
{/snippet}

<g class="pigeons" class:active aria-hidden="true">
	<!-- the woman at the middle window, cut off at the sill -->
	<g transform={`translate(${lady.cx},${cy})`}>
		<clipPath id={`${uid}-sill`}>
			<rect x="-30" y="-60" width="60" height={60 + wh / 2} />
		</clipPath>
		<g clip-path={`url(#${uid}-sill)`}>
			<g transform={`translate(0,${wh / 2}) scale(${K})`}>
				<g class="pop">
					<!-- layered old coat -->
					<path d="M-3.6,0V-4.4Q-3.6,-6.8 0,-7Q3.6,-6.8 3.6,-4.4V0Z" class="coat" />
					<path d="M-3.4,-2.6Q0,-1.8 3.4,-2.6M-0.4,-6.8L-0.8,0" class="seam" />
					<!-- a paper bag of crumbs in her other hand -->
					<path d="M-3.6,-3.6L-3.4,-6.2H-1.6L-1.4,-3.6Z" class="bag" />
					<path d="M-2.9,-5.2L-1.9,-4.9" class="seam" />
					<!-- scarf -->
					<path d="M-2.3,-6.9Q0,-5.5 2.3,-6.9L2.1,-6Q0,-4.7 -2.1,-6Z" class="scarf" />
					<path d="M1.2,-5.6L1.6,-3.4L0.6,-3.5Z" class="scarf" />
					<!-- frizzy hair, a kind face -->
					<path
						d="M-2.4,-10Q-3.3,-9.4 -2.8,-8.6Q-3.4,-7.9 -2.5,-7.4M2.4,-10Q3.3,-9.4 2.8,-8.6Q3.4,-7.9 2.5,-7.4"
						class="frizz"
					/>
					<circle cx="0" cy="-9.2" r="2.2" class="skin" />
					<circle cx="-0.8" cy="-9.4" r="0.25" class="ink" />
					<circle cx="0.8" cy="-9.4" r="0.25" class="ink" />
					<path d="M-0.7,-8.2Q0,-7.7 0.7,-8.2" class="line" />
					<circle cx="-1.3" cy="-8.6" r="0.4" class="cheek" />
					<circle cx="1.3" cy="-8.6" r="0.4" class="cheek" />
					<!-- woolly hat -->
					<path d="M-2.5,-9.9Q-2.6,-13 0,-13.1Q2.6,-13 2.5,-9.9Q0,-10.7 -2.5,-9.9Z" class="hat" />
					<path d="M-2.5,-10Q0,-10.8 2.5,-10" class="brim" />
					<!-- her arm, out with the crumbs -->
					<g class="reach">
						<path d="M2.9,-5.8L6.2,-6.9" class="sleeve" />
						<circle cx="6.5" cy="-7" r="0.8" class="skin" />
					</g>
				</g>
			</g>
		</g>
	</g>

	<!-- crumbs, tossed twice -->
	<g transform={`translate(${lady.cx + 6.5 * K},${lady.sill - 7 * K})`}>
		{#each CRUMBS as [dx, dy], i (i)}
			<circle
				r="0.55"
				class="crumb"
				style:--dx={`${dx * (i % 2 ? 1 : -0.6)}px`}
				style:--dy={`${dy}px`}
			/>
		{/each}
	</g>

	<!-- the pigeons -->
	{#each pigeons as p, i (i)}
		<g transform={`translate(${p.x},${p.y}) scale(${p.flip ? -K : K},${K})`}>
			<g
				class="bird"
				style:--fx={`${p.fx}px`}
				style:--fy={`${p.fy}px`}
				style:--d={`${p.d}s`}
				style:--peck={`${p.peck}s`}
			>
				<g class="peck">{@render pigeon()}</g>
			</g>
		</g>
	{/each}
</g>

<style>
	.coat {
		fill: #6b5a48;
		stroke: #2a1a10;
		stroke-width: 0.25;
	}
	.seam {
		fill: none;
		stroke: #4a3d30;
		stroke-width: 0.25;
	}
	.bag {
		fill: #c9a774;
		stroke: #7a5a32;
		stroke-width: 0.2;
	}
	.scarf {
		fill: #8c3b3b;
		stroke: #2a1a10;
		stroke-width: 0.2;
	}
	.frizz {
		fill: none;
		stroke: #9b8a76;
		stroke-width: 1;
		stroke-linecap: round;
	}
	.skin {
		fill: #ecc8a8;
		stroke: #2a1a10;
		stroke-width: 0.25;
	}
	.ink {
		fill: #2a1a10;
	}
	.line {
		fill: none;
		stroke: #2a1a10;
		stroke-width: 0.25;
		stroke-linecap: round;
	}
	.cheek {
		fill: #e0907e;
		opacity: 0.6;
	}
	.hat {
		fill: #6f7a52;
		stroke: #2a1a10;
		stroke-width: 0.25;
	}
	.brim {
		fill: none;
		stroke: #535c3c;
		stroke-width: 0.7;
		stroke-linecap: round;
	}
	.sleeve {
		fill: none;
		stroke: #6b5a48;
		stroke-width: 1.5;
		stroke-linecap: round;
	}
	.crumb {
		fill: #d9b98a;
		opacity: 0;
	}
	.tail {
		fill: #6f7480;
	}
	.feet {
		fill: none;
		stroke: #d07a6e;
		stroke-width: 0.28;
		stroke-linecap: round;
	}
	.body {
		fill: #a1a7b1;
		stroke: #4b4f57;
		stroke-width: 0.15;
	}
	.sheen {
		fill: none;
		stroke: #5f9e86;
		stroke-width: 0.5;
		stroke-linecap: round;
	}
	.head {
		fill: #8a909a;
		stroke: #4b4f57;
		stroke-width: 0.12;
	}
	.eye {
		fill: #d76b2a;
	}
	.beak {
		fill: #3b3b3b;
	}
	.wing-fill {
		fill: #7d838e;
		stroke: #4b4f57;
		stroke-width: 0.12;
	}
	.bar {
		fill: none;
		stroke: #3f434a;
		stroke-width: 0.18;
	}

	/* hidden until hovered */
	.pop {
		transform: translateY(18px);
	}
	.bird {
		opacity: 0;
	}

	/* she leans out with her bag of crumbs */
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
	/* ...and throws: arm out, twice */
	.reach {
		transform-origin: 2.9px -5.8px;
		transform: rotate(40deg);
	}
	.active .reach {
		animation: reach 1.4s ease-in-out 0.6s both;
	}
	@keyframes reach {
		0% {
			transform: rotate(40deg);
		}
		20%,
		45% {
			transform: rotate(-12deg);
		}
		60% {
			transform: rotate(6deg);
		}
		80%,
		100% {
			transform: none;
		}
	}
	.active .crumb {
		animation:
			toss 0.9s ease-in 0.85s,
			toss 0.9s ease-in 1.75s forwards;
	}
	@keyframes toss {
		0% {
			opacity: 1;
			transform: none;
		}
		100% {
			opacity: 0;
			transform: translate(var(--dx), calc(var(--dy) + 8px));
		}
	}

	/* the pigeons fly in, flapping, and land */
	.active .bird {
		animation: fly-in 1.1s cubic-bezier(0.2, 0.7, 0.4, 1) var(--d) both;
	}
	@keyframes fly-in {
		0% {
			opacity: 0;
			transform: translate(var(--fx), var(--fy));
		}
		12% {
			opacity: 1;
		}
		100% {
			opacity: 1;
			transform: none;
		}
	}
	.wing {
		transform-origin: -0.6px -1.8px;
	}
	.active .wing {
		animation: flap 0.11s ease-in-out var(--d) 10 alternate;
	}
	@keyframes flap {
		from {
			transform: scaleY(1);
		}
		to {
			transform: scaleY(-1.6);
		}
	}
	/* ...then bob and peck */
	.peck {
		transform-origin: 0 0;
	}
	.active .peck {
		animation: peck var(--peck) ease-in-out calc(var(--d) + 1.2s) infinite alternate;
	}
	@keyframes peck {
		0%,
		60% {
			transform: none;
		}
		100% {
			transform: rotate(22deg);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.active .pop,
		.active .reach,
		.active .crumb,
		.active .bird,
		.active .wing,
		.active .peck {
			animation: none;
		}
		/* hovered: she's out, the pigeons already settled */
		.active .pop,
		.active .reach {
			transform: none;
		}
		.active .bird {
			opacity: 1;
		}
	}
</style>
