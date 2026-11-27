// Scenery between the houses: a footpath linking neighbouring doors within each
// row, and trees in the free pockets between houses. Everything is in
// scene SVG coordinates.

function mulberry32(a) {
	return () => {
		a |= 0;
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

export function buildScenery(scene, { seed = 11 } = {}) {
	const rand = mulberry32(seed);

	// footpath between neighbouring doors in the same row: a soft curve that
	// sags a little between the doorsteps
	const byDay = [...scene.houses].sort((a, b) => a.d.day - b.d.day);
	const roads = [];
	for (let i = 0; i < byDay.length - 1; i++) {
		const a = byDay[i];
		const b = byDay[i + 1];
		if (a.row !== b.row) continue;
		const ax = a.sx + a.w / 2;
		const bx = b.sx + b.w / 2;
		const sag = 5 + rand() * 5;
		const dx = (bx - ax) * 0.35;
		const pts = [
			[ax, a.sy],
			[ax + dx, a.sy + sag],
			[bx - dx, b.sy + sag],
			[bx, b.sy]
		];
		// base: drawn just in front of the two houses the road links
		pts.base = Math.min(a.base, b.base) - 0.5;
		roads.push(pts);
	}
	const walk = roads.map(([p0, p1, p2, p3]) => `M${p0}C${p1} ${p2} ${p3}`).join('');

	// flat ledges between houses, furnished with trees and village objects
	const { ledges, props, lights, doorDecor } = furnishGaps(scene, rand);

	// carts on the roads, drawn in among the houses (see Village.svelte)
	const carts = placeCarts(scene, roads);

	// each decorated tree belongs to the house with the nearest door; it lights up
	// when that house opens
	for (const p of props) {
		if (p.kind !== 'xmas') continue;
		const dist = (h) => Math.hypot(h.sx + h.w / 2 - p.x, h.sy - p.y);
		p.day = scene.houses.reduce((m, h) => (dist(h) < dist(m) ? h : m)).d.day;
	}

	return { walk, ledges, props, lights, doorDecor, carts };
}

// ---------------------------------------------------------------------------
// Gap search. The scene is rasterised into a coarse grid of house bodies
// (wall + the real roof outline) and the foundation walls beneath them. A
// "ledge" is a flat run of free cells standing on a house body, in front of a
// foundation wall (so between houses, never against open sky).

const CELL = 3;

function roofTopAt(h, x) {
	const top = h.sy - h.wallH;
	const half = h.w / 2;
	const t = x - (h.sx + half);
	const { shape, h: rh } = h.roof;
	if (shape === 'flat') return top - rh;
	if (shape === 'pointy') return top - rh * Math.max(0, 1 - Math.abs(t) / (half + 4));
	return top - rh * Math.sqrt(Math.max(0, 1 - (t / half) ** 2));
}

function solidGrid(scene) {
	const cols = Math.ceil(scene.width / CELL);
	const rows = Math.ceil(scene.height / CELL);
	const grid = new Uint8Array(cols * rows); // 1 = house body (wall + roof)
	const rock = new Uint8Array(cols * rows); // 1 = foundation wall below a house
	for (const h of scene.houses) {
		const c0 = Math.max(0, Math.floor(h.sx / CELL));
		const c1 = Math.min(cols - 1, Math.floor((h.sx + h.w) / CELL));
		for (let c = c0; c <= c1; c++) {
			const top = roofTopAt(h, c * CELL + CELL / 2);
			const bottom = Math.floor(h.sy / CELL);
			for (let r = Math.max(0, Math.floor(top / CELL)); r < Math.min(rows, bottom); r++)
				grid[r * cols + c] = 1;
			for (let r = bottom; r < rows; r++) rock[r * cols + c] = 1;
		}
	}
	return { grid, rock, cols, rows };
}

function findLedges(scene) {
	const { grid, rock, cols, rows } = solidGrid(scene);
	const body = (c, r) => c >= 0 && c < cols && r >= 0 && r < rows && grid[r * cols + c] === 1;
	const open = (c, r) =>
		c >= 0 && c < cols && r >= 0 && r < rows && !grid[r * cols + c] && rock[r * cols + c] === 1;

	const ledges = [];
	for (let r = 1; r < rows; r++) {
		let start = -1;
		for (let c = 0; c <= cols; c++) {
			const ok = c < cols && body(c, r) && open(c, r - 1);
			if (ok && start < 0) start = c;
			if (!ok && start >= 0) {
				const c0 = start;
				const c1 = c - 1;
				start = -1;
				if ((c1 - c0 + 1) * CELL < 14) continue;
				// headroom: free cells straight up, measured across the middle of the run
				let head = Infinity;
				const m0 = c0 + Math.floor((c1 - c0) * 0.2);
				const m1 = c1 - Math.floor((c1 - c0) * 0.2);
				for (let k = m0; k <= m1; k++) {
					let h = 0;
					while (open(k, r - 1 - h)) h++;
					head = Math.min(head, h);
				}
				// walls on both sides at mid-headroom → room for a string of lights
				const mid = r - 1 - Math.floor(head * 0.75);
				const walled = body(c0 - 1, mid) && body(c1 + 1, mid);
				ledges.push({
					x0: c0 * CELL,
					x1: (c1 + 1) * CELL,
					y: r * CELL,
					head: head * CELL,
					walled
				});
			}
		}
	}
	return ledges;
}

// Village objects: footprint width and height in scene units
const OBJECTS = {
	fountain: { w: 24, h: 18 },
	cart: { w: 30, h: 18 },
	lamp: { w: 8, h: 32 },
	gifts: { w: 16, h: 10 },
	xmas: { w: 16, h: 26 }
};

function furnishGaps(scene, rand) {
	const ledges = findLedges(scene)
		.filter((l) => l.head >= 12)
		.sort((a, b) => b.x1 - b.x0 - (a.x1 - a.x0)); // widest first

	// a shuffled bag so each kind of object turns up before any repeats.
	// Fountains go in the middle of open squares, lamps by the doors and carts
	// on the roads, so none of those are in the bag.
	const kinds = ['xmas', 'gifts'];
	let bag = [];
	const used = {};
	const nextKind = (fits) => {
		for (let tries = 0; tries < 10; tries++) {
			if (!bag.length) bag = [...kinds].sort(() => rand() - 0.5);
			const k = bag.pop();
			if ((used[k] ?? 0) >= 2) continue; // at most two of each
			if (fits(OBJECTS[k])) {
				used[k] = (used[k] ?? 0) + 1;
				return k;
			}
		}
		return null;
	};

	const props = [];
	const lights = [];
	// trees and lamps placed beside doors, keyed by day: { tree?: side, lamp?: side }
	const doorDecor = {};
	let fountains = 0;
	for (const l of ledges) {
		const W = l.x1 - l.x0;
		const mid = (l.x0 + l.x1) / 2;
		const room = (o) => o.h <= l.head - 2;
		// the grey space reads as a little plaza: stand objects in its vertical middle
		const foot = (h) => Math.min(l.y - 3, l.y - (l.head - h) / 2);

		// string of lights across the wider walled gaps (decided first: the square
		// is arranged around it)
		const string =
			l.walled && W >= 34 && l.head >= 28
				? { x0: l.x0 - 1, x1: l.x1 + 1, y: l.y - l.head * 0.95, sag: 4 + rand() * 3 }
				: null;
		if (string) lights.push(string);
		// lowest point of the bulbs at x (the string is a quadratic that sags in the middle)
		const bulbsAt = (x) => {
			if (!string) return -Infinity;
			const t = Math.min(1, Math.max(0, (x - string.x0) / (string.x1 - string.x0)));
			return string.y + 4 * string.sag * t * (1 - t) + 5;
		};

		if (W >= 46 && l.head >= 24) {
			// an open square: a centrepiece (the fountain first) set to the left, high in
			// the square but tucked under the lights; a decorated tree on the right with
			// the gifts at its foot; a tree and a lamp beside the doors onto the square
			const centre = fountains === 0 && room(OBJECTS.fountain) ? 'fountain' : nextKind(room);
			if (centre === 'fountain') fountains++;
			if (centre) {
				const o = OBJECTS[centre];
				const x = Math.max(l.x0 + o.w / 2 + 3, mid - W * 0.22);
				// high up (well behind the middle), but clear of the bulbs above it
				const highest = l.y - l.head + o.h + 4;
				const y = Math.min(l.y - 3, Math.max(highest, bulbsAt(x) + o.h + 3));
				props.push({ kind: centre, x, y });
			}
			decorateDoors(scene, l, doorDecor);
			if (room(OBJECTS.xmas) && (used.xmas ?? 0) < 2) {
				used.xmas = (used.xmas ?? 0) + 1;
				const x = Math.min(l.x1 - OBJECTS.xmas.w / 2 - 3, mid + W * 0.24);
				const y = foot(OBJECTS.xmas.h) + 3;
				props.push({ kind: 'xmas', x, y });
				// presents at the foot of the tree, just in front of it
				props.push({ kind: 'gifts', x: x - 9, y: y + 2 });
			}
		} else if (W >= 22) {
			const k = nextKind((o) => o.w + 4 <= W && room(o));
			if (k) props.push({ kind: k, x: mid, y: foot(OBJECTS[k].h) });
			else if (l.head >= 24) {
				const h = Math.min(l.head - 4, 24 + rand() * 10);
				props.push({ kind: 'tree', x: mid, y: foot(h), h, w: h * 0.52, flip: rand() < 0.5 });
			}
		} else {
			const k = nextKind((o) => o.w + 2 <= W && room(o));
			if (k) props.push({ kind: k, x: mid, y: foot(OBJECTS[k].h) });
		}
	}
	// back (higher) first
	props.sort((a, b) => a.y - b.y);
	return { ledges, props, lights, doorDecor };
}

/**
 * The doors that open onto a square sit just above it. Put a tree beside the
 * door nearest the square's centre and a lamp by the next one (or beside the same
 * door), on the side facing the square.
 */
function decorateDoors(scene, l, decor) {
	const mid = (l.x0 + l.x1) / 2;
	const near = scene.houses
		.filter((h) => {
			const dx = h.sx + h.w / 2;
			return dx > l.x0 - 30 && dx < l.x1 + 30 && h.sy < l.y && h.sy > l.y - l.head - 12;
		})
		.sort((a, b) => Math.abs(a.sx + a.w / 2 - mid) - Math.abs(b.sx + b.w / 2 - mid));
	if (!near.length) return;
	const facing = (h) => (h.sx + h.w / 2 < mid ? 1 : -1);
	const first = near[0];
	// values are signed offsets from the door centre
	const second = near[1];
	if (second) {
		decor[first.d.day] = { ...decor[first.d.day], tree: facing(first) * 24 };
		decor[second.d.day] = { ...decor[second.d.day], lamp: facing(second) * 17 };
	} else {
		// one door: lamp by the doorstep, tree just beyond it, both facing the square
		decor[first.d.day] = {
			...decor[first.d.day],
			lamp: facing(first) * 16,
			tree: facing(first) * 34
		};
	}
}

/** Point on a cubic Bézier at t. */
function bez([p0, p1, p2, p3], t) {
	const u = 1 - t;
	const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
	return [0, 1].map((i) => k[0] * p0[i] + k[1] * p1[i] + k[2] * p2[i] + k[3] * p3[i]);
}

/**
 * Put a cart on the road where it shows: for each path segment, find the
 * longest stretch running across open space (not behind a house) and park a
 * cart in its middle. One cart, on the longest stretch.
 */
function placeCarts(scene, roads, { max = 1, minRun = OBJECTS.cart.w + 6 } = {}) {
	const { grid, rock, cols, rows } = solidGrid(scene);
	const visible = ([x, y]) => {
		const c = Math.floor(x / CELL);
		// the road itself must show (not hidden behind a house), with open space just above
		for (let dy = 0; dy < 6; dy += CELL) {
			const r = Math.floor((y - dy) / CELL);
			if (c < 0 || c >= cols || r < 0 || r >= rows) return false;
			if (grid[r * cols + c] || !rock[r * cols + c]) return false;
		}
		return true;
	};
	const runs = [];
	for (const seg of roads) {
		let best = null;
		let start = null;
		for (let i = 0; i <= 60; i++) {
			const p = bez(seg, i / 60);
			if (visible(p)) start ??= p;
			if ((!visible(p) || i === 60) && start) {
				const end = visible(p) ? p : bez(seg, (i - 1) / 60);
				const len = Math.abs(end[0] - start[0]);
				if (!best || len > best.len) best = { len, start, end };
				start = null;
			}
		}
		if (best && best.len >= minRun) runs.push({ ...best, seg });
	}
	return runs
		.sort((a, b) => b.len - a.len)
		.slice(0, max)
		.map(({ start, end, seg }) => {
			const xm = (start[0] + end[0]) / 2;
			// find the road's height at that x
			let t = 0.5;
			for (let i = 0; i <= 60; i++) {
				const p = bez(seg, i / 60);
				if (Math.abs(p[0] - xm) < Math.abs(bez(seg, t)[0] - xm)) t = i / 60;
			}
			const [x, y] = bez(seg, t);
			// the cart belongs to the house with the nearest door; it is pulled away from it
			const dist = (h) => Math.hypot(h.sx + h.w / 2 - x, h.sy - y);
			const home = scene.houses.reduce((m, h) => (dist(h) < dist(m) ? h : m));
			const dir = x >= home.sx + home.w / 2 ? 1 : -1;
			return { kind: 'cart', x, y: y + 2.5, base: seg.base, day: home.d.day, dir }; // wheels on the road
		});
}
