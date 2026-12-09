<script>
	// Marine genes: the deep sea's living library along the whole strip: hydrothermal vents with
	// their tubeworms and yeti crabs, glass sponges, bamboo corals, anemones, sea pens, sea pigs
	// and brittle stars on the floor, grenadiers and jellies drifting above; in the middle, a
	// sample tube glowing with what was collected. Near species low and big, far ones higher up
	// the slope, smaller and fainter. Same style as the village's easter eggs; it moves while
	// `active`.
	let { active = false } = $props();
	const uid = $props.id();

	function random(seed = 7) {
		return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
	}
	const rnd = random(31);

	const KINDS = ['vent', 'sponge', 'coral', 'anemone', 'pen', 'pig', 'star', 'crab', 'worms'];
	// along the floor: a species every ~38 units, shuffled; the middle kept for the sample tube
	const FLOOR = Array.from({ length: 58 }, (_, i) => {
		const near = rnd();
		return {
			kind: KINDS[Math.floor(rnd() * KINDS.length)],
			x: -1050 + i * 38 + rnd() * 20,
			y: 80 + near * 9,
			s: 0.55 + near * 0.55,
			far: near < 0.35,
			d: -rnd() * 4
		};
	})
		.filter((f) => f.x < 70 || f.x > 140)
		.sort((a, b) => a.y - b.y);
	// drifting above: grenadiers and jellies
	const SWIMMERS = Array.from({ length: 24 }, () => {
		const near = rnd();
		return {
			kind: rnd() < 0.55 ? 'fish' : 'jelly',
			x: -1000 + rnd() * 2200,
			y: 14 + rnd() * 46,
			s: 0.5 + near * 0.6,
			far: near < 0.4,
			dir: rnd() < 0.5 ? 1 : -1,
			dur: 10 + rnd() * 10,
			d: -rnd() * 20
		};
	}).sort((a, b) => a.s - b.s);
</script>

