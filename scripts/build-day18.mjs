// Dec 18 · Cerrado deforestation. Builds static/data/18/cerrado.json from INPE's PRODES Cerrado
// data (TerraBrasilis), kept in data-raw/18 (not served):
//   - terrabrasilis_cerrado_*PM.csv: deforestation per municipality and year, km²
//   - geo/*.json: TerraBrasilis' biome border, states and municipalities clipped to the biome
//     (WFS layers prodes-cerrado-nb:biome_border, states_cerrado_biome, municipalities_cerrado_biome)
// The shapes are projected here (conic equal-area, 1000 units wide) and written as SVG paths,
// snapped to a half-unit grid: neighbours share their snapped vertices, so no gaps open between them.
// Run: node scripts/build-day18.mjs
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { csvParse } from 'd3-dsv';
import { geoArea, geoConicEqualArea, geoPath } from 'd3-geo';

const RAW = 'data-raw/18';
const OUT = 'static/data/18/cerrado.json';
const W = 1000;
const R = 6371.0088; // km, the Earth's mean radius

const read = (/** @type {string} */ f) => JSON.parse(readFileSync(`${RAW}/geo/${f}.json`, 'utf8'));
const biome = read('biome_border');
const states = read('states_cerrado_biome');
const munis = read('municipalities_cerrado_biome');

// d3 wants each polygon's outer ring clockwise; the WFS gives them the other way round
const rewind = (/** @type {any} */ geom) => {
	const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates;
	const fixed = polys.map((/** @type {number[][][]} */ rings) =>
		geoArea({ type: 'Polygon', coordinates: rings }) > 2 * Math.PI
			? rings.map((r) => [...r].reverse())
			: rings
	);
	return { type: 'MultiPolygon', coordinates: fixed };
};
for (const f of [...biome.features, ...states.features, ...munis.features])
	f.geometry = rewind(f.geometry);

const projection = geoConicEqualArea().rotate([47, 0]).parallels([-20, -5]).fitWidth(W, biome);
const H = Math.ceil(
	biome.features[0].geometry.coordinates
		.flat(2)
		.reduce((/** @type {number} */ a, /** @type {any} */ p) => Math.max(a, projection(p)[1]), 0)
);

/**
 * a shape as an SVG path. Points snap to a grid of GRID units and repeats and points in a straight
 * line between their neighbours drop: neighbours snap their shared border the same way, so no gap
 * opens between them. Relative moves keep the numbers short.
 */
const GRID = 1.5;
const toPath = (/** @type {any} */ geom) => {
	let d = '';
	for (const rings of geom.coordinates)
		for (const ring of rings) {
			/** @type {[number, number][]} grid steps */
			let pts = [];
			for (const p of ring) {
				const [px, py] = /** @type {[number, number]} */ (projection(p));
				const q = /** @type {[number, number]} */ ([Math.round(px / GRID), Math.round(py / GRID)]);
				const prev = pts.at(-1);
				if (!prev || prev[0] !== q[0] || prev[1] !== q[1]) pts.push(q);
			}
			const [a, z] = [pts[0], pts.at(-1)];
			if (a && z && a !== z && a[0] === z[0] && a[1] === z[1]) pts.pop();
			// drop repeats and points on a straight line between their neighbours (spikes too), until
			// none is left
			for (let n = -1; n !== pts.length && pts.length >= 3;) {
				n = pts.length;
				pts = pts.filter((p, i) => {
					const b = pts[(i - 1 + n) % n];
					const c = pts[(i + 1) % n];
					if (p[0] === b[0] && p[1] === b[1]) return false;
					return (p[0] - b[0]) * (c[1] - b[1]) - (p[1] - b[1]) * (c[0] - b[0]) !== 0;
				});
			}
			if (pts.length < 3) continue;
			const s = (/** @type {number} */ v) => String(Math.round(v * GRID * 10) / 10);
			d += `M${s(pts[0][0])} ${s(pts[0][1])}l`;
			d += pts
				.slice(1)
				.map((p, i) => `${s(p[0] - pts[i][0])} ${s(p[1] - pts[i][1])}`)
				.join(' ')
				.replace(/ -/g, '-');
			d += 'z';
		}
	return d;
};

