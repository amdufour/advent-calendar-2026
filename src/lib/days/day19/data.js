// Dec 19 · Gavi beats its goal of 86 million girls vaccinated against HPV by the end of 2025.
import { csvParse } from 'd3-dsv';

export const FILE = 'data/19/HPV Vaccine Gavi 86 Million Girls Target - Gavi HPV girls.csv';
export const FIRST = 2014; // Gavi counts girls fully vaccinated since its HPV support began

/**
 * @typedef {{year: number, total: number, before: number, added: number, how: string,
 *   goal: number, share: number, source: string}} Year
 *   millions of girls: total by the end of the year, before = by the end of the year before
 */

/** @returns {Year[]} */
export function parse(/** @type {string} */ text) {
	const rows = csvParse(text.replace(/^\uFEFF/, ''));
	return rows
		.filter((r) => /^\d{4}$/.test(r['End of year'] ?? ''))
		.map((r) => {
			const total = +r['Cumulative girls fully vaccinated since 2014 (millions)'];
			const added = +r['Added that year (millions)'];
			const goal = +r['Gavi target for end 2025 (millions)'];
			return {
				year: +r['End of year'],
				total,
				added,
				before: Math.max(0, Math.round((total - added) * 10) / 10),
				how: r['How the yearly figure was obtained'],
				goal,
				share: (100 * total) / goal,
				source: r.Source
			};
		});
}

export const fmt = (/** @type {number} */ v, d = 0) =>
	v
		.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })
		.replace('-', '−');
/** millions, with a decimal unless it's whole */
export const mil = (/** @type {number} */ v) => fmt(v, Number.isInteger(v) ? 0 : 1);
