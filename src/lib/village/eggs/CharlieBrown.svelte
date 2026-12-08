<svelte:options namespace="svg" />

<script>
	// A Charlie Brown Christmas (house 14, flat roof), kept subtle: generic kids, the
	// famous little tree, and a kid at a toy piano.
	// On hover: a scrawny little tree stands on the roof; a kid in a yellow shirt comes
	// up and hangs a single red ball on it, and the whole top bends over under its
	// weight. He stands there, head down, then trudges off. Two other kids come up: one
	// wraps a blue blanket round the tree's foot, the other decorates it; the tree
	// straightens, fills out and lights up. He comes back, cheers up, and they all
	// sing round it while a kid at a toy piano plays along.
	// w: house width; roof: y of the roof top (over the snow).
	let { w, roof, active = false } = $props();

	const K = 1.85; // characters are drawn bigger than life, at the same scale on every house
	const uid = $props.id();

	const treeX = $derived(w * 0.36);
	// k1 hangs the ball (right of the tree); k2 brings the blanket (left), k3 takes
	// k1's spot to decorate; k1 comes back further right
	const kids = $derived([
		{ id: 'k1', x: treeX + 7 * K, shirt: '#d9472f', hair: 'fuzz' },
		{ id: 'k2', x: treeX - 7 * K, shirt: '#5aa36a', hair: 'mop' },
		{ id: 'k3', x: treeX + 7 * K, shirt: '#5b8fd6', hair: 'bob' }
	]);
	const backX = $derived(treeX + 14 * K); // where k1 comes back
	// a kid at a tiny toy piano at the right end of the roof, playing as they sing
	const pianoX = $derived(w * 0.9);
	// music notes floating up while they sing: [x (house), delay s]
	const NOTES = $derived([
		[treeX - 7 * K, 0],
		[treeX + 2 * K, 0.5],
		[treeX + 7 * K, 0.25],
		[backX, 0.75]
	]);
	// ...and notes from the piano
	const PNOTES = [0, 0.7, 1.4];

	// the fuller tree, once it's been loved: extra needle clumps and baubles
	const CLUMPS = [
		[-2.6, -3.4, 1.4],
		[2.4, -3.6, 1.4],
		[-2, -6.4, 1.2],
		[2, -6.6, 1.2],
		[-1.4, -9.4, 1],
		[1.3, -9.6, 1],
		[0, -12.2, 0.9],
		[0, -5, 1.6],
		[0, -8, 1.3]
	];
	const BAUBLES = [
		[-2.3, -2.7, '#e23b3b'],
		[2.2, -2.9, '#3b7de2'],
		[-1.7, -5.8, '#f0c23a'],
		[1.8, -6, '#e8609e'],
		[-1, -8.8, '#3b7de2'],
		[1, -9, '#e23b3b'],
		[0.2, -11.6, '#f0c23a']
	];
</script>

