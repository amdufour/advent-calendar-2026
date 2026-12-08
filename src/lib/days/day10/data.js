// Dec 10 · Same-sex marriage: the countries where it's legal, 2000–2025, and their share of
// each World Bank income group.
// - same-sex-marriage-countries.csv: Pew Research Center's 39 countries (June 2025) with the
//   year it took effect, rebuilt from Our World in Data's counts (they match every year).
// - income-groups-by-year.csv: for each year and income group, how many economies the World
//   Bank put in the group THAT year, and which of the 39 were among them (made from Our World
//   in Data's World Bank income groups). Our World in Data's own counts use today's groups for
//   every year instead: Costa Rica (legal from 2020) counts as high income from 2020 there,
//   but as upper-middle income until 2023 here.
import { csvParse } from 'd3-dsv';

export const COUNTRIES_FILE = 'data/10/same-sex-marriage-countries.csv';
export const GROUPS_FILE = 'data/10/income-groups-by-year.csv';
export const FIRST = 2000;
export const LAST = 2025;

/** The income groups, poorest first, with the short names shown */
export const GROUPS = [
	{ key: 'Low-income countries', name: 'Low income' },
	{ key: 'Lower-middle-income countries', name: 'Lower-middle income' },
	{ key: 'Upper-middle-income countries', name: 'Upper-middle income' },
	{ key: 'High-income countries', name: 'High income' }
];

/** The pride flag's six stripes, top to bottom (drawn at reduced opacity: FLAG_OPACITY) */
export const FLAG = ['#e40303', '#ff8c00', '#ffed00', '#008026', '#004dff', '#750787'];
export const FLAG_OPACITY = 0.7;

/** @param {string} csv */
export function parseCountries(csv) {
	const rows = csvParse(csv.replace(/^\uFEFF/, '')).map((r) => ({
		country: r.Country,
		year: +r['Year legal'],
		continent: r['Continent (OWID)']
	}));
	/** one entry per year: the countries that legalized it that year, and the running total */
	const years = [];
	let total = 0;
	for (let year = FIRST; year <= LAST; year++) {
		const added = rows
			.filter((r) => r.year === year)
			.map((r) => r.country)
			.sort((a, b) => a.localeCompare(b));
		total += added.length;
		years.push({ year, added, total });
	}
	return years;
}

/** Each country's continent (Our World in Data's), from the countries file */
export function continents(/** @type {string} */ csv) {
	return new Map(
		csvParse(csv.replace(/^\uFEFF/, '')).map((r) => [r.Country, r['Continent (OWID)']])
	);
}

/**
 * Countries grouped by continent, continents and countries in alphabetical order
 * @param {string[]} countries
 * @param {Map<string, string>} continentOf
 */
export function byContinent(countries, continentOf) {
	/** @type {Map<string, string[]>} */
	const m = new Map();
	for (const c of countries) {
		const k = continentOf.get(c) ?? 'Other';
		m.set(k, [...(m.get(k) ?? []), c]);
	}
	return [...m.entries()]
		.sort((a, b) => a[0].localeCompare(b[0]))
		.map(([continent, names]) => ({
			continent,
			countries: names.sort((a, b) => a.localeCompare(b))
		}));
}

/**
 * @param {string} csv
 * @returns {Map<number, {key: string, economies: number, legal: number, countries: string[]}[]>}
 */
export function parseGroups(csv) {
	/** @type {Map<number, {key: string, economies: number, legal: number, countries: string[]}[]>} */
	const by = new Map();
	for (const r of csvParse(csv.replace(/^\uFEFF/, ''))) {
		const year = +r.Year;
		const list = by.get(year) ?? [];
		list.push({
			key: r['Income group'],
			economies: +r.Economies,
			legal: +r.Legal,
			countries: r['Countries where legal'] ? r['Countries where legal'].split('; ') : []
		});
		by.set(year, list);
	}
	return by;
}

/** "a", "a and b", "a, b and c" */
export const list = (/** @type {string[]} */ c) =>
	c.length < 2 ? c.join('') : `${c.slice(0, -1).join(', ')} and ${c.at(-1)}`;
