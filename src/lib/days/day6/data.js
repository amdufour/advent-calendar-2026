// Dec 6 · Bans on corporal punishment of children: every country that fully prohibits it,
// with the year of the law (End Corporal Punishment's countdown, one row per country).
import { csvParse } from 'd3-dsv';

export const FILE = 'data/6/Corporal Punishment Bans by Year - Bans.csv';
export const FIRST = 1979;
export const LAST = 2026; // the step runs on to today, flat after the last law

/** Short names, to match the other days */
const NAME = { 'Czech Republic': 'Czechia' };

/**
 * One entry per year from FIRST to LAST: the countries that banned it that year and the
 * running total at the end of the year.
 * @param {string} csv
 */
export function parse(csv) {
	/** @type {Map<number, string[]>} */
	const byYear = new Map();
	for (const r of csvParse(csv.replace(/^\uFEFF/, ''))) {
		const year = +r.Year;
		if (!year || !r.Country) continue;
		const name = NAME[r.Country] ?? r.Country;
		byYear.set(year, [...(byYear.get(year) ?? []), name]);
	}
	const years = [];
	let total = 0;
	for (let year = FIRST; year <= LAST; year++) {
		const countries = (byYear.get(year) ?? []).sort((a, b) => a.localeCompare(b));
		total += countries.length;
		years.push({ year, countries, total });
	}
	return years;
}