<!-- a kid, facing us (feet at 0,0); hair: fuzz (under a cap) / mop / bob -->
{#snippet kid(k)}
	<g class="body">
		<path d="M-0.8,-3L-0.9,0M0.8,-3L0.9,0" class="legs" />
		<path
			d="M-2.2,-2.8V-6.3Q-2.2,-7.6 0,-7.6Q2.2,-7.6 2.2,-6.3V-2.8Z"
			fill={k.shirt}
			class="shirt"
		/>
		<g class="arm arm-l"><path d="M-2,-6.6L-3.6,-4.4" class="sleeve" stroke={k.shirt} /></g>
		<g class="arm arm-r"><path d="M2,-6.6L3.6,-4.4" class="sleeve" stroke={k.shirt} /></g>
		<g class="head">
			{#if k.hair === 'bob'}
				<path d="M-2.9,-9.6Q-3.2,-13.2 0,-13.2Q3.2,-13.2 2.9,-9.6L2.6,-8.4H-2.6Z" class="hair" />
			{/if}
			<circle cx="0" cy="-10.2" r="2.6" class="skin" />
			{#if k.hair === 'fuzz'}
				<!-- a pale brown cap with earflaps and a little brim -->
				<path
					d="M-2.75,-10.3Q-2.9,-13.3 0,-13.4Q2.9,-13.3 2.75,-10.3Q0,-11.3 -2.75,-10.3Z"
					class="cap"
				/>
				<path d="M-2.7,-10.6L-2.9,-8.6Q-2.4,-8.2 -2,-8.8L-2.1,-10.7Z" class="cap" />
				<path d="M2.7,-10.6L2.9,-8.6Q2.4,-8.2 2,-8.8L2.1,-10.7Z" class="cap" />
				<path d="M-2.6,-10.5Q0,-11.4 2.6,-10.5" class="cap-rib" />
				<path d="M-2.4,-11Q0,-10.2 2.4,-11Q0,-10.6 -2.4,-11Z" class="cap" />
			{:else if k.hair === 'mop'}
				<path
					d="M-2.6,-10.6Q-2.8,-13.2 0,-13.1Q2.8,-13.2 2.6,-10.6Q2,-11.8 1,-11.4Q0,-12.2 -1,-11.4Q-2,-11.8 -2.6,-10.6Z"
					class="hair"
				/>
			{:else}
				<path
					d="M-2.6,-10.4Q-2.4,-12.6 0,-12.7Q2.4,-12.6 2.6,-10.4Q0,-11.6 -2.6,-10.4Z"
					class="hair"
				/>
			{/if}
			<circle cx="-0.9" cy="-10.2" r="0.25" class="ink" />
			<circle cx="0.9" cy="-10.2" r="0.25" class="ink" />
			<path d="M-0.7,-8.9Q0,-8.5 0.7,-8.9" class="line smile" />
			<path d="M-0.7,-8.6Q0,-9.1 0.7,-8.6" class="line frown" />
			<ellipse cx="0" cy="-8.8" rx="0.45" ry="0.6" class="sing" />
		</g>
	</g>
{/snippet}

<g class="cbc" class:active aria-hidden="true">
	<clipPath id={`${uid}-roof`}>
		<rect x="-20" y={roof - 80} width={w + 40} height="80" />
	</clipPath>

	<!-- the little tree -->
	<g transform={`translate(${treeX},${roof}) scale(${K})`}>
		<g class="tree">
			<rect x="-1.5" y="-1.2" width="3" height="1.2" rx="0.2" class="stand" />
			<g class="glow-wrap"
				><circle cx="0" cy="-7" r="9" fill={`url(#${uid}-glow)`} class="glow" /></g
			>
			<path d="M0,-1.2V-9" class="trunk halo" />
			<path
				d="M0,-3.6L-2.8,-2.8M0,-3.6L2.6,-3M0,-6.4L-2.2,-5.6M0,-6.4L2.1,-5.8"
				class="branch halo"
			/>
			<path d="M0,-1.2V-9" class="trunk" />
			<path d="M0,-3.6L-2.8,-2.8M0,-3.6L2.6,-3M0,-6.4L-2.2,-5.6M0,-6.4L2.1,-5.8" class="branch" />
			<!-- the fuller tree it becomes -->
			<g class="fuller">
				{#each CLUMPS as [cx, cy, r], i (i)}
					<circle {cx} {cy} {r} class="needles" />
				{/each}
				{#each BAUBLES as [bx, by, c], i (i)}
					<circle cx={bx} cy={by} r="0.55" fill={c} class="bauble" style:--i={i} />
				{/each}
			</g>
			<!-- the top: it bends right over under one ball -->
			<g class="top">
				<path d="M0,-9V-13.6" class="trunk halo" />
				<path d="M0,-10.6L-1.5,-9.9M0,-10.6L1.4,-10" class="branch halo" />
				<path d="M0,-9V-13.6" class="trunk" />
				<path d="M0,-10.6L-1.5,-9.9M0,-10.6L1.4,-10" class="branch" />
				<g class="hung">
					<path d="M0,-13.6V-13" class="string" />
					<circle cx="0" cy="-12.5" r="0.6" class="ball" />
				</g>
			</g>
			<!-- the blanket, wrapped round its foot -->
			<g class="wrap">
				<path d="M-2.8,0Q-3.2,-1.6 -1.8,-2.3Q0,-2.9 1.8,-2.3Q3.2,-1.6 2.8,0Z" class="blanket" />
				<path d="M-1.4,-2.2Q-1.2,-1 -1.6,0M1,-2.3Q1.3,-1.1 0.9,0" class="fold" />
			</g>
		</g>
	</g>

	<!-- the kids come up from behind the roof -->
	<g clip-path={`url(#${uid}-roof)`}>
		{#each kids as k (k.id)}
			<g transform={`translate(${k.x},${roof}) scale(${K})`}>
				<g class={`kid ${k.id}`} style:--back={k.id === 'k1' ? `${(backX - k.x) / K}px` : null}>
					<g class="sway">
						{@render kid(k)}
						{#if k.id === 'k1'}
							<!-- the red ball he brings, in his hand -->
							<g class="ball-held"><circle cx="-3.8" cy="-4" r="0.6" class="ball" /></g>
						{:else if k.id === 'k2'}
							<!-- the blanket he brings -->
							<g class="blanket-held">
								<path d="M3,-5.2Q4.4,-5.4 4.6,-3.6L4.4,-0.6Q3.6,-0.2 3,-0.8Z" class="blanket" />
							</g>
						{/if}
					</g>
				</g>
			</g>
		{/each}
	</g>

	<!-- a blond kid in a striped shirt, hunched over a tiny toy piano (facing left) -->
	<g clip-path={`url(#${uid}-roof)`}>
		<g transform={`translate(${pianoX},${roof}) scale(${K})`}>
			<g class="pianist">
				<!-- the toy piano: a long low black body on stubby legs, keys at his end -->
				<path d="M-10.2,-1.6V0M-4.5,-1.4V0" class="piano-leg" />
				<path
					d="M-3.6,-3.3H-10.1Q-11,-3.3 -11,-2.6L-10.7,-1.6H-8.7L-8.4,-1.3H-4.7L-4.3,-1.6H-3.6Z"
					class="piano"
				/>
				<rect x="-5.4" y="-3.5" width="1.7" height="0.32" class="keys" />
				<path d="M-5.1,-3.5V-3.2M-4.6,-3.5V-3.2M-4.1,-3.5V-3.2" class="black-keys" />
				<!-- sitting on the floor, knees tucked under the piano -->
				<path d="M2.4,0Q2.8,-2 1.2,-2.6L-2.2,-2.9Q-3.3,-2.7 -3.1,-1.7L-3.5,0Z" class="pants" />
				<!-- the sole of a shoe, sticking out in front of his knees -->
				<ellipse cx="-3" cy="-1" rx="0.75" ry="1.15" transform="rotate(-28,-3,-1)" class="shoe" />
				<!-- hunched over, in a striped long-sleeved shirt -->
				<pattern id={`${uid}-stripes`} patternUnits="userSpaceOnUse" width="4" height="1.1">
					<rect width="4" height="1.1" fill="#7a6cc0" />
					<rect y="0.55" width="4" height="0.55" fill="#3e3470" />
				</pattern>
				<path
					d="M2.5,-1.6Q3.3,-5.3 0.8,-7.3Q-1.3,-7.7 -1.8,-5.6L-1.5,-2.3Q0.4,-1.3 2.5,-1.6Z"
					fill={`url(#${uid}-stripes)`}
					class="torso"
				/>
				<g class="pianist-head">
					<circle cx="-1.5" cy="-9.2" r="2.5" class="skin" />
					<!-- open mouth, concentrating; an eye under the fringe; an ear -->
					<ellipse cx="-3.5" cy="-7.9" rx="0.3" ry="0.38" class="ink" />
					<circle cx="-3" cy="-9.2" r="0.22" class="ink" />
					<path d="M-0.2,-9.6Q0.5,-9.3 -0.1,-8.6" class="line" />
					<!-- a big blond swoop, falling forward over his forehead -->
					<path
						d="M1.3,-8.4Q2,-11.6 -0.9,-12.2Q-3.8,-12.4 -4.4,-10.1Q-4.6,-9.1 -3.7,-8.7Q-3.5,-9.9 -2.6,-10.2Q-1.8,-9.5 -0.9,-9.9Q-0.6,-8.8 0.1,-7.7Q0.9,-7.6 1.3,-8.4Z"
						class="blond"
					/>
				</g>
				<!-- arms reaching to the keys -->
				<g class="hands">
					<path d="M-0.3,-6.3L-3.8,-3.8" class="sleeve-purple" />
					<circle cx="-4" cy="-3.7" r="0.55" class="skin" />
				</g>
			</g>
		</g>
	</g>
	{#each PNOTES as delay, i (i)}
		<g transform={`translate(${pianoX - 8 * K},${roof - 7 * K}) scale(${K})`}>
			<g class="note pnote" style:--d={`${delay}s`}>
				<ellipse cx="0" cy="0" rx="0.6" ry="0.42" transform="rotate(-20)" class="note-ink" />
				<path d="M0.5,-0.2V-2.6" class="note-stem note-halo" />
				<path d="M0.5,-0.2V-2.6" class="note-stem" />
			</g>
		</g>
	{/each}

	<!-- they sing -->
	{#each NOTES as [nx, delay], i (i)}
		<g transform={`translate(${nx},${roof - 15 * K}) scale(${K})`}>
			<g class="note" style:--d={`${delay}s`}>
				<ellipse cx="0" cy="0" rx="0.7" ry="0.5" transform="rotate(-20)" class="note-ink" />
				<path d="M0.6,-0.2V-3L1.8,-2.4" class="note-stem note-halo" />
				<path d="M0.6,-0.2V-3L1.8,-2.4" class="note-stem" />
			</g>
		</g>
	{/each}

	<defs>
		<radialGradient id={`${uid}-glow`}>
			<stop offset="0" stop-color="#ffe9a8" stop-opacity="0.7" />
			<stop offset="1" stop-color="#ffe9a8" stop-opacity="0" />
		</radialGradient>
	</defs>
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
		fill: #5a3a22;
	}
	.cap {
		fill: #c9b45c;
		stroke: #2a1a10;
		stroke-width: 0.25;
		stroke-linejoin: round;
	}
	.cap-rib {
		fill: none;
		stroke: #a8943f;
		stroke-width: 0.5;
		stroke-linecap: round;
	}
	.shirt {
		stroke: #2a1a10;
		stroke-width: 0.25;
	}
	.sleeve {
		fill: none;
		stroke-width: 1.1;
		stroke-linecap: round;
	}
	.k1 .legs {
		stroke: #1c1c24;
	}
	.legs {
		fill: none;
		stroke: #3a2f3a;
		stroke-width: 0.8;
		stroke-linecap: round;
	}
	.stand {
		fill: #8a5a3a;
	}
	.trunk {
		fill: none;
		stroke: #6b4a2a;
		stroke-width: 0.5;
		stroke-linecap: round;
	}
	.branch {
		fill: none;
		stroke: #4e7d3a;
		stroke-width: 0.4;
		stroke-linecap: round;
	}
	/* a pale outline, so the thin little tree reads on any wall behind it */
	.halo {
		stroke: #fff6e6;
		stroke-width: 1.1;
		opacity: 0.85;
	}
	.needles {
		fill: #3f7a3a;
	}
	.string {
		fill: none;
		stroke: #6b4a2a;
		stroke-width: 0.12;
	}
	.ball {
		fill: #d9262f;
		stroke: #8a1218;
		stroke-width: 0.12;
	}
	.bauble {
		stroke: #fff;
		stroke-width: 0.12;
	}
	.blanket {
		fill: #7fb2e5;
		stroke: #4a7fb5;
		stroke-width: 0.2;
	}
	.fold {
		fill: none;
		stroke: #4a7fb5;
		stroke-width: 0.15;
	}

	.sing,
	.frown {
		opacity: 0;
	}
	.sing {
		fill: #5a1e1e;
	}
	.note-ink {
		fill: #2a1a10;
		stroke: #fff6e6;
		stroke-width: 0.3;
		paint-order: stroke;
	}
	.note-halo {
		stroke: #fff6e6 !important;
		stroke-width: 0.9 !important;
	}
	.note-stem {
		fill: none;
		stroke: #2a1a10;
		stroke-width: 0.35;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.piano {
		fill: #1c1c24;
	}
	.piano-leg {
		fill: none;
		stroke: #1c1c24;
		stroke-width: 0.4;
	}
	.black-keys {
		fill: none;
		stroke: #1c1c24;
		stroke-width: 0.12;
	}
	.shoe {
		fill: #d1b85a;
		stroke: #2a1a10;
		stroke-width: 0.25;
	}
	.keys {
		fill: #f4f1ea;
	}
	.pants {
		fill: #1c1c24;
	}
	.torso {
		stroke: #2a1a10;
		stroke-width: 0.25;
	}
	.sleeve-purple {
		fill: none;
		stroke: #7a6cc0;
		stroke-width: 1.1;
		stroke-linecap: round;
	}
	.blond {
		fill: #f2d64b;
		stroke: #b89a1e;
		stroke-width: 0.2;
	}

	/* hidden until hovered */
	.pianist {
		transform: translateY(20px);
	}
	.tree,
	.hung,
	.wrap,
	.glow,
	.note {
		opacity: 0;
	}
	.fuller {
		opacity: 0;
		transform: scale(0.4);
		transform-origin: 0 -1px;
	}
	.bauble {
		transform: scale(0);
		transform-box: fill-box;
		transform-origin: 50% 50%;
	}
	.kid {
		transform: translateY(20px);
	}
	.arm-l {
		transform-origin: -2px -6.6px;
	}
	.arm-r {
		transform-origin: 2px -6.6px;
	}
	.k1 .ball-held {
		transform-origin: -2px -6.6px;
	}
	.head {
		transform-origin: 0 -7.6px;
	}
	.top {
		transform-origin: 0 -9px;
	}

	@keyframes show {
		to {
			opacity: 1;
		}
	}
	@keyframes gone {
		to {
			opacity: 0;
		}
	}
	@keyframes up {
		from {
			transform: translateY(20px);
		}
		to {
			transform: none;
		}
	}
	@keyframes reach {
		0%,
		100% {
			transform: none;
		}
		40%,
		60% {
			transform: rotate(78deg) scale(1.25);
		}
	}

	/* the pianist comes up just as they start to sing, and plays along */
	.active .pianist {
		animation: up 0.4s cubic-bezier(0.3, 1.4, 0.5, 1) 5.8s both;
	}
	.hands {
		transform-origin: -0.4px -5.8px;
	}
	.active .hands {
		animation: play 0.18s ease-in-out 6.1s infinite alternate;
	}
	@keyframes play {
		to {
			transform: rotate(-7deg);
		}
	}
	.pianist-head {
		transform-origin: -1px -6.6px;
	}
	.active .pianist-head {
		animation: nod 0.72s ease-in-out 6.1s infinite alternate;
	}
	@keyframes nod {
		to {
			transform: rotate(-6deg) translateX(-0.2px);
		}
	}
	.active .pnote {
		animation: note 2.1s ease-out calc(6.2s + var(--d)) infinite;
	}

	/* the little tree is there */
	.active .tree {
		animation: show 0.3s ease-out 0.1s both;
	}

	/* 1. the first kid comes up with the ball and hangs it... */
	.active .k1 {
		animation:
			up 0.4s cubic-bezier(0.3, 1.4, 0.5, 1) 0.3s both,
			leave 0.9s ease-in 3s forwards,
			back 0.45s cubic-bezier(0.3, 1.4, 0.5, 1) 5.4s forwards;
	}
	.active .k1 .arm-l {
		animation: reach 0.9s ease-in-out 0.8s both;
	}
	.active .k1 .ball-held {
		animation:
			reach 0.9s ease-in-out 0.8s both,
			gone 0.01s linear 1.2s forwards;
	}
	.active .hung {
		animation: show 0.01s linear 1.2s forwards;
	}
	/* ...and the whole top bends over under it */
	.active .top {
		animation:
			droop 0.6s cubic-bezier(0.5, 0, 0.6, 1.5) 1.3s both,
			perk 0.6s cubic-bezier(0.3, 1.5, 0.5, 1) 4.6s forwards;
	}
	@keyframes droop {
		to {
			transform: rotate(-115deg);
		}
	}
	@keyframes perk {
		from {
			transform: rotate(-115deg);
		}
		to {
			transform: none;
		}
	}

	/* 2. the sad moment: he stares, his head and shoulders drop, then he trudges off */
	.active .k1 .smile {
		animation: gone 0.01s linear 1.7s forwards;
	}
	.active .k1 .frown {
		animation:
			show 0.01s linear 1.7s forwards,
			gone 0.01s linear 5.6s forwards;
	}
	.active .k1 .head {
		animation:
			sigh 0.8s ease-in-out 1.9s forwards,
			lift 0.4s ease-out 5.7s forwards;
	}
	@keyframes sigh {
		to {
			transform: translateY(0.7px) rotate(14deg);
		}
	}
	@keyframes lift {
		from {
			transform: translateY(0.7px) rotate(14deg);
		}
		to {
			transform: none;
		}
	}
	@keyframes slump {
		to {
			transform: translateY(0.5px) scaleY(0.96);
		}
	}
	@keyframes leave {
		0% {
			transform: translateY(0.5px);
		}
		30% {
			transform: translate(0.6px, 0) rotate(3deg);
		}
		100% {
			transform: translate(2px, 20px) rotate(3deg);
		}
	}
	/* he comes back further along, and stands up straight again */
	@keyframes back {
		from {
			transform: translate(var(--back), 20px);
		}
		to {
			transform: translate(var(--back), 0);
		}
	}
	.active .k1 .sway {
		animation:
			slump 0.8s ease-in-out 1.9s forwards,
			unslump 0.3s ease-out 5.7s forwards;
	}
	@keyframes unslump {
		from {
			transform: translateY(0.5px) scaleY(0.96);
		}
		to {
			transform: none;
		}
	}

	/* 3. the others come up: a blanket round its foot, and they decorate it */
	.active .k2 {
		animation: up 0.4s cubic-bezier(0.3, 1.4, 0.5, 1) 3.5s both;
	}
	.active .k3 {
		animation: up 0.4s cubic-bezier(0.3, 1.4, 0.5, 1) 3.7s both;
	}
	.active .k2 .blanket-held {
		animation: gone 0.2s linear 4.15s forwards;
	}
	.wrap {
		transform-origin: -2.8px 0;
	}
	.active .wrap {
		animation: wrap 0.4s ease-out 4.1s both;
	}
	@keyframes wrap {
		from {
			opacity: 1;
			transform: scaleX(0);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	.active .k3 .arm-l {
		animation: reach 0.7s ease-in-out 4.3s 2 both;
	}
	.active .fuller {
		animation: fill 0.6s cubic-bezier(0.3, 1.4, 0.5, 1) 4.6s both;
	}
	@keyframes fill {
		from {
			opacity: 0;
			transform: scale(0.4);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	.active .bauble {
		animation: pop 0.25s cubic-bezier(0.3, 1.8, 0.5, 1) calc(4.8s + var(--i) * 0.08s) both;
	}
	@keyframes pop {
		from {
			transform: scale(0);
		}
		to {
			transform: none;
		}
	}
	.glow-wrap {
		transform-box: fill-box;
		transform-origin: 50% 50%;
	}
	.active .glow {
		animation: show 0.6s ease-out 5s forwards;
	}
	.active .glow-wrap {
		animation: breathe 1.6s ease-in-out 5.6s infinite alternate;
	}
	@keyframes breathe {
		to {
			transform: scale(1.12);
		}
	}

	/* 4. everyone's happy: they sing round the tree, swaying, notes floating up */
	.active .smile {
		animation: gone 0.01s linear 6.1s forwards;
	}
	.active .sing {
		animation: show 0.01s linear 6.1s forwards;
	}
	.active .k2 .head,
	.active .k3 .head {
		animation: tilt 0.3s ease-out 6.1s forwards;
	}
	@keyframes tilt {
		to {
			transform: translateY(-0.3px) rotate(-6deg);
		}
	}
	.sway {
		transform-origin: 0 0;
	}
	.active .k2 .sway {
		animation: sway 1.2s ease-in-out 6.1s infinite alternate;
	}
	.active .k3 .sway {
		animation: sway 1.2s ease-in-out 6.1s infinite alternate-reverse;
	}
	.active .k1 .body {
		animation: sway 1.2s ease-in-out 6.1s infinite alternate;
	}
	@keyframes sway {
		from {
			transform: rotate(-4deg);
		}
		to {
			transform: rotate(4deg);
		}
	}
	.active .note {
		animation: note 2s ease-out calc(6.2s + var(--d)) infinite;
	}
	@keyframes note {
		0% {
			opacity: 0;
			transform: none;
		}
		20% {
			opacity: 1;
		}
		100% {
			opacity: 0;
			transform: translate(1.2px, -6px) rotate(10deg);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.active * {
			animation: none !important;
		}
		/* hovered: the happy ending, all at once */
		.active .tree,
		.active .hung,
		.active .wrap,
		.active .glow,
		.active .fuller,
		.active .sing {
			opacity: 1;
			transform: none;
		}
		.active .bauble,
		.active .pianist,
		.active .kid {
			transform: none;
		}
		.active .k1 {
			transform: translateX(var(--back));
		}
		.active .ball-held,
		.active .blanket-held,
		.active .smile {
			opacity: 0;
		}
	}
</style>
