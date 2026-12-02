// Dec 3 · Trachoma: each country's status in WHO's tables, year after year, as a Sankey.
// Source CSV: static/data/3/trachoma-status-history.csv (compiled from WHO's Weekly
// Epidemiological Record progress reports, Our World in Data, the GET2020 Alliance's 2025
// table and WHO / partner validation announcements; see the sources in stories.js).
// The Jun 2019 values of Algeria, Peru (known to require interventions), Congo, Djibouti
// and Timor-Leste (not in the table) were read from WER 94(29), 19 July 2019, Table 1.
//
// Choices made here:
// - Columns left out: the 2013 report (target dates, no status categories) and Jun 2024
//   (the end-2024 column, a few months later, adds the Oct 2024 validations).
// - The last column, Dec 2026, isn't a table: it's the mid-2025 status, moved to
//   "validated" for countries validated since then (Fiji to Eritrea, see "Year validated").
// - Categories merged: "Not listed" and "Not required" (from 2020 on, WHO's tables leave
//   out countries thought not to need interventions), "Uncertain" (2017 only) and
//   "Investigation needed".
import { csvParse } from 'd3-dsv';

/** Statuses, top to bottom: from eliminated to most work left. Only "validated" keeps a
 * full theme colour; the others are muted (teal, mist, yellow, grapefruit with less
 * saturation) so the green stands out. Checked for colour-blind separation on the sky. */
export const STATUSES = [
	{ key: 'validated', label: 'Validated as eliminated', color: 'var(--color-pistachio)' },
	{ key: 'claims', label: 'Claims elimination', color: '#4d9396' },
	{ key: 'none', label: 'Not listed or no interventions needed', color: '#dbd6db' },
	{ key: 'unsure', label: 'Uncertain, investigation needed', color: '#c9a66c' },
	{ key: 'requires', label: 'Requires interventions', color: '#a86c6c' }
];
export const STATUS = Object.fromEntries(STATUSES.map((s) => [s.key, s]));

const CATEGORY = {
	Validated: 'validated',
	'Claims elimination': 'claims',
	'Not listed': 'none',
	'Not required': 'none',
	Uncertain: 'unsure',
	'Investigation needed': 'unsure',
	'Requires interventions': 'requires'
};

/**
 * Columns, left to right, placed on a time scale at `date` (decimal year: when the table's
 * statuses stand; WER reports without a month are published around mid-year).
 * `long` is shown in tooltips.
 */
export const COLUMNS = [
	{ field: 'Status 2017', date: 2017.5, long: '2017' },
	{ field: 'Status Jun 2019', date: 2019.45, long: 'June 2019' },
	{ field: 'Status Jun 2020', date: 2020.45, long: 'June 2020' },
	{ field: 'Status 2021', date: 2021.55, long: '2021' },
	{ field: 'Status 2022', date: 2022.55, long: '2022' },
	{ field: 'Status end 2024 (OWID)', date: 2024.95, long: 'end of 2024' },
	{ field: 'Status mid-2025', date: 2025.5, long: 'mid-2025' },
	{ field: null, date: 2026.92, long: 'December 2026' }
];

/** WHO's road map target: trachoma eliminated as a public health problem everywhere */
export const GOAL_YEAR = 2030;

/**
 * One row per country: its status key in each column.
 * @param {string} text
 * @returns {{country: string, statuses: string[], validated: string}[]}
 */
export function parseCountries(text) {
	return csvParse(text).map((r) => {
		const statuses = COLUMNS.map((c) => {
			if (c.field) return CATEGORY[r[c.field]];
			const year = Number(r['Year validated']);
			return year && year <= 2026 ? 'validated' : CATEGORY[r['Status mid-2025']];
		});
		const missing = statuses.indexOf(undefined);
		if (missing >= 0) {
			throw new Error(`Unknown status for ${r.Country} in ${COLUMNS[missing].long}`);
		}
		return { country: r.Country, statuses, validated: r['Validated (date)'] };
	});
}

/**
 * Sankey nodes (a status in a column, with its countries) and links (countries moving
 * from a status in one column to a status in the next), in counts of countries.
 * @param {ReturnType<typeof parseCountries>} countries
 */
export function sankeyData(countries) {
	const cols = COLUMNS.length;
	/** @type {{col: number, status: string, countries: string[]}[]} */
	const nodes = [];
	for (let col = 0; col < cols; col++) {
		for (const { key } of STATUSES) {
			const names = countries.filter((c) => c.statuses[col] === key).map((c) => c.country);
			if (names.length) nodes.push({ col, status: key, countries: names });
		}
	}

	/** @type {{col: number, from: string, to: string, countries: string[]}[]} */
	const links = [];
	for (let col = 0; col < cols - 1; col++) {
		for (const a of STATUSES) {
			for (const b of STATUSES) {
				const names = countries
					.filter((c) => c.statuses[col] === a.key && c.statuses[col + 1] === b.key)
					.map((c) => c.country);
				if (names.length) links.push({ col, from: a.key, to: b.key, countries: names });
			}
		}
	}
	return { nodes, links, total: countries.length };
}

/** Continent of each country in the data, for grouping names in tooltips */
const CONTINENTS = {
	Africa: [
		'Algeria',
		'Angola',
		'Benin',
		'Botswana',
		'Burkina Faso',
		'Burundi',
		'Cameroon',
		'Central African Republic',
		'Chad',
		'Congo',
		"Côte d'Ivoire",
		'DR Congo',
		'Djibouti',
		'Egypt',
		'Eritrea',
		'Ethiopia',
		'Gambia',
		'Ghana',
		'Guinea',
		'Guinea-Bissau',
		'Kenya',
		'Libya',
		'Malawi',
		'Mali',
		'Mauritania',
		'Morocco',
		'Mozambique',
		'Namibia',
		'Niger',
		'Nigeria',
		'Senegal',
		'Sierra Leone',
		'Somalia',
		'South Sudan',
		'Sudan',
		'Tanzania',
		'Togo',
		'Tunisia',
		'Uganda',
		'Zambia',
		'Zimbabwe'
	],
	Asia: [
		'Afghanistan',
		'Cambodia',
		'China',
		'India',
		'Iran',
		'Iraq',
		'Laos',
		'Myanmar',
		'Nepal',
		'Oman',
		'Pakistan',
		'Saudi Arabia',
		'Timor-Leste',
		'Viet Nam',
		'Yemen'
	],
	'North America': ['El Salvador', 'Guatemala', 'Mexico'],
	Oceania: [
		'Australia',
		'Fiji',
		'Kiribati',
		'Micronesia',
		'Nauru',
		'Papua New Guinea',
		'Solomon Islands',
		'Vanuatu'
	],
	'South America': ['Bolivia', 'Brazil', 'Colombia', 'Ecuador', 'Peru', 'Venezuela']
};
const CONTINENT_OF = Object.fromEntries(
	Object.entries(CONTINENTS).flatMap(([c, names]) => names.map((n) => [n, c]))
);

/**
 * Countries grouped by continent, continents and names in alphabetical order.
 * @param {string[]} countries
 * @returns {[string, string[]][]}
 */
export function byContinent(countries) {
	const groups = {};
	for (const name of countries) (groups[CONTINENT_OF[name] ?? 'Other'] ??= []).push(name);
	return Object.entries(groups)
		.sort(([a], [b]) => a.localeCompare(b))
		.map(([c, names]) => [c, names.sort((a, b) => a.localeCompare(b))]);
}