// a state's label: at the centre of its largest piece
const labelAt = (/** @type {any} */ geom) => {
	const path = geoPath(projection);
	const pieces = geom.coordinates.map((/** @type {any} */ c) => ({
		type: 'Polygon',
		coordinates: c
	}));
	const big = pieces.reduce((a, b) => (path.area(b) > path.area(a) ? b : a));
	return path.centroid(big).map((v) => Math.round(v));
};

// ---- the deforestation ----
const csvFile = readdirSync(RAW).find((f) => f.endsWith('PM.csv'));
if (!csvFile) throw new Error('municipal CSV not found');
const rows = csvParse(readFileSync(`${RAW}/${csvFile}`, 'utf8').replace(/^\uFEFF/, ''));

// PRODES Cerrado mapped every other year until 2012; TerraBrasilis gives each year of a pair half
// the pair's clearing. One step per pair (labelled by its two years), then one per year.
/** @type {{label: string, year: number}[]} */
const periods = [];
for (let y = 2002; y <= 2012; y += 2)
	periods.push({ label: `${y - 1}–${String(y).slice(2)}`, year: y });
const last = Math.max(...rows.map((r) => +r.year));
for (let y = 2013; y <= last; y++) periods.push({ label: String(y), year: y });

/** @type {Map<string, {name: string, state: string, v: number[]}>} */
const byMuni = new Map();
for (const r of rows) {
	const i = periods.findIndex((p) => p.year === +r.year);
	if (i < 0) continue; // 2000: everything cleared before 2001, not a year's clearing
	let m = byMuni.get(r.geocode_ibge);
	if (!m) {
		m = { name: r.municipality, state: r.state, v: periods.map(() => 0) };
		byMuni.set(r.geocode_ibge, m);
	}
	m.v[i] = +r.areakm;
}

const ufOf = new Map(
	states.features.map((/** @type {any} */ f) => [f.properties.nome, f.properties.sigla])
);
const round = (/** @type {number} */ v, d = 2) => Math.round(v * 10 ** d) / 10 ** d;

const outMunis = munis.features.map((/** @type {any} */ f) => {
	const id = f.properties.geocodigo;
	const m = byMuni.get(id);
	if (!m) throw new Error(`no data for ${id} ${f.properties.nome}`);
	byMuni.delete(id);
	return {
		id,
		name: m.name,
		uf: ufOf.get(m.state),
		km2: round(geoArea(f) * R * R, 1),
		v: m.v.map((x) => round(x)),
		d: toPath(f.geometry)
	};
});
if (byMuni.size) throw new Error(`data without a shape: ${[...byMuni.keys()].join(', ')}`);

const outStates = states.features.map((/** @type {any} */ f) => {
	const uf = f.properties.sigla;
	const own = outMunis.filter((m) => m.uf === uf);
	return {
		uf,
		name: f.properties.nome,
		km2: Math.round(geoArea(f) * R * R),
		label: labelAt(f.geometry),
		v: periods.map((_, i) =>
			round(
				own.reduce((s, m) => s + m.v[i], 0),
				1
			)
		),
		d: toPath(f.geometry)
	};
});

const out = {
	size: [W, H],
	periods: periods.map((p) => p.label),
	biome: {
		km2: Math.round(geoArea(biome.features[0]) * R * R),
		d: toPath(biome.features[0].geometry)
	},
	states: outStates,
	munis: outMunis
};
mkdirSync('static/data/18', { recursive: true });
writeFileSync(OUT, JSON.stringify(out));
console.log(
	`${OUT}: ${(JSON.stringify(out).length / 1024).toFixed(0)} KB, ${outMunis.length} municipalities, ${outStates.length} states, ${periods.length} periods, ${W}×${H}`
);
for (const s of outStates)
	console.log(s.uf, s.v[0], s.v.at(-1), `${Math.round((100 * (s.v.at(-1) - s.v[0])) / s.v[0])}%`);
