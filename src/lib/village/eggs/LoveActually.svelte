<svelte:options namespace="svg" />

<script>
	// A nod to Love Actually: when `active` Mark walks up from outside with a
	// boombox and a pile of cue cards, sets the boombox down to play carols, and
	// Juliet opens the door from inside, under the mistletoe. He turns over his cards one by one,
	// dropping each, until "Merry Christmas" and a heart.
	// Origin: bottom centre of the door (same shape as the regular door).
	// side = which side of the door Mark stands on (1 right, -1 left).
	let { active = false, side = 1 } = $props();
	const DOOR = 'M-9,0V-21a9,9 0 0,1 18,0V0Z';

	// the cue cards, first on top; each is dropped in turn, the last one stays
	const CARDS = [
		["Say it's", 'carol singers'],
		['Just because', "it's Christmas"],
		['To me, you', 'are perfect'],
		['Merry', 'Christmas']
	];
	const FIRST = 3.6; // s before the first card is dropped
	const EACH = 1.5; // s each card is shown
	const mark = $derived(side * 28); // where Mark stops, beside the door
	const from = $derived(side * 44); // how far out he walks in from
</script>

<g class="love" class:active aria-hidden="true">
	<!-- warm hallway and Juliet, who opens the door once he's there -->
	<path d={DOOR} class="inside" />
	<g class="juliet">
		<path d="M-3.6,-12.6Q-4.4,-20.6 0,-20.6Q4.4,-20.6 3.6,-12.6Z" class="her-hair" />
		<circle cx="0" cy="-16.6" r="2.7" class="skin" />
		<path
			d="M-2.8,-18.2Q0,-21 2.8,-18.2Q2.4,-19.6 0,-19.8Q-2.4,-19.6 -2.8,-18.2Z"
			class="her-hair"
		/>
		<path d="M-4,0V-9.6Q-4,-13 0,-13Q4,-13 4,-9.6V0Z" class="cardigan" />
		<path d="M0,-13V0" class="opening" />
	</g>
	<!-- the door itself, hinged on the side away from Mark -->
	<path d={DOOR} class="panel" style:transform-origin={side > 0 ? '0% 50%' : '100% 50%'} />

	<!-- mistletoe hanging in the doorway, under the number plaque -->
	<g class="mistletoe">
		<path d="M0,-32V-29.4" class="string" />
		<path d="M-0.9,-29.6L0,-30.2L0.9,-29.6L0,-29Z" class="ribbon" />
		<ellipse
			cx="-1.5"
			cy="-27.8"
			rx="0.8"
			ry="1.9"
			transform="rotate(40 -1.5 -27.8)"
			class="leaf"
		/>
		<ellipse cx="1.5" cy="-27.8" rx="0.8" ry="1.9" transform="rotate(-40 1.5 -27.8)" class="leaf" />
		<ellipse cx="0" cy="-27.2" rx="0.7" ry="1.7" class="leaf" />
		<circle cx="-0.6" cy="-28.6" r="0.55" class="berry" />
		<circle cx="0.6" cy="-28.6" r="0.55" class="berry" />
		<circle cx="0" cy="-28" r="0.55" class="berry" />
	</g>

	<!-- Mark: long dark coat, scarf, a boombox and his cue cards -->
	<g transform={`translate(${mark},0)`}>
		<g class="walker" style:--from={`${from}px`}>
			<g class="bob">
				<rect x="-2.6" y="-8" width="2.2" height="8" class="trousers" />
				<rect x="0.4" y="-8" width="2.2" height="8" class="trousers" />
				<path d="M-4.4,-7L-3.8,-21Q0,-22.6 3.8,-21L4.4,-7Z" class="coat" />
				<path d="M-2.8,-21.4Q0,-19.6 2.8,-21.4L2.6,-19.4Q0,-18 -2.6,-19.4Z" class="scarf" />
				<rect x="-0.9" y="-23" width="1.8" height="2" class="skin" />
				<g transform="translate(0,-1.4)">
					<circle cx="0" cy="-24.4" r="2.8" class="skin" />
					<path
						d="M-2.8,-24.6Q-3,-27.8 0,-27.8Q3,-27.8 2.8,-24.6Q2,-26.4 0.4,-26.2Q-1,-26.8 -2.8,-24.6Z"
						class="his-hair"
					/>
				</g>
			</g>
			<!-- the boombox: carried in, then set down by his feet to play carols (behind the cards) -->
			<g transform={`translate(${-side * 16},0)`}>
				<g class="boombox-at" style:--hold={`${side * 10}px`}>
					<path d="M-3.4,-6.2V-8.4H3.4V-6.2" class="handle" />
					<rect x="-5.6" y="-6.4" width="11.2" height="6.4" rx="1" class="boombox" />
					<circle cx="-3" cy="-3" r="2" class="speaker" />
					<circle cx="3" cy="-3" r="2" class="speaker" />
					<rect x="-1" y="-5.4" width="2" height="1.2" class="tape" />
					{#each [0, 1, 2] as n (n)}
						<text
							x={-side * 1.5}
							y="-9"
							class="note"
							style:--n={n}
							style:--dx={`${-side * (5 + n * 2)}px`}>{n === 1 ? '♫' : '♪'}</text
						>
					{/each}
				</g>
			</g>
			<!-- the cards, last at the bottom of the pile: held up once the door opens -->
			<g class="pile">
				{#each [...CARDS].reverse() as lines, j (j)}
					{@const i = CARDS.length - 1 - j}
					<g
						class="card"
						class:last={i === CARDS.length - 1}
						style:--at={`${FIRST + i * EACH}s`}
						style:--fall={side}
					>
						<rect x="-21" y="-22" width="42" height="13.4" rx="0.6" class="board" />
						{#each lines as line, k (k)}
							<text x="0" y={-16.2 + k * 5.6} text-anchor="middle" class="words">{line}</text>
						{/each}
					</g>
				{/each}
				<!-- his hands at the card's lower corners -->
				<circle cx="-20.6" cy="-9.4" r="1.3" class="skin" />
				<circle cx="20.6" cy="-9.4" r="1.3" class="skin" />
			</g>
			<!-- and at the end, a heart -->
			<g transform={`translate(${-side * 13},2)`}>
				<path
					d="M0,-30.6C-1.2,-32.4 -4,-32 -4,-29.8C-4,-27.8 -1.6,-26.4 0,-25C1.6,-26.4 4,-27.8 4,-29.8C4,-32 1.2,-32.4 0,-30.6Z"
					class="heart"
					style:--at={`${FIRST + (CARDS.length - 2) * EACH + 1}s`}
				/>
			</g>
		</g>
	</g>
</g>

<style>
	/* Timeline: Mark walks in from outside (0–1.6s) and sets the boombox down
	   (1.6s), carols play from 1.9s, Juliet opens the door (1.9s), he holds up
	   his cards (2.3s) and drops one every 1.5s from 3.6s; "Merry Christmas"
	   stays from 7.2s and a heart pops up at 7.6s, staying while hovered. */
	.inside {
		fill: #ffd98a;
	}
	.skin {
		fill: #e8b98f;
	}
	.her-hair {
		fill: #6b4a32;
	}
	.cardigan {
		fill: #efe3cf;
	}
	.opening {
		stroke: #cdbfa6;
		stroke-width: 0.5;
	}
	.panel {
		fill: #6e4630;
		transform-box: fill-box;
		transition: transform 400ms ease;
	}
	.active .panel {
		transform: scaleX(0.15);
		transition-delay: 1.9s;
	}
	.juliet {
		opacity: 0;
		transition: opacity 200ms ease;
	}
	.active .juliet {
		opacity: 1;
		transition-delay: 2s;
	}
	.trousers {
		fill: #2a2d36;
	}
	.coat {
		fill: #3a4050;
	}
	.scarf {
		fill: #b5895f;
	}
	.his-hair {
		fill: #3b2a20;
	}
	.board {
		fill: #fdfcf7;
		stroke: rgb(0 0 0 / 0.25);
		stroke-width: 0.4;
	}
	.words {
		font-family: var(--font-secondary);
		font-size: 4.7px;
		font-weight: 700;
		fill: #1d1d1f;
	}
	.boombox {
		fill: #3c3f46;
	}
	.handle {
		fill: none;
		stroke: #2a2d33;
		stroke-width: 0.9;
	}
	.speaker {
		fill: #1d1f24;
		stroke: #8a8f99;
		stroke-width: 0.5;
	}
	.tape {
		fill: #ffd166;
	}
	.note {
		font-size: 5px;
		/* red with a cream outline: reads on the yellow wall and the night sky */
		fill: #c41e3a;
		stroke: #fffbf3;
		stroke-width: 0.6;
		stroke-linejoin: round;
		paint-order: stroke;
		opacity: 0;
	}
	.heart {
		fill: #c41e3a;
		stroke: #fffbf3;
		stroke-width: 0.6;
		opacity: 0;
		transform-box: fill-box;
		transform-origin: center;
	}

	.string {
		stroke: #c41e3a;
		stroke-width: 0.35;
	}
	.ribbon {
		fill: #c41e3a;
	}
	.leaf {
		fill: #4f7a3a;
		stroke: #35562a;
		stroke-width: 0.2;
	}
	.berry {
		fill: #fbf7ef;
	}
	/* the mistletoe drops in on its string, and sways once the door opens */
	.mistletoe {
		opacity: 0;
		transform-box: fill-box;
		transform-origin: 50% 0%;
	}
	.active .mistletoe {
		animation:
			hang 0.5s ease-out 0.3s both,
			sway 1.2s ease-in-out 1.9s infinite alternate;
	}
	@keyframes hang {
		from {
			opacity: 0;
			transform: scaleY(0.2);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	@keyframes sway {
		from {
			opacity: 1;
			transform: rotate(-10deg);
		}
		to {
			opacity: 1;
			transform: rotate(10deg);
		}
	}

	/* Mark only comes out when the house is hovered: he walks in from outside */
	.walker {
		opacity: 0;
	}
	.active .walker {
		animation: walk 1.6s cubic-bezier(0.3, 0.4, 0.5, 1) forwards;
	}
	@keyframes walk {
		0% {
			opacity: 0;
			transform: translateX(var(--from));
		}
		12% {
			opacity: 1;
		}
		100% {
			opacity: 1;
			transform: translateX(0);
		}
	}
	.active .bob {
		animation: bob 0.2s ease-in-out 8 alternate;
	}
	@keyframes bob {
		to {
			transform: translateY(-0.9px);
		}
	}
	.active .boombox-at {
		animation: carried 1.85s linear both;
	}
	@keyframes carried {
		0%,
		82% {
			transform: translate(var(--hold), -7px);
		}
		100% {
			transform: translate(0, 0);
		}
	}
	.pile {
		opacity: 0;
	}
	.active .pile {
		animation: lift 0.35s ease-out 2.3s both;
	}
	@keyframes lift {
		from {
			opacity: 0;
			transform: translateY(8px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}
	.active .note {
		animation: note 1.5s ease-out calc(1.9s + var(--n) * 0.5s) infinite;
	}
	@keyframes note {
		0% {
			opacity: 0;
			transform: translate(0, 0);
		}
		20% {
			opacity: 1;
		}
		100% {
			opacity: 0;
			transform: translate(var(--dx), -12px);
		}
	}
	/* each card but the last is dropped to the ground in turn */
	.card {
		transform-box: fill-box;
		transform-origin: center;
	}
	.active .card:not(.last) {
		animation: drop 0.55s ease-in var(--at) forwards;
	}
	@keyframes drop {
		to {
			opacity: 0;
			transform: translate(calc(var(--fall) * 6px), 14px) rotate(calc(var(--fall) * 40deg));
		}
	}
	.active .heart {
		animation: heart 0.6s cubic-bezier(0.3, 1.6, 0.5, 1) var(--at) forwards;
	}
	@keyframes heart {
		from {
			opacity: 0;
			transform: scale(0.2);
		}
		to {
			opacity: 1;
			transform: scale(1);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		/* no movement: he's at the open door with "Merry Christmas" up */
		.panel,
		.juliet {
			transition: none;
		}
		.active .mistletoe,
		.active .walker,
		.active .bob,
		.active .boombox-at,
		.active .pile,
		.active .note,
		.active .card:not(.last),
		.active .heart {
			animation: none;
		}
		.active .mistletoe,
		.active .walker,
		.active .pile,
		.active .heart {
			opacity: 1;
		}
		.active .card:not(.last) {
			opacity: 0;
		}
	}
</style>
