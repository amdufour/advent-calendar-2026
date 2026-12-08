// Dec 11 · Neglected tropical diseases (NTDs) eliminated: every elimination validated or
// certified by WHO, by country, disease and year, as of June 2026 (WHO, Global report on
// neglected tropical diseases 2026, figure 3.5: 90 eliminations in 63 countries).
// WHO's road map goal: 100 countries with at least one NTD eliminated by 2030.
import { csvParse } from 'd3-dsv';

export const FILE = 'data/11/NTD Eliminations by Country - Eliminations.csv';
export const FIRST = 1997;
export const LAST = 2026; // as of June 2026
export const GOAL = { year: 2030, countries: 100 };

/**
 * The diseases, bottom to top in the stack: the four with the most eliminations, then the
 * rest together (one to five each)
 */
export const GROUPS = [
	{ key: 'TRA', name: 'Trachoma', color: 'var(--color-teal)' },
	{ key: 'LF', name: 'Lymphatic filariasis', color: 'var(--color-yellow)' },
	{ key: 'GWD', name: 'Guinea worm', color: 'var(--color-paprika)' }, // not caramel: too close to the yellow beside it
	{ key: 'HAT', name: 'Sleeping sickness', color: 'var(--color-lilac)' },
	{ key: 'OTHER', name: 'Other NTDs', color: 'var(--color-grey-darker)' }
];
/** a disease code's group: both forms of sleeping sickness together, the rarest as other */
const groupOf = (/** @type {string} */ code) =>
	code.startsWith('HAT') ? 'HAT' : ['TRA', 'LF', 'GWD'].includes(code) ? code : 'OTHER';

/** Shorter disease names, for the tooltips */
const SHORT = {
	'Guinea worm (dracunculiasis)': 'Guinea worm',
	'Onchocerciasis (river blindness)': 'River blindness',
	'Sleeping sickness (gambiense)': 'Sleeping sickness',
	'Sleeping sickness (rhodesiense)': 'Sleeping sickness',
	'Rabies (dog-mediated)': 'Rabies'
};

/**
 * @typedef {{country: string, disease: string, group: string}} Elimination
 * @typedef {{
 *   year: number, added: Elimination[], newCountries: string[],
 *   countries: number, eliminations: number, byGroup: Record<string, number>
 * }} Year
 */

/** @param {string} csv @returns {{years: Year[], others: string[]}} */
export function parse(csv) {
	const rows = csvParse(csv.replace(/^\uFEFF/, '')).map((r) => ({
		year: +r.Year,
		country: r.Country,
		disease: SHORT[r.Disease] ?? r.Disease,
		group: groupOf(r.Code)
	}));
	/** @type {Year[]} */
	const years = [];
	const seen = new Set();
	/** @type {Record<string, number>} */
	const byGroup = Object.fromEntries(GROUPS.map((g) => [g.key, 0]));
	let eliminations = 0;
	for (let year = FIRST; year <= LAST; year++) {
		const added = rows
			.filter((r) => r.year === year)
			.sort((a, b) => a.country.localeCompare(b.country));
		const newCountries = [];
		for (const r of added) {
			byGroup[r.group]++;
			eliminations++;
			if (!seen.has(r.country)) {
				seen.add(r.country);
				newCountries.push(r.country);
			}
		}
		years.push({
			year,
			added: added.map(({ country, disease, group }) => ({ country, disease, group })),
			newCountries,
			countries: seen.size,
			eliminations,
			byGroup: { ...byGroup }
		});
	}
	const others = [...new Set(rows.filter((r) => r.group === 'OTHER').map((r) => r.disease))].sort(
		(a, b) => a.localeCompare(b)
	);
	return { years, others };
}

/** "a", "a and b", "a, b and c" */
export const list = (/** @type {string[]} */ c) =>
	c.length < 2 ? c.join('') : `${c.slice(0, -1).join(', ')} and ${c.at(-1)}`;
