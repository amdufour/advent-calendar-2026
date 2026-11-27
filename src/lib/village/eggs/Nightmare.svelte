<svelte:options namespace="svg" />

<script>
	// A nod to The Nightmare Before Christmas: a spooky present waits on the
	// doorstep. When `active` its lid pops, a striped snake springs out and
	// wobbles and a bat flaps away, while a little ghost dog with a glowing
	// nose floats out of the window and drifts off into the sky (to the left).
	// Coordinates are the house's: gift = x of the present (on the ground),
	// win = { cx, cy } the window the ghost dog comes out of.
	let { gift, win, active = false, snow = 0 } = $props();
</script>

<g aria-hidden="true" class:active>
	<!-- the present: black and purple stripes, lime ribbon -->
	<g transform={`translate(${gift},0) scale(1.5)`}>
		<g class="snake">
			<path d="M0,-6Q-2.6,-8 0,-10Q2.6,-12 0,-14Q-2.6,-16 0,-18" class="snake-body" />
			<path d="M0,-6Q-2.6,-8 0,-10Q2.6,-12 0,-14Q-2.6,-16 0,-18" class="snake-stripes" />
			<ellipse cx="0.4" cy="-19.2" rx="2" ry="1.4" class="snake-head" />
			<circle cx="1.2" cy="-19.6" r="0.35" class="snake-eye" />
			<path d="M2.2,-19L3.6,-18.6L3,-19.4M3.6,-18.6L3.2,-18" class="tongue" />
		</g>
		<rect x="-4.5" y="-8" width="9" height="8" class="box" />
		<path d="M-4.5,-6H4.5M-4.5,-3H4.5" class="stripes" />
		<rect x="-0.6" y="-8" width="1.2" height="8" class="ribbon" />
		<g class="lid">
			<rect x="-5.2" y="-9.8" width="10.4" height="2.2" rx="0.4" class="box" />
			<rect x="-0.6" y="-9.8" width="1.2" height="2.2" class="ribbon" />
			<path d="M0,-9.8l-2.6,-2v2ZM0,-9.8l2.6,-2v2Z" class="ribbon" />
			{#if snow > 0}
				<ellipse cx="0" cy="-10" rx={2.5 + 2.5 * snow} ry={0.3 + 0.5 * snow} class="snowcap" />
			{/if}
		</g>
		<!-- a bat that was in the box too -->
		<g class="bat">
			<path
				d="M0,-9Q-1.6,-11 -4.4,-10.4Q-3.4,-9.6 -3.6,-8.6Q-2,-9.2 0,-8Q2,-9.2 3.6,-8.6Q3.4,-9.6 4.4,-10.4Q1.6,-11 0,-9Z"
				class="bat-body"
			/>
		</g>
	</g>

	<!-- the ghost dog: long streaming ears, pointed snout, red collar, wispy tail, glowing pumpkin nose -->
	<g transform={`translate(${win.cx},${win.cy}) scale(1.6)`}>
		<g class="float">
			<g class="ghost">
				<!-- drawn facing right, flipped to face the way it flies -->
				<g transform="scale(-1,1)">
					<!-- long ears streaming back from the top of the head -->
					<path d="M-0.4,-6.6Q-4,-9.6 -10,-8.6Q-6,-8 -2,-5.2Z" class="ear" />
					<path d="M-1,-6Q-5,-7.6 -9,-6.2Q-5.2,-6.2 -1.8,-4.6Z" class="ghost-body" />
					<!-- sheet-like body, a wisp of tail curling up behind -->
					<path d="M-2.8,1.2Q-6.2,1 -7.8,-2.8Q-6.6,0.4 -3.4,3.2Z" class="ghost-body" />
					<path
						d="M-2.4,-2Q-3.4,2 -5.8,4.8Q-3,4.2 -2,5.8Q-0.6,4.2 0.8,5.6Q1.6,3.6 2.8,4.6Q1.6,1 1.4,-1.8Z"
						class="ghost-body"
					/>
					<!-- round head, long pointed snout, open mouth -->
					<path
						d="M-2.8,-4Q-2.8,-7.2 0.6,-7.2Q3.4,-7.2 4,-4.8L7.6,-3.8Q8.6,-3.4 7.8,-2.9L3.2,-2.2Q1,-1.2 -0.6,-1.6Q-2.8,-2 -2.8,-4Z"
						class="ghost-body"
					/>
					<path d="M2.4,-2.3L7.4,-2.9L6.6,-1.6Q4,-0.8 2.4,-1.5Z" class="mouth" />
					<path d="M2.4,-1.5Q4,-0.8 6.6,-1.6L6.2,-0.9Q3.6,0.2 1.6,-0.8Z" class="ghost-body" />
					<!-- big hollow eye -->
					<ellipse cx="1.1" cy="-5" rx="0.85" ry="1.25" class="ghost-eye" />
					<!-- red collar -->
					<path d="M-2.6,-2.3Q-0.6,-0.8 1.8,-1.6" class="collar" />
					<!-- the glowing jack-o'-lantern nose -->
					<circle cx="8.2" cy="-3.4" r="3" class="nose-glow" />
					<circle cx="8.2" cy="-3.4" r="1.25" class="nose" />
					<path
						d="M8.2,-4.6V-2.2M7.5,-4.4Q7.1,-3.4 7.5,-2.4M8.9,-4.4Q9.3,-3.4 8.9,-2.4"
						class="rib"
					/>
				</g>
			</g>
		</g>
	</g>
</g>

<style>
	/* Timeline: lid pops and the snake springs out (0–0.4s), the bat flaps off
	   (0.3–1.7s); the ghost dog appears at the window (0.5s) and floats up and
	   away to the left, gone by ~3.8s. */
	.box {
		fill: #3a2a4a;
	}
	.stripes {
		stroke: #7c5a9c;
		stroke-width: 1.1;
	}
	.ribbon {
		fill: #b8e04a;
	}
	.snowcap {
		fill: #f4f7fb;
	}
	.lid {
		transform-box: fill-box;
		transform-origin: 0% 100%;
	}
	.active .lid {
		animation: lid 0.4s cubic-bezier(0.3, 1.6, 0.6, 1) forwards;
	}
	@keyframes lid {
		to {
			transform: translate(-3px, -5px) rotate(-35deg);
		}
	}
	.snake-body {
		fill: none;
		stroke: #4c7a3d;
		stroke-width: 2.2;
		stroke-linecap: round;
	}
	.snake-stripes {
		fill: none;
		stroke: #ffd166;
		stroke-width: 2.2;
		stroke-dasharray: 0.8 1.6;
	}
	.snake-head {
		fill: #4c7a3d;
	}
	.snake-eye {
		fill: #ffd166;
	}
	.tongue {
		fill: none;
		stroke: #f87575;
		stroke-width: 0.4;
		stroke-linecap: round;
	}
	.snake {
		transform-box: fill-box;
		transform-origin: 50% 100%;
		transform: translateY(12px) scaleY(0.2);
		opacity: 0;
	}
	.active .snake {
		animation:
			spring 0.4s cubic-bezier(0.3, 1.8, 0.5, 1) 0.1s forwards,
			wobble 0.5s ease-in-out 0.5s infinite alternate;
	}
	@keyframes spring {
		to {
			transform: translateY(0) scaleY(1);
			opacity: 1;
		}
	}
	@keyframes wobble {
		from {
			transform: rotate(-10deg);
			opacity: 1;
		}
		to {
			transform: rotate(10deg);
			opacity: 1;
		}
	}
	.bat-body {
		fill: #2a2a30;
	}
	.bat {
		opacity: 0;
	}
	.active .bat {
		animation: bat 1.4s ease-out 0.3s forwards;
	}
	@keyframes bat {
		0% {
			opacity: 1;
			transform: translate(0, 0) scale(0.6);
		}
		25% {
			transform: translate(6px, -14px) scale(1, 0.5);
		}
		45% {
			transform: translate(12px, -24px) scale(1);
		}
		65% {
			transform: translate(20px, -36px) scale(1, 0.5);
			opacity: 1;
		}
		100% {
			transform: translate(34px, -56px) scale(1);
			opacity: 0;
		}
	}
	.ghost-body {
		fill: #f4f7fb;
		fill-opacity: 0.92;
		stroke: #9fb0c4;
		stroke-width: 0.4;
	}
	.ear {
		fill: #dfe6ee;
		stroke: #9fb0c4;
		stroke-width: 0.4;
	}
	.mouth {
		fill: #2a2a30;
	}
	.collar {
		fill: none;
		stroke: #c23b3b;
		stroke-width: 0.8;
		stroke-linecap: round;
	}
	.rib {
		fill: none;
		stroke: #c9601f;
		stroke-width: 0.25;
	}
	.ghost-eye {
		fill: #2a2a30;
	}
	.nose {
		fill: #ff8a3d;
	}
	.nose-glow {
		fill: #ffb070;
		opacity: 0.4;
	}
	.active .nose-glow {
		animation: glow 0.6s ease-in-out infinite alternate;
	}
	@keyframes glow {
		to {
			opacity: 0.9;
		}
	}
	.float {
		opacity: 0;
	}
	.active .float {
		animation: drift 3.3s ease-in-out 0.5s forwards;
	}
	@keyframes drift {
		0% {
			opacity: 0;
			transform: translate(0, 0) scale(0.5);
		}
		12% {
			opacity: 1;
			transform: translate(-2px, -6px) scale(1);
		}
		35% {
			transform: translate(-14px, -22px);
		}
		55% {
			transform: translate(-22px, -44px);
		}
		75% {
			transform: translate(-40px, -62px);
			opacity: 1;
		}
		100% {
			transform: translate(-60px, -90px);
			opacity: 0;
		}
	}
	/* a gentle bob while it floats */
	.active .ghost {
		animation: bob 0.7s ease-in-out infinite alternate;
	}
	@keyframes bob {
		from {
			transform: translateY(-1px) rotate(-4deg);
		}
		to {
			transform: translateY(1px) rotate(4deg);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		/* no movement: the box is open with the snake out, the dog at the window */
		.active .lid,
		.active .snake,
		.active .bat,
		.active .float,
		.active .ghost,
		.active .nose-glow {
			animation: none;
		}
		.active .lid {
			transform: translate(-3px, -5px) rotate(-35deg);
		}
		.active .snake,
		.active .float {
			transform: none;
			opacity: 1;
		}
	}
</style>
