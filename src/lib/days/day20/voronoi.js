// Round Voronoi treemaps (adapted from Dec 1): one circle per country and year, split into its
// fossil, nuclear and renewable electricity. Laid out in a circle of radius R centred on 0,0 and
// scaled when drawn. 2025 starts from 2000's sites, so each part keeps roughly its place.
import { voronoiMapSimulation, voronoiMapInitialPositionPie } from 'd3-voronoi-map';
import { polygonArea, polygonCentroid, polygonContains } from 'd3-polygon';

export const R = 100;

/** a small seeded PRNG (mulberry32), so the layout is the same on every visit */
function seeded(/** @type {number} */ seed) {
	let a = seed;
	return () => {
		a |= 0;
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

/** @returns {[number, number][]} */
function circle(/** @type {number} */ r, n = 120) {
	/** @type {[number, number][]} */
	const pts = Array.from({ length: n }, (_, i) => {
		const a = (i / n) * 2 * Math.PI;
		return [r * Math.cos(a), r * Math.sin(a)];
	});
	// the library wants it counterclockwise in screen space (negative area)
	return polygonArea(pts) > 0 ? pts.reverse() : pts;
}

/** a point pulled into the polygon (towards its centroid) if it fell outside */
function inside(
	/** @type {[number, number] | null} */ point,
	/** @type {[number, number][]} */ poly
) {
	if (point && polygonContains(poly, point)) return point;
	const c = polygonCentroid(poly);
	if (!point) return c;
	for (let t = 0.2; t < 1; t += 0.2) {
		/** @type {[number, number]} */
		const p = [point[0] + (c[0] - point[0]) * t, point[1] + (c[1] - point[1]) * t];
		if (polygonContains(poly, p)) return p;
	}
	return c;
}

/** @typedef {Map<string, [number, number]>} Sites */

/**
 * @param {{key: string, value: number}[]} items
 * @param {[number, number][]} clip
 * @param {Sites | null} prev
 * @param {() => number} prng
 * @returns {{key: string, polygon: [number, number][], site: [number, number]}[]}
 */
function layout(items, clip, prev, prng) {
	/** a random point inside the polygon (rejection sampling, seeded) */
	const anywhere = () => {
		const xs = clip.map((p) => p[0]);
		const ys = clip.map((p) => p[1]);
		const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
		for (let i = 0; i < 200; i++) {
			/** @type {[number, number]} */
			const p = [x0 + prng() * (x1 - x0), y0 + prng() * (y1 - y0)];
			if (polygonContains(clip, p)) return p;
		}
		return polygonCentroid(clip);
	};
	/** @param {any} initial */
	const run = (initial) => {
		const sim = /** @type {any} */ (voronoiMapSimulation(items))
			.weight((/** @type {any} */ d) => d.value)
			.clip(clip)
			.prng(prng)
			.convergenceRatio(0.003)
			.maxIterationCount(400)
			.minWeightRatio(0.002)
			.initialPosition(initial);
		sim.stop();
		let state = sim.state();
		while (!state.ended) {
			sim.tick();
			state = sim.state();
		}
		return state.polygons;
	};
	// start from the other circle's sites (a new part: anywhere in the polygon); if the library
	// fails, from its pie layout, then from random points
	/** @type {Map<string, [number, number]>} */
	const start = new Map();
	for (const d of items) {
		const p = prev?.get(d.key);
		start.set(d.key, p && polygonContains(clip, p) ? p : p ? inside(p, clip) : anywhere());
	}
	/** @type {any} */
	let polygons = null;
	for (const initial of [
		prev ? (/** @type {any} */ d) => start.get(d.key) : voronoiMapInitialPositionPie(),
		voronoiMapInitialPositionPie(),
		() => anywhere()
	]) {
		try {
			polygons = run(initial);
			break;
		} catch {
			// try the next starting layout
		}
	}
	if (!polygons) throw new Error('Voronoi layout failed');
	return polygons.map((/** @type {any} */ p) => ({
		key: p.site.originalObject.data.originalData.key,
		polygon: p.map((/** @type {number[]} */ pt) => [pt[0], pt[1]]),
		site: [p.site.x, p.site.y]
	}));
}

/**
 * @typedef {{key: string, polygon: [number, number][], value: number}} Part
 * @typedef {{groups: Part[], parts: Part[], memory: Memory}} Layout
 * @typedef {{top: Sites, sub: Map<string, Sites>}} Memory
 * @typedef {{key: string, value: number, parts: {key: string, value: number}[]}} Group
 */

/** a polygon split among its items (those above zero), by value */
function split(
	/** @type {{key: string, value: number}[]} */ items,
	/** @type {[number, number][]} */ clip,
	/** @type {Sites | null} */ prev,
	/** @type {() => number} */ prng
) {
	const kept = items.filter((p) => p.value > 0);
	if (kept.length < 2)
		return kept.map((p) => ({
			key: p.key,
			polygon: clip,
			site: /** @type {[number, number]} */ (polygonCentroid(clip))
		}));
	return layout(kept, clip, prev, prng);
}

/**
 * One circle in two levels: the groups, then the parts inside each group.
 * @param {Group[]} groups
 * @param {Memory | null} prev another circle's sites to start from, so everything keeps its place
 * @returns {Layout}
 */
export function twoLevel(groups, prev, seed = 2026) {
	const g0 = (/** @type {string} */ key) => groups.find((x) => x.key === key)?.value ?? 0;
	const prng = seeded(seed);
	const top = split(groups, circle(R), prev?.top ?? null, prng);
	/** @type {Memory} */
	const memory = {
		top: new Map([
			...(prev?.top ?? []),
			...top.map((c) => /** @type {[string, [number, number]]} */ ([c.key, c.site]))
		]),
		sub: new Map(prev?.sub ?? [])
	};
	/** @type {Part[]} */
	const parts = [];
	for (const c of top) {
		const g = /** @type {Group} */ (groups.find((x) => x.key === c.key));
		const clip = polygonArea(c.polygon) > 0 ? [...c.polygon].reverse() : c.polygon;
		const sub = split(g.parts, clip, prev?.sub.get(c.key) ?? null, prng);
		memory.sub.set(
			c.key,
			new Map([
				...(prev?.sub.get(c.key) ?? []),
				...sub.map((x) => /** @type {[string, [number, number]]} */ ([x.key, x.site]))
			])
		);
		parts.push(
			...sub.map(({ key, polygon }) => ({
				key,
				polygon,
				value: g.parts.find((x) => x.key === key)?.value ?? 0
			}))
		);
	}
	return {
		groups: top.map(({ key, polygon }) => ({ key, polygon, value: g0(key) })),
		parts,
		memory
	};
}
