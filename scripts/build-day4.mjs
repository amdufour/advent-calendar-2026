// Dec 4 · Builds the two files the page loads next to marine-protected-areas.csv:
//   static/data/4/waters-area.csv  each country's marine area (km²), sizing the circles
//   static/data/4/shapes.json      each country's silhouette, Equal Earth, fitted to 100×100
//   static/data/4/shapes-detail/   the same, finer, one file per country (the zoomed card)
// plus the world's land (WLD), for the world reference glyph
// Run once (needs the network): node scripts/build-day4.mjs
//
// Marine area: Marine Regions, Maritime Boundaries v12 (Flanders Marine Institute), the
// boundaries UNEP-WCMC uses for the "% of territorial waters" denominator. Each country gets
// its own 200 nautical mile zones (ISO territory code); overlapping claims and joint regimes
// are left out, except where a country has nothing else (Gibraltar, Ukraine). Hong Kong has
// no zone of its own there: its 1,651 km² of waters come from the Hong Kong government.
//
// Silhouettes: Natural Earth 1:10m (world-atlas). Islands and lands more than 1,500 km from
// the main landmass are dropped (Alaska, Hawaii, French Guiana, the Canaries…) so the shape
// stays recognisable, unless the country has no main landmass (Kiribati, French Polynesia…).
// Islands too small to draw an outline for become dots.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { csvParse } from 'd3-dsv';
import { geoArea, geoCentroid, geoDistance, geoEqualEarth, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';

const DIR = 'static/data/4';
const WFS =
	'https://geo.vliz.be/geoserver/MarineRegions/wfs?service=WFS&version=1.0.0&request=GetFeature' +
	'&typeName=MarineRegions:eez&propertyName=geoname,iso_ter1,iso_sov1,area_km2,pol_type' +
	'&outputFormat=application/json';

// countries in the data (regions and income groups left out)
const rows = csvParse(readFileSync(`${DIR}/marine-protected-areas.csv`, 'utf8'));
const countries = [
	...new Map(rows.filter((r) => !/^(OWID|WB)_/.test(r.Code)).map((r) => [r.Code, r.Entity]))
];

// ---- marine area
const zones = (await (await fetch(WFS)).json()).features.map((f) => f.properties);
// zones Marine Regions files without a territory code
const UNCODED = { 'Exclusive Economic Zone (Alaska)': 'USA', 'Zone (Hawaii)': 'USA' };
const area = {};
for (const z of zones) {
	if (z.pol_type !== '200NM') continue;
	const code = z.iso_ter1 ?? Object.entries(UNCODED).find(([k]) => z.geoname.includes(k))?.[1];
	if (code) area[code] = (area[code] ?? 0) + z.area_km2;
}
for (const z of zones) if (z.iso_ter1 && !area[z.iso_ter1]) area[z.iso_ter1] = z.area_km2;
area.HKG = 1651;

const missingArea = countries.filter(([c]) => !area[c]);
if (missingArea.length) throw new Error(`No marine area for ${missingArea.join(', ')}`);
writeFileSync(
	`${DIR}/waters-area.csv`,
	'Code,Country,Marine area (km2)\n' +
		countries.map(([c, n]) => `${c},"${n}",${Math.round(area[c])}`).join('\n') +
		'\n'
);

// ---- silhouettes
const topo = JSON.parse(readFileSync('node_modules/world-atlas/countries-10m.json', 'utf8'));
const features = feature(topo, topo.objects.countries).features;
// data name → Natural Earth name, where they differ
const NE = {
	'American Samoa': 'American Samoa',
	'Antigua and Barbuda': 'Antigua and Barb.',
	'Bosnia and Herzegovina': 'Bosnia and Herz.',
	'British Virgin Islands': 'British Virgin Is.',
	'Cape Verde': 'Cabo Verde',
	'Cayman Islands': 'Cayman Is.',
	"Cote d'Ivoire": "Côte d'Ivoire",
	Curacao: 'Curaçao',
	'Democratic Republic of Congo': 'Dem. Rep. Congo',
	'Dominican Republic': 'Dominican Rep.',
	'East Timor': 'Timor-Leste',
	'Equatorial Guinea': 'Eq. Guinea',
	'Faroe Islands': 'Faeroe Is.',
	'French Polynesia': 'Fr. Polynesia',
	'Marshall Islands': 'Marshall Is.',
	'Micronesia (country)': 'Micronesia',
	'Northern Mariana Islands': 'N. Mariana Is.',
	'Saint Kitts and Nevis': 'St. Kitts and Nevis',
	'Saint Martin (French part)': 'St-Martin',
	'Saint Vincent and the Grenadines': 'St. Vin. and Gren.',
	'Sao Tome and Principe': 'São Tomé and Principe',
	'Sint Maarten (Dutch part)': 'Sint Maarten',
	'Solomon Islands': 'Solomon Is.',
	'Turks and Caicos Islands': 'Turks and Caicos Is.',
	'United States': 'United States of America',
	'United States Virgin Islands': 'U.S. Virgin Is.'
};

const polygons = (g) =>
	g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
const BOX = 100;
const round = (v, step = 0.1) => Math.round(v / step) * step;
const fmt = (v, step) => String(+round(v, step).toFixed(2));

/** ring → path, dropping points closer than `tol` to the last one kept, rounded to `step` */
function ringPath(ring, tol, step) {
	const pts = [];
	for (const p of ring) {
		const last = pts.at(-1);
		if (!last || Math.hypot(p[0] - last[0], p[1] - last[1]) >= tol) pts.push(p);
	}
	if (pts.length < 3) return '';
	return 'M' + pts.map((p) => `${fmt(p[0], step)},${fmt(p[1], step)}`).join('L') + 'Z';
}

// Two levels of detail (units of the 100×100 box): the grid's small circles, and the zoomed
// card (about 90px wide), loaded one country at a time when it opens.
// tol: points closer than this are dropped · dot: islands smaller than this become dots ·
// gap: dots closer than this merge · step: coordinates rounded to this
const GRID = { tol: 1.4, dot: 0.8, gap: 1.2, step: 0.1 };
const ZOOMED = { tol: 0.3, dot: 0.25, gap: 0.4, step: 0.02 };

/** a silhouette's path and dots at one level of detail */
function draw(polys, proj, path, { tol, dot, gap, step }) {
	let d = '';
	const dots = [];
	for (const p of polys) {
		const [[a, b], [c, e]] = path.bounds(p.geo);
		const size = Math.max(c - a, e - b);
		// islands keep their outline (simplified less the smaller they are)…
		const outline =
			size < dot
				? ''
				: p.geo.coordinates
						.map((ring) =>
							ringPath(
								ring.map((pt) => proj(pt)),
								Math.min(tol, size / 5),
								step
							)
						)
						.join('');
		if (outline) {
			d += outline;
			continue;
		}
		// …unless they're too small to see: then a dot, one per spot
		const [x, y] = path.centroid(p.geo);
		if (!dots.some(([u, v]) => Math.hypot(u - x, v - y) < gap))
			dots.push([+fmt(x, step), +fmt(y, step)]);
	}
	return { d, dots };
}

const shapes = {};
const detail = {};
for (const [code, name] of countries) {
	const ne = NE[name] ?? name;
	const f = features.find((x) => x.properties.name === ne);
	if (!f) throw new Error(`No shape for ${name} (${ne})`);
	let polys = polygons(f.geometry).map((coordinates) => ({
		geo: { type: 'Polygon', coordinates },
		area: geoArea({ type: 'Polygon', coordinates })
	}));
	const total = polys.reduce((s, p) => s + p.area, 0);
	const main = polys.reduce((a, b) => (b.area > a.area ? b : a));
	// a main landmass: keep what's near it
	if (main.area > total * 0.4) {
		const c = geoCentroid(main.geo);
		polys = polys.filter((p) => geoDistance(c, geoCentroid(p.geo)) * 6371 < 1500);
	}
	const geo = { type: 'MultiPolygon', coordinates: polys.map((p) => p.geo.coordinates) };
	const [lon] = geoCentroid(geo);
	const proj = geoEqualEarth()
		.rotate([-lon, 0])
		.fitExtent(
			[
				[0, 0],
				[BOX, BOX]
			],
			geo
		);
	const path = geoPath(proj);
	const [[x0, y0], [x1, y1]] = path.bounds(geo);
	shapes[code] = { w: +fmt(x1 - x0, 0.1), h: +fmt(y1 - y0, 0.1), ...draw(polys, proj, path, GRID) };
	detail[code] = draw(polys, proj, path, ZOOMED);
}
// the world, for the reference glyph: all land but Antarctica, Equal Earth as is. Drawn by
// d3's path generator, which cuts shapes at the antimeridian (eastern Russia, Fiji): the
// point-by-point drawing above would run lines across the map. No dots: at this size the
// small islands are noise. The 1:110m outline is enough for both sizes.
{
	const landOf = (/** @type {string} */ file) => {
		const t = JSON.parse(readFileSync(`node_modules/world-atlas/${file}`, 'utf8'));
		const f = feature(t, t.objects.land);
		const g = f.geometry ?? f.features[0].geometry;
		return {
			type: 'MultiPolygon',
			coordinates: polygons(g).filter(
				(c) => geoCentroid({ type: 'Polygon', coordinates: c })[1] > -60
			)
		};
	};
	const land = landOf('land-110m.json');
	const proj = geoEqualEarth().fitExtent(
		[
			[0, 0],
			[BOX, BOX]
		],
		land
	);
	shapes.WLD = { d: geoPath(proj).digits(1)(land), dots: [] };
	detail.WLD = { d: geoPath(proj).digits(2)(land), dots: [] };
}
writeFileSync(`${DIR}/shapes.json`, JSON.stringify(shapes));
mkdirSync(`${DIR}/shapes-detail`, { recursive: true });
for (const [code, s] of Object.entries(detail)) {
	writeFileSync(`${DIR}/shapes-detail/${code}.json`, JSON.stringify(s));
}
console.log(countries.length, 'countries');