{#snippet species(/** @type {string} */ kind)}
	<!-- each drawn standing on the floor at 0,0 -->
	{#if kind === 'vent'}
		<g class="shimmer">
			<path d="M-2,-24 q-2,-5 0,-10 t0,-10" class="heat" />
			<path d="M2,-24 q2,-5 0,-10 t0,-10" class="heat" />
		</g>
		<path d="M-8,0 L-4,-22 Q0,-26 4,-22 L8,0 Z" fill="#3a343f" class="edge" />
		<path d="M-3.5,-22 Q0,-24 3.5,-22" fill="none" stroke="#d36135" stroke-width="1.4" />
		<path d="M-6,-10 Q0,-13 6,-9" fill="none" stroke="#2a1a10" stroke-width="0.5" />
	{:else if kind === 'worms'}
		{#each [-5, -2, 1, 4, 6.5] as wx, i (wx)}
			<g class="sway" style:--w={`${i * 0.3}s`}>
				<path
					d={`M${wx},0 V${-12 - (i % 3) * 3}`}
					stroke="#f2fbfc"
					stroke-width="2.2"
					class="tube"
				/>
				<ellipse cx={wx} cy={-13.4 - (i % 3) * 3} rx="1.8" ry="2.4" fill="#d8315b" class="edge" />
			</g>
		{/each}
	{:else if kind === 'sponge'}
		<!-- a glass sponge: a pale vase, latticed -->
		<path
			d="M-3,0 Q-5,-10 -6,-22 Q-3,-24 0,-24 Q3,-24 6,-22 Q5,-10 3,0 Z"
			fill="#f1f3cf"
			class="edge"
		/>
		<path d="M-4.8,-8 H4.8 M-5.4,-15 H5.4 M-2,-23 L-1,0 M2,-23 L1,0" class="lattice" />
		<ellipse cx="0" cy="-22.6" rx="5.6" ry="1.2" fill="#cacf85" class="edge" />
	{:else if kind === 'coral'}
		<!-- a bamboo coral: branching, white joints, glowing tips -->
		<g class="sway" style:--w="0.4s">
			<path
				d="M0,0 V-14 M0,-8 L-6,-16 M0,-11 L5,-20 M-6,-16 L-8,-22 M5,-20 L8,-25 M0,-14 L1,-24"
				class="branch"
			/>
			{#each [[0, -8], [0, -11], [-6, -16], [5, -20]] as [jx, jy], i (i)}
				<circle cx={jx} cy={jy} r="0.8" fill="#f2fbfc" />
			{/each}
			{#each [[-8, -22], [8, -25], [1, -24]] as [tx, ty], i (i)}
				<circle cx={tx} cy={ty} r="1.4" fill="#ffb7c3" class="glow-tip" />
			{/each}
		</g>
	{:else if kind === 'anemone'}
		<g class="sway" style:--w="0.2s">
			{#each [-50, -25, 0, 25, 50] as a (a)}
				<path
					d={`M0,-8 q${a / 10},-4 ${a / 6},-8`}
					stroke="#f87575"
					stroke-width="1.4"
					fill="none"
					stroke-linecap="round"
				/>
			{/each}
		</g>
		<path d="M-3,0 V-7 Q0,-9.4 3,-7 V0 Z" fill="#d8315b" class="edge" />
	{:else if kind === 'pen'}
		<!-- a sea pen: a feather on a stalk -->
		<g class="sway" style:--w="0.6s">
			<path d="M0,0 V-24" stroke="#e6aa68" stroke-width="1" />
			<path d="M0,-8 Q-5,-14 -2,-24 Q0,-26 2,-24 Q5,-14 0,-8 Z" fill="#ffc857" class="edge" />
			<path
				d="M0,-10 L-2.6,-14 M0,-14 L-2.8,-18 M0,-18 L-2.2,-21 M0,-10 L2.6,-14 M0,-14 L2.8,-18 M0,-18 L2.2,-21"
				class="lattice"
			/>
		</g>
	{:else if kind === 'pig'}
		<!-- a sea pig (a sea cucumber) on its tube feet -->
		<g class="trundle">
			<path
				d="M-7,-2 Q-8,-7 -2,-7.5 Q6,-8 7.4,-3 Q7,-1 3,-1 H-4 Q-7,-1 -7,-2 Z"
				fill="#ffb7c3"
				class="edge"
			/>
			<path d="M-5,-7 l-1.2,-3 M-3,-7.4 l-0.4,-3.2 M5,-6.6 l1,-2.6" class="feeler" />
			<path d="M-5,-1 v1 M-2,-1 v1 M1,-1 v1 M4,-1 v1" class="feeler" />
			<circle cx="6" cy="-4" r="0.5" fill="#2a1a10" />
		</g>
	{:else if kind === 'star'}
		<!-- a brittle star, flat on the floor, arms curling -->
		<g class="curl">
			{#each [0, 72, 144, 216, 288] as a (a)}
				<path
					d={`M0,-1 q${5 * Math.cos((a * Math.PI) / 180)},${1.2 * Math.sin((a * Math.PI) / 180)} ${9 * Math.cos(((a + 20) * Math.PI) / 180)},${2 * Math.sin(((a + 20) * Math.PI) / 180)}`}
					stroke="#e6aa68"
					stroke-width="1"
					fill="none"
					stroke-linecap="round"
				/>
			{/each}
			<ellipse cx="0" cy="-1" rx="2.2" ry="1.1" fill="#d36135" class="edge" />
		</g>
	{:else if kind === 'crab'}
		<!-- a yeti crab: pale, with hairy claws -->
		<g class="scuttle">
			<path d="M-4,-3 l-3,3 M-2,-2 l-2,2 M4,-3 l3,3 M2,-2 l2,2" class="feeler" />
			<ellipse cx="0" cy="-4" rx="4.4" ry="2.8" fill="#f2fbfc" class="edge" />
			<path
				d="M-4,-5 Q-8,-8 -9,-5"
				fill="none"
				stroke="#ded3de"
				stroke-width="2.4"
				stroke-linecap="round"
			/>
			<path
				d="M4,-5 Q8,-8 9,-5"
				fill="none"
				stroke="#ded3de"
				stroke-width="2.4"
				stroke-linecap="round"
			/>
			<path
				d="M-9.6,-6 l-0.8,-1 M-8.6,-7.2 l-0.4,-1.2 M9.6,-6 l0.8,-1 M8.6,-7.2 l0.4,-1.2"
				class="feeler"
			/>
			<circle cx="-1.4" cy="-6.4" r="0.5" fill="#2a1a10" />
			<circle cx="1.4" cy="-6.4" r="0.5" fill="#2a1a10" />
		</g>
	{/if}
{/snippet}

<!-- the middle of a band as wide as the screen: everything runs on either side (drawn wider
     than the viewBox) -->
<svg
	viewBox="0 0 200 100"
	preserveAspectRatio="xMidYMid meet"
	class="scene"
	class:active
	aria-hidden="true"
>
	<defs>
		<linearGradient id={`${uid}-deep`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#0c2a45" />
			<stop offset="1" stop-color="#071a2c" />
		</linearGradient>
		<radialGradient id={`${uid}-glow`}>
			<stop offset="0" stop-color="#21bdc2" stop-opacity="0.7" />
			<stop offset="1" stop-color="#21bdc2" stop-opacity="0" />
		</radialGradient>
	</defs>
	<rect x="-2000" width="4200" height="100" fill={`url(#${uid}-deep)`} />

	<!-- drifting above -->
	{#each SWIMMERS as w, i (i)}
		<g
			transform={`translate(${w.x},${w.y}) scale(${w.s * w.dir},${w.s})`}
			opacity={w.far ? 0.5 : 0.95}
		>
			<g
				class={w.kind === 'fish' ? 'drift' : 'bloom'}
				style:--dur={`${w.dur}s`}
				style:--d={`${w.d}s`}
			>
				{#if w.kind === 'fish'}
					<!-- a grenadier: big head, long tapering tail -->
					<path
						d="M-8,0 Q-6,-4 -1,-3.4 Q6,-2 14,0 Q6,1.6 -1,3 Q-6,3.6 -8,0 Z"
						fill="#9fb3bf"
						class="edge"
					/>
					<circle cx="-5" cy="-0.8" r="1.1" fill="#f2fbfc" />
					<circle cx="-5" cy="-0.8" r="0.6" fill="#2a1a10" />
				{:else}
					<!-- a jelly, glowing -->
					<path
						d="M-4,0 Q-4,-6 0,-6 Q4,-6 4,0 Q2,-1 0,0 Q-2,-1 -4,0 Z"
						fill="#c3acce"
						fill-opacity="0.8"
						class="edge"
					/>
					<path d="M-2.4,0 q-0.6,3 0,6 M0,0 q0.6,3 0,7 M2.4,0 q0.6,3 0,6" class="tentacle" />
				{/if}
			</g>
		</g>
	{/each}

	<!-- the floor, rising a little into the distance -->
	<rect x="-2000" y="78" width="4200" height="22" fill="#4b4450" />
	<path d="M-2000,78 H2200" stroke="#5a525f" stroke-width="1" />

	{#each FLOOR as f, i (i)}
		<g transform={`translate(${f.x},${f.y}) scale(${f.s})`} opacity={f.far ? 0.6 : 1}>
			<g style:--d={`${f.d}s`}>{@render species(f.kind)}</g>
		</g>
	{/each}

	<!-- in the middle: a sample tube, glowing with what was collected; nearly twice the size
	     of the species, standing on the floor, so it reads as the scientists', not the sea's -->
	<g transform="translate(104,85) scale(1.9) translate(0,-79)">
		<circle cy="66" r="14" fill={`url(#${uid}-glow)`} class="glow" />
		<path
			d="M-5,50 V74 Q-5,79 0,79 Q5,79 5,74 V50 Z"
			fill="#f2fbfc"
			fill-opacity="0.25"
			class="edge"
		/>
		<path d="M-4.4,64 V74 Q-4.4,78.4 0,78.4 Q4.4,78.4 4.4,74 V64 Z" fill="#21bdc2" opacity="0.85" />
		<rect x="-6.5" y="47" width="13" height="4" rx="1" fill="#d8315b" class="edge" />
		<!-- the specimen: a little jellyfish, drifting up and down in the sample -->
		<g class="specimen">
			<g class="strands">
				<path
					d="M-1.4,68.6 q-0.5,1.4 0,2.8 t0,2.8 M-0.5,68.8 q0.5,1.4 0,2.8 t0,3.2 M0.5,68.8 q-0.5,1.4 0,2.8 t0,3.2 M1.4,68.6 q0.5,1.4 0,2.8 t0,2.8"
					class="strand"
				/>
			</g>
			<g class="jelly">
				<path
					d="M-2.2,68.6 Q-2.4,65 0,64.8 Q2.4,65 2.2,68.6 Q1.1,68 0,68.7 Q-1.1,68 -2.2,68.6 Z"
					fill="#ffb7c3"
					fill-opacity="0.95"
					stroke="#2a1a10"
					stroke-width="0.25"
				/>
				<path d="M-1.4,66.6 Q0,65.4 1.4,66.6" fill="none" stroke="#f2fbfc" stroke-width="0.35" />
				<circle cx="0" cy="67.2" r="0.55" fill="#f1f3cf" />
			</g>
		</g>
	</g>
</svg>

<style>
	.scene {
		display: block;
		width: 100%;
		height: 100%;
	}
	.edge {
		stroke: #2a1a10;
		stroke-width: 0.6;
		stroke-linejoin: round;
	}
	.heat {
		fill: none;
		stroke: #f2fbfc;
		stroke-width: 0.8;
		opacity: 0.25;
	}
	.tube {
		fill: none;
		stroke-linecap: round;
	}
	.lattice,
	.feeler {
		fill: none;
		stroke: #2a1a10;
		stroke-width: 0.45;
		stroke-linecap: round;
		opacity: 0.6;
	}
	.feeler {
		stroke: #ded3de;
		opacity: 1;
	}
	.branch {
		fill: none;
		stroke: #e6aa68;
		stroke-width: 1;
		stroke-linecap: round;
	}
	.tentacle {
		fill: none;
		stroke: #c3acce;
		stroke-width: 0.5;
	}
	.sway,
	.shimmer,
	.glow,
	.jelly,
	.trundle,
	.curl,
	.scuttle,
	.drift,
	.bloom,
	.glow-tip {
		transform-box: fill-box;
		transform-origin: 50% 100%;
	}
	.glow,
	.jelly,
	.glow-tip,
	.curl {
		transform-origin: center;
	}
	.specimen,
	.strands {
		transform-box: fill-box;
		transform-origin: 50% 0%;
	}
	.strand {
		fill: none;
		stroke: #f1f3cf;
		stroke-width: 0.3;
		stroke-linecap: round;
		opacity: 0.9;
	}

	@media (prefers-reduced-motion: no-preference) {
		.active .shimmer {
			animation: shimmer 2.2s ease-in-out var(--d) infinite alternate;
		}
		.active .sway {
			animation: sway 2.8s ease-in-out calc(var(--d) + var(--w)) infinite alternate;
		}
		.active .glow {
			animation: glow 2s ease-in-out infinite alternate;
		}
		.active .glow-tip {
			animation: glow 1.6s ease-in-out var(--d) infinite alternate;
		}
		.active .jelly {
			animation: pulse 1.1s ease-in-out infinite alternate;
		}
		.active .specimen {
			animation: rise 4s ease-in-out infinite alternate;
		}
		.active .strands {
			animation: trail 1.1s ease-in-out infinite alternate;
		}
		.active .trundle {
			animation: trundle 7s ease-in-out var(--d) infinite alternate;
		}
		.active .curl {
			animation: curl 3s ease-in-out var(--d) infinite alternate;
		}
		.active .scuttle {
			animation: scuttle 2.4s steps(6) var(--d) infinite alternate;
		}
		.active .drift {
			animation: drift var(--dur) linear var(--d) infinite;
		}
		.active .bloom {
			animation: bloom var(--dur) ease-in-out var(--d) infinite;
		}
	}
	@keyframes shimmer {
		to {
			transform: translateX(1.5px) scaleY(1.06);
		}
	}
	@keyframes sway {
		from {
			transform: rotate(-5deg);
		}
		to {
			transform: rotate(5deg);
		}
	}
	@keyframes glow {
		to {
			opacity: 0.45;
		}
	}
	/* up and down in the sample */
	@keyframes rise {
		from {
			transform: translateY(1.2px);
		}
		to {
			transform: translateY(-2px);
		}
	}
	@keyframes trail {
		from {
			transform: skewX(-6deg);
		}
		to {
			transform: skewX(6deg) scaleY(0.9);
		}
	}
	@keyframes pulse {
		to {
			transform: scale(0.8, 1.15);
		}
	}
	@keyframes trundle {
		to {
			transform: translateX(-6px);
		}
	}
	@keyframes curl {
		to {
			transform: rotate(14deg) scale(1.05);
		}
	}
	@keyframes scuttle {
		to {
			transform: translateX(5px);
		}
	}
	/* head first (the scale turns it), fading in and out */
	@keyframes drift {
		0% {
			opacity: 0;
			transform: translate(50px, 0);
		}
		12% {
			opacity: 1;
		}
		88% {
			opacity: 1;
		}
		100% {
			opacity: 0;
			transform: translate(-50px, 2px);
		}
	}
	/* a jelly: pulses up, sinks back */
	@keyframes bloom {
		0%,
		100% {
			transform: translateY(0) scaleY(1);
		}
		30% {
			transform: translateY(-6px) scaleY(0.85);
		}
	}
</style>
