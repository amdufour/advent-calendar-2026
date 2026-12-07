// Dec 8 · Women in parliaments: for each country, the share of women in the lower (or only)
// chamber compared with their share of the adult population (Our World in Data, from the UN).
// 1 is parity; 0.5, half as many women as parity would give; above 1, more.
// Each row is a dumbbell from the country's first year in the file (2021 for most) to its
// latest (2026 for most).
import { csvParse } from 'd3-dsv';

export const FILE = 'data/8/representation-of-women-in-lower-chamber-of-parliament.csv';

/** The bands: Our World in Data's map bins. It names the first and the last; the names in
 * between are ours, a ladder down from "Very underrepresented" to parity */
export const BANDS = [
	{ from: 0, to: 0.2, name: 'Very underrepresented' },
	{ from: 0.2, to: 0.4, name: 'Underrepresented' },
	{ from: 0.4, to: 0.6, name: 'Somewhat underrepresented' },
	{ from: 0.6, to: 0.8, name: 'Slightly underrepresented' },
	{ from: 0.8, to: 1, name: 'Near parity' },
	{ from: 1, to: 2, name: 'Overrepresented' }
];
/** A value's band: up to and including 1 is "near parity"; above 1, over */
export const bandOf = (/** @type {number} */ v) =>
	v > 1 ? 5 : v >= 1 ? 4 : Math.min(4, Math.floor(v / 0.2 + 1e-9));

/**
 * @typedef {{
 *   key: string, name: string, continent: string,
 *   values: {year: number, value: number}[],
 *   first: {year: number, value: number}, last: {year: number, value: number},
 *   change: number
 * }} Row
 */

/** Shorter names, as on the other days */
const NAME = {
	'Democratic Republic of Congo': 'DR Congo',
	'Saint Vincent and the Grenadines': 'St Vincent & Grenadines',
	'Saint Kitts and Nevis': 'St Kitts & Nevis',
	'Bosnia and Herzegovina': 'Bosnia & Herzegovina',
	'Antigua and Barbuda': 'Antigua & Barbuda',
	'Sao Tome and Principe': 'São Tomé & Príncipe',
	'Trinidad and Tobago': 'Trinidad & Tobago',
	'United Arab Emirates': 'UAE',
	'Micronesia (country)': 'Micronesia',
	"Cote d'Ivoire": 'Côte d’Ivoire'
};

/** @param {string} csv */
export function parse(csv) {
	/** @type {Map<string, {continent: string, values: {year: number, value: number}[]}>} */
	const by = new Map();
	for (const r of csvParse(csv.replace(/^\uFEFF/, ''))) {
		const value = r[/** @type {string} */ (Object.keys(r)[3])];
		if (value === '' || value === undefined) continue;
		const continent = r['World region according to OWID'] ?? '';
		// countries carry their continent; the world too is kept (the other aggregates aren't)
		if (!continent && r.Entity !== 'World') continue;
		const e = by.get(r.Entity) ?? { continent, values: [] };
		e.values.push({ year: +r.Year, value: +value });
		by.set(r.Entity, e);
	}
	/** @returns {Row} */
	const row = (/** @type {string} */ key) => {
		const { continent, values } = /** @type {NonNullable<ReturnType<typeof by.get>>} */ (
			by.get(key)
		);
		values.sort((a, b) => a.year - b.year);
		const first = values[0];
		const last = /** @type {{year: number, value: number}} */ (values.at(-1));
		return {
			key,
			name: NAME[key] ?? key,
			continent,
			values,
			first,
			last,
			change: last.value - first.value
		};
	};
	const world = row('World');
	const rows = [...by.keys()].filter((k) => k !== 'World').map(row);
	const lastYear = Math.max(...rows.map((r) => r.last.year));
	const firstYear = Math.min(...rows.map((r) => r.first.year));
	return { world, rows, firstYear, lastYear };
}

/** Continents, in the order they're listed */
export const CONTINENTS = ['Africa', 'Asia', 'Europe', 'North America', 'South America', 'Oceania'];

/** 0.5 → "0.50" */
export const ratio = (/** @type {number} */ v) => v.toFixed(2);
/** 0.03 → "+0.03", −0.3 → "−0.30", 0 → "no change" */
export const signed = (/** @type {number} */ d) =>
	Math.abs(d) < 0.005 ? 'no change' : `${d > 0 ? '+' : '−'}${Math.abs(d).toFixed(2)}`;
