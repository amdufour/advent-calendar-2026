// Dec 14 · Healthy diets more affordable. FAO, IFAD, UNICEF, WFP and WHO, The State of Food
// Security and Nutrition in the World 2026 (SOFI): for each country, region and the world, 2017 to
// 2025, the share and number of people who can't afford a healthy diet, and its cost (PPP dollars
// a person a day).
// "China" covers mainland China and Taiwan Province of China (Hong Kong and Macao have no figure),
// so the waterfall and the scatter leave out the mainland and Taiwan rows to count them once.
import { csvParse } from 'd3-dsv';

export const FILE = 'data/14/Healthy Diet Affordability (SOFI 2026) - Long format.csv';
export const FIRST = 2017;
export const LAST = 2025;
export const FROM = 2021; // the waterfall's and the scatter's start: the headline's period

/** rows counted inside another ("China") */
const INSIDE = ['China, mainland', 'Taiwan Province of China'];

/** shorter country names */
const SHORT = {
	'United States of America': 'United States',
	'Russian Federation': 'Russia',
	'Democratic Republic of the Congo': 'DR Congo',
	'United Republic of Tanzania': 'Tanzania',
	"Lao People's Democratic Republic": 'Laos',
	"Democratic People's Republic of Korea": 'North Korea',
	'Republic of Korea': 'South Korea',
	'Republic of Moldova': 'Moldova',
	'Syrian Arab Republic': 'Syria',
	'United Kingdom of Great Britain and Northern Ireland': 'United Kingdom',
	'Netherlands (Kingdom of the)': 'Netherlands',
	'Taiwan Province of China': 'Taiwan'
};
/** a country's short name: the list above, or without its bracketed part */
export const short = (/** @type {string} */ a) =>
	SHORT[/** @type {keyof typeof SHORT} */ (a)] ?? a.replace(/\s*\(.*\)$/, '');

/**
 * @typedef {{share: number | null, number: number | null, cost: number | null}} Point
 * @typedef {{area: string, name: string, level: string, region: string, years: Record<number, Point>}} Area
 */

/** a figure, or null when blank; "<0.1" as 0 */
const num = (/** @type {string} */ v) => (v === '' ? null : v.startsWith('<') ? 0 : +v);

/** @param {string} csv @returns {Map<string, Area>} */
export function parse(csv) {
	/** @type {Map<string, Area>} */
	const areas = new Map();
	for (const r of csvParse(csv.replace(/^\uFEFF/, ''))) {
		let a = areas.get(r.Area);
		if (!a) {
			a = { area: r.Area, name: short(r.Area), level: r.Level, region: r.Region, years: {} };
			areas.set(r.Area, a);
		}
		a.years[+r.Year] = {
			share: num(r['Share unable (%)']),
			number: num(r['Number unable (millions)']),
			cost: num(r['Cost of a healthy diet (PPP $)'])
		};
	}
	return areas;
}

/** the countries, each once */
export const countries = (/** @type {Map<string, Area>} */ areas) =>
	[...areas.values()].filter((a) => a.level === 'Country' && !INSIDE.includes(a.area));

/** the regions, in SOFI's order */
export const regions = (/** @type {Map<string, Area>} */ areas) =>
	[...areas.values()].filter((a) => a.level === 'Region');

/**
 * @typedef {{key: string, name: string, change: number, from: number, to: number,
 *   kind: 'down' | 'up' | 'rest' | 'total', n?: number}} Step
 */

/**
 * The waterfall, FROM to LAST in millions: the biggest drops one by one, the other drops
 * together, the biggest rises, the other rises, the countries without a published figure (the
 * world's change less the countries'), and the world's net change
 * @param {Map<string, Area>} areas
 * @returns {Step[]}
 */
export function waterfall(areas, downs = 7, ups = 4) {
	const world = /** @type {Area} */ (areas.get('WORLD'));
	const change = (/** @type {Area} */ a) =>
		/** @type {number} */ (a.years[LAST].number) - /** @type {number} */ (a.years[FROM].number);
	const known = countries(areas)
		.filter((a) => a.years[FROM]?.number != null && a.years[LAST]?.number != null)
		.map((a) => ({ name: a.name, change: change(a) }));
	const fell = known.filter((c) => c.change < 0).sort((a, b) => a.change - b.change);
	const rose = known.filter((c) => c.change > 0).sort((a, b) => b.change - a.change);
	const sum = (/** @type {{change: number}[]} */ l) => l.reduce((s, c) => s + c.change, 0);
	const net = change(world);
	/** @type {Omit<Step, 'from' | 'to'>[]} */
	const items = [
		...fell.slice(0, downs).map((c) => ({
			key: c.name,
			name: c.name,
			change: c.change,
			kind: /** @type {const} */ ('down')
		})),
		{
			key: 'other-down',
			name: `${fell.length - downs} other countries`,
			change: sum(fell.slice(downs)),
			kind: 'down',
			n: fell.length - downs
		},
		...rose.slice(0, ups).map((c) => ({
			key: c.name,
			name: c.name,
			change: c.change,
			kind: /** @type {const} */ ('up')
		})),
		{
			key: 'other-up',
			name: `${rose.length - ups} other countries`,
			change: sum(rose.slice(ups)),
			kind: 'up',
			n: rose.length - ups
		},
		{ key: 'rest', name: 'Without figures', change: net - sum(known), kind: 'rest' }
	];
	let run = 0;
	/** @type {Step[]} */
	const out = items.map((s) => {
		const from = run;
		run += s.change;
		return { ...s, from, to: run };
	});
	out.push({ key: 'total', name: 'World', change: net, from: 0, to: net, kind: 'total' });
	return out;
}

/**
 * @typedef {{name: string, region: string, c0: number, c1: number, s0: number, s1: number,
 *   n1: number | null}} Move
 */
/** the scatter: each country with a cost and a share in FROM and LAST */
export function moves(/** @type {Map<string, Area>} */ areas) {
	/** @type {Move[]} */
	const out = [];
	for (const a of countries(areas)) {
		const p = a.years[FROM];
		const q = a.years[LAST];
		if (p?.cost == null || q?.cost == null || p.share == null || q.share == null) continue;
		out.push({
			name: a.name,
			region: a.region,
			c0: p.cost,
			c1: q.cost,
			s0: p.share,
			s1: q.share,
			n1: q.number
		});
	}
	return out;
}

export const fmt = (/** @type {number} */ n, d = 0) =>
	n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
