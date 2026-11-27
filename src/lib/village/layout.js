import { houseGeometry } from './encoding.js';

// Houses per row, bottom row first. Each profile sums to 24 and narrows
// towards the top so the stack reads as a hill, with Dec 24 at the summit.
export const PROFILES = {
	desktop: [9, 7, 5, 2, 1],
	tablet: [6, 5, 5, 4, 3, 1],
	phone: [4, 4, 4, 3, 3, 3, 2, 1]
};

export function profileFor(width) {
	if (width >= 1024) return 'desktop';
	if (width >= 640) return 'tablet';
	return 'phone';
}

// Small deterministic sideways drift per row so the stack isn't perfectly symmetric.
const DRIFT = [0, 14, -10, 18, -6, 10, -12, 4];

/** Roof height above the wall top at horizontal position x (same shapes House.svelte draws). */
function roofAt(p, x) {
	const { shape, h } = p.roof;
	const half = p.w / 2;
	const t = x - (p.x + half); // distance from the house centre
	if (shape === 'flat') return Math.abs(t) <= half ? h : -Infinity;
	// pointy and arched: houses above sit at the eaves, behind the roof
	return Math.abs(t) <= half ? 0 : -Infinity;
}

/** Highest point of house p's roof (in elevation) within the span [x0, x1]. */
function supportUnder(p, x0, x1) {
	let top = -Infinity;
	for (let x = x0; x <= x1; x += 1) top = Math.max(top, roofAt(p, x));
	top = Math.max(top, roofAt(p, x1));
	// span only grazes the overhang: rest on the wall top
	return p.base + p.wallH + Math.max(top, 0);
}

/**
 * Stack houses row by row. Rows alternate direction (a path zig-zagging up
 * the hill), and each house rests on the tallest house (roof included)
 * beneath it, so heights stagger naturally like Cinque Terre.
 * Returns positions in "elevation" units (y up, 0 = ground level).
 */
export function stackHouses(doors, rows, { seed = 2026 } = {}) {
	const rand = mulberry32(seed + rows.length); // stable per layout, differs between profiles
	const placed = [];
	let i = 0;

	rows.forEach((n, r) => {
		const ordered = doors.slice(i, i + n).map((d) => ({ d, ...houseGeometry(d) }));
		i += n;
		if (r % 2 === 1) ordered.reverse();

		// waterfront row sits side by side; higher rows overlap more and more
		const up = Math.max(0, r - 1); // rows above the first upper row
		const gapMin = JITTER.gap[0] - JITTER.perRow.gap * up;
		const sinkMax = JITTER.sink[1] + JITTER.perRow.sink * up;
		const gaps = ordered.map(() =>
			r === 0 ? JITTER.firstRowGap : lerp(gapMin, JITTER.gap[1], rand())
		);
		const rowW =
			ordered.reduce((s, h) => s + h.w, 0) + gaps.slice(0, -1).reduce((s, g) => s + g, 0);

		let x = -rowW / 2 + (DRIFT[r % DRIFT.length] ?? 0);
		ordered.forEach((h, k) => {
			const x0 = x;
			const x1 = x + h.w;
			// rest on the actual roof surface underneath (needs a real overlap, not a sliver)
			const support = placed
				.filter((p) => p.row < r && Math.min(x1, p.x + p.w) - Math.max(x0, p.x) > 8)
				.reduce((m, p) => Math.max(m, supportUnder(p, x0, x1)), 0);
			// sink slightly into what's below (the first row stays on the ground)
			const base = support > 0 ? support - lerp(JITTER.sink[0], sinkMax, rand()) : 0;
			// z: front/back order within the row; on the waterfront, pointy eaves overlap their neighbours
			const z = rand() + (r === 0 && h.roof.shape === 'pointy' ? 1 : 0);
			placed.push({ ...h, x: x0, base, row: r, z, tilt: tiltFor(h.d.day) });
			x = x1 + gaps[k];
		});
	});

	return placed;
}

// About a third of houses stand straight; the rest lean up to `maxTilt` degrees.
export const TILT = { straight: 0.35, maxTilt: 2.5 };

/** Deterministic lean per door, independent of the stacking randomness. */
function tiltFor(door) {
	const rand = mulberry32(9000 + door * 7919);
	if (rand() < TILT.straight) return 0;
	const t = rand();
	// bias towards small leans, with the odd stronger one
	return (rand() < 0.5 ? -1 : 1) * TILT.maxTilt * t * t;
}

// Overlap ranges (viewBox units). Negative gap = neighbours overlap.
// `gap` and `sink` apply to row 2; each row above adds `perRow` more overlap.
export const JITTER = {
	firstRowGap: 0, // waterfront walls touch; only pointy eaves overlap
	gap: [-12, 2],
	sink: [0, 10],
	perRow: { gap: 3, sink: 2 }
};

const lerp = (a, b, t) => a + (b - a) * t;

/** Small seeded PRNG so the village looks the same on every visit. */
function mulberry32(a) {
	return () => {
		a |= 0;
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

/**
 * Trees along the bottom of the screen, in the free space either side of the
 * waterfront row. Coordinates are in scene units (same scale as the houses);
 * `from`/`to` is the visible horizontal range. Three depth layers: back trees
 * are smaller, raised and dimmer so they read as further away.
 */
export function plantForest(scene, from, to, { seed = 7 } = {}) {
	const rand = mulberry32(seed);
	const row0 = scene.houses.filter((h) => h.row === 0);
	const rowL = Math.min(...row0.map((h) => h.sx));
	const rowR = Math.max(...row0.map((h) => h.sx + h.w));

	const LAYERS = [
		{ depth: 2, h: [46, 70], step: [18, 28], lift: [14, 24], shade: 0.55 },
		{ depth: 1, h: [64, 92], step: [26, 40], lift: [6, 12], shade: 0.75 },
		{ depth: 0, h: [86, 128], step: [40, 64], lift: [0, 2], shade: 1 }
	];

	const trees = [];
	for (const layer of LAYERS) {
		for (const [a, b, dir] of [
			[rowL, from, -1], // walk left from the houses
			[rowR, to, 1] // walk right
		]) {
			let x = a + dir * (8 + rand() * 10);
			for (;;) {
				const h = lerp(layer.h[0], layer.h[1], rand());
				const w = h * (0.48 + rand() * 0.1);
				const cx = x + (dir * w) / 2;
				if (dir < 0 ? cx - w / 2 < b - w : cx + w / 2 > b + w) break;
				trees.push({
					x: cx,
					base: lerp(layer.lift[0], layer.lift[1], rand()),
					h,
					w,
					depth: layer.depth,
					shade: layer.shade,
					flip: rand() < 0.5
				});
				x += dir * lerp(layer.step[0], layer.step[1], rand());
			}
		}
	}
	// back to front
	return trees.sort((p, q) => q.depth - p.depth || q.base - p.base);
}

/** Convert elevation layout to SVG coordinates and compute the viewBox. */
export function toScene(placed, { padX = 24, padTop = 40 } = {}) {
	const minX = Math.min(...placed.map((p) => p.x)) - padX;
	const maxX = Math.max(...placed.map((p) => p.x + p.w)) + padX;
	const maxElev = Math.max(...placed.map((p) => p.base + p.totalH));
	const height = maxElev + padTop;
	const groundY = maxElev + padTop; // bottom edge of the scene (ground level)

	const houses = placed.map((p) => ({
		...p,
		sx: p.x - minX,
		sy: groundY - p.base // bottom of the house in SVG y
	}));

	return { width: maxX - minX, height, groundY, houses };
}
