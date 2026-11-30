<script>
	// Full-page night sky with falling rain that turns to snow as December advances.
	// progress: 0 = Dec 1 (all rain) → 1 = Dec 24 (all snow)
	// behind: draw the rain/snow behind the page content instead of over it
	let { progress = 0, behind = false } = $props();

	/** @type {HTMLCanvasElement} */
	let canvas;

	// sky gradient: stormy blue-grey → deep winter navy
	const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
	const rgb = (c) => `rgb(${c.join(',')})`;
	const skyTop = $derived(rgb(mix([38, 46, 58], [10, 18, 38], progress)));
	const skyBottom = $derived(rgb(mix([70, 80, 94], [36, 50, 82], progress)));

	$effect(() => {
		const p = progress;
		const ctx = canvas.getContext('2d');
		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		let w = 0;
		let h = 0;
		let raf = 0;
		let last = performance.now();

		function resize() {
			const dpr = Math.min(window.devicePixelRatio || 1, 2);
			w = window.innerWidth;
			h = window.innerHeight;
			canvas.width = w * dpr;
			canvas.height = h * dpr;
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		}
		resize();

		// density scales with screen area
		const count = Math.round(Math.min(260, (w * h) / 6000));
		const spawn = (top = false) => {
			const snow = Math.random() < p;
			return snow
				? {
						snow,
						x: Math.random() * w,
						y: top ? -10 : Math.random() * h,
						r: 1 + Math.random() * 1.8,
						vy: 25 + Math.random() * 35, // px/s
						phase: Math.random() * Math.PI * 2,
						a: 0.55 + Math.random() * 0.4
					}
				: {
						snow,
						x: Math.random() * (w + 100),
						y: top ? -20 : Math.random() * h,
						len: 10 + Math.random() * 10,
						vy: 600 + Math.random() * 300,
						a: 0.18 + Math.random() * 0.2
					};
		};
		const drops = Array.from({ length: count }, () => spawn());

		function draw(dt) {
			ctx.clearRect(0, 0, w, h);
			ctx.lineCap = 'round';
			for (let i = 0; i < drops.length; i++) {
				const d = drops[i];
				if (d.snow) {
					d.y += d.vy * dt;
					d.phase += dt;
					const x = d.x + Math.sin(d.phase) * 8;
					ctx.fillStyle = `rgba(255,255,255,${d.a})`;
					ctx.beginPath();
					ctx.arc(x, d.y, d.r, 0, Math.PI * 2);
					ctx.fill();
				} else {
					d.y += d.vy * dt;
					d.x -= d.vy * dt * 0.12; // wind
					ctx.strokeStyle = `rgba(200,215,235,${d.a})`;
					ctx.lineWidth = 1;
					ctx.beginPath();
					ctx.moveTo(d.x, d.y);
					ctx.lineTo(d.x + d.len * 0.12, d.y - d.len);
					ctx.stroke();
				}
				if (d.y > h + 20 || d.x < -20) drops[i] = spawn(true);
			}
		}

		function frame(now) {
			const dt = Math.min(0.05, (now - last) / 1000);
			last = now;
			draw(dt);
			raf = requestAnimationFrame(frame);
		}

		if (reduced) draw(0);
		else raf = requestAnimationFrame(frame);

		const onResize = () => {
			resize();
			if (reduced) draw(0);
		};
		window.addEventListener('resize', onResize);
		return () => {
			cancelAnimationFrame(raf);
			window.removeEventListener('resize', onResize);
		};
	});
</script>

<div class="sky" style:--top={skyTop} style:--bottom={skyBottom} aria-hidden="true"></div>
<canvas bind:this={canvas} class="weather" class:behind aria-hidden="true"></canvas>

<style>
	.sky {
		position: fixed;
		inset: 0;
		z-index: -1;
		background: linear-gradient(var(--top), var(--bottom));
		transition: background 600ms ease;
	}
	.weather {
		position: fixed;
		inset: 0;
		width: 100vw;
		height: 100vh;
		z-index: 5;
		pointer-events: none;
	}
	.weather.behind {
		z-index: 0;
	}
</style>
