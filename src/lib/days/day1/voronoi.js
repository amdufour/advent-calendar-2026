// Round, two-level Voronoi treemaps of the electricity mix, one per year.
// Top level: renewables (as one group), coal, gas, nuclear, other fossil.
// Inside the renewables cell: hydro, wind, solar, bioenergy, other renewables.
//
// Years are computed in order, each one starting from the previous year's sites,
// so cells keep their place and drift smoothly when scrubbing through time.
// Everything is computed in a fixed space (circle of radius R centred on 0,0)
// and scaled when drawn.
import { voronoiMapSimulation, voronoiMapInitialPositionPie } from 'd3-voronoi-map';
import { polygonArea, polygonCentroid, polygonContains } from 'd3-polygon';

export const R = 100;

/** Small seeded PRNG (mulberry32) so the layout is the same on every visit. */
function seeded(seed) {
	let a = seed;
	return () => {
		a |= 0;
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

function circle(r, n = 96) {
	const pts = Array.from({ length: n }, (_, i) => {
		const a = (i / n) * 2 * Math.PI;
		return [r * Math.cos(a), r * Math.sin(a)];
	});
	// the library wants it counterclockwise in screen space (negative area)
	return polygonArea(pts) > 0 ? pts.reverse() : pts;
}

/** Pull a point into the polygon (towards its centroid) if it fell outside. */
function inside(point, polygon) {
	if (point && polygonContains(polygon, point)) return point;
	const c = polygonCentroid(polygon);
	if (!point) return c;
	for (let t = 0.2; t < 1; t += 0.2) {
		const p = [point[0] + (c[0] - point[0]) * t, point[1] + (c[1] - point[1]) * t];
		if (polygonContains(polygon, p)) return p;
	}
	return c;
}

/**
 * @param {{key: string, value: number}[]} items
 * @param {[number, number][]} clip
 * @param {Map<string, {x: number, y: number, weight: number}> | null} prev
 */
function layout(items, clip, prev, prng) {
	const sim = voronoiMapSimulation(items)
		.weight((d) => d.value)
		.clip(clip)
		.prng(prng)
		.convergenceRatio(0.005)
		.maxIterationCount(300)
		.minWeightRatio(0.005);

	if (prev) {
		sim.initialPosition((d) => {
			const p = prev.get(d.key);
			return inside(p ? [p.x, p.y] : null, clip);
		});
	} else {
		sim.initialPosition(voronoiMapInitialPositionPie());
	}

	sim.stop();
	let state = sim.state();
	while (!state.ended) {
		sim.tick();
		state = sim.state();
	}
	return state.polygons;
}

const sitesOf = (polygons) =>
	new Map(polygons.map((p) => [p.site.originalObject.data.originalData.key, p.site]));

/**
 * @param {Record<string, number>[]} rows one per year, ascending
 * @param {string[]} groups top-level keys (including 'Renewables')
 * @param {string[]} renewables keys inside the renewables group
 * @returns {Map<number, {key: string, value: number, polygon: [number, number][], group: boolean, child: boolean}[]>}
 */
export function voronoiByYear(rows, groups, renewables) {
	const prng = seeded(2026);
	const clip = circle(R);
	const out = new Map();
	let prevTop = null;
	let prevSub = null;

	for (const row of rows) {
		const top = layout(
			groups.map((key) => ({ key, value: row[key] })),
			clip,
			prevTop,
			prng
		);
		prevTop = sitesOf(top);

		const renCell = top.find((p) => p.site.originalObject.data.originalData.key === 'Renewables');
		const renClip = renCell.map((pt) => [pt[0], pt[1]]);
		const sub = layout(
			renewables.map((key) => ({ key, value: row[key] })),
			renClip,
			prevSub,
			prng
		);
		prevSub = sitesOf(sub);

		const cell = (p, extra) => {
			const { key, value } = p.site.originalObject.data.originalData;
			return { key, value, polygon: p.map((pt) => [pt[0], pt[1]]), ...extra };
		};
		out.set(row.year, [
			...top.map((p) => cell(p, { group: true, child: false })),
			...sub.map((p) => cell(p, { group: false, child: true }))
		]);
	}
	return out;
}
