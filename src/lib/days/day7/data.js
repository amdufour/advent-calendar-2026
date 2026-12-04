// Dec 7 · Wild tigers nearly doubled: the global estimate since 1900, and the 2016 and 2023
// estimates by range country (they add up to the global figures).
import { csvParse } from 'd3-dsv';

export const GLOBAL_FILE = 'data/7/wild-tigers-global.csv';
export const COUNTRY_FILE = 'data/7/wild-tigers-by-country.csv';

/** The TX2 goal: double the 2010 count by 2022 */
export const GOAL = { from: 2010, year: 2022, value: 6400 };

/**
 * @param {string} csv
 * @returns {{year: number, value: number, low: number | null, high: number | null, comparable: boolean, note: string}[]}
 */
export function parseGlobal(csv) {
	return csvParse(csv)
		.map((r) => ({
			year: +r.Year,
			value: +r['Wild tigers'],
			low: r.Low ? +r.Low : null,
			high: r.High ? +r.High : null,
			comparable: r['Comparable with 2010 onward?'].startsWith('Yes'),
			note: r.Note
		}))
		.filter((d) => d.year && d.value)
		.sort((a, b) => a.year - b.year);
}

/** The countries named on the chart (bottom to top in the bars); the rest are grouped */
export const NAMED = ['India', 'Russia', 'Indonesia', 'Nepal'];
export const OTHERS = 'Other range countries';
export const COLORS = {
	India: 'var(--color-teal)',
	Russia: 'var(--color-yellow)',
	Indonesia: 'var(--color-grapefruit)',
	Nepal: 'var(--color-pistachio)',
	[OTHERS]: 'var(--color-grey-darker)'
};

/** @param {string} csv */
export function parseCountries(csv) {
	const rows = csvParse(csv).map((r) => ({
		country: r.Country,
		2016: r['2016 global estimate'] === '' ? null : +r['2016 global estimate'],
		2023: r['2023 global estimate'] === '' ? null : +r['2023 global estimate'],
		note: r.Note
	}));
	/** One stacked bar per year: the named countries, then the others together */
	const bar = (/** @type {2016 | 2023} */ year) => {
		const segs = NAMED.map((name) => {
			const r = rows.find((d) => d.country === name);
			return { key: name, value: r?.[year] ?? 0, members: [{ country: name, value: r?.[year] }] };
		});
		const rest = rows.filter((d) => !NAMED.includes(d.country));
		segs.push({
			key: OTHERS,
			value: rest.reduce((s, d) => s + (d[year] ?? 0), 0),
			members: rest
				.map((d) => ({ country: d.country, value: d[year] }))
				.sort((a, b) => (b.value ?? -1) - (a.value ?? -1))
		});
		let y0 = 0;
		const stacked = segs.map((s) => ({ ...s, y0, y1: (y0 += s.value) }));
		return { year, total: y0, segments: stacked };
	};
	return { rows, bars: [bar(2016), bar(2023)] };
}

export const fmt = (/** @type {number} */ n) => n.toLocaleString('en');
