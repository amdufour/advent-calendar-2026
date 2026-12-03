// Dec 4 · Marine protected areas: one small multiple per country with waters of its own.
// Data: static/data/4/marine-protected-areas.csv (Our World in Data, from the World Bank /
// UNEP-WCMC: % of a country's waters in marine protected areas, 2013–2025),
// static/data/4/waters-area.csv (marine area, km²) and static/data/4/shapes.json
// (silhouettes), both made by scripts/build-day4.mjs.
//
// Choices made here:
// - Regions, income groups and the world are left out; the world's share goes in the intro.
// - Countries are split into four groups by the size of their waters. Within a group, circle
//   area is proportional to the waters' area; across groups it isn't (Russia's waters are
//   600,000 times Bosnia and Herzegovina's: on one scale most circles would be specks).
// - "Change" compares the latest year with the first year a country has data (2013 for most).
import { csvParse } from 'd3-dsv';

/** Groups, largest waters first; `max` is the area a full-size circle stands for (null:
 * the group's largest country), `keys` the areas drawn in the circle-size legend, `ring` the
 * area between two wavy rings in the circles (1 million km², a tenth of it a group down) */
export const GROUPS = [
	{
		key: 'xl',
		label: 'Over 1 million km² of waters',
		min: 1e6,
		max: null,
		keys: [8e6, 4e6, 1e6],
		ring: 1e6
	},
	{
		key: 'l',
		label: '100,000 to 1 million km²',
		min: 1e5,
		max: 1e6,
		keys: [1e6, 5e5, 1e5],
		ring: 1e5
	},
	{
		key: 'm',
		label: '10,000 to 100,000 km²',
		min: 1e4,
		max: 1e5,
		keys: [1e5, 5e4, 1e4],
		ring: 1e4
	},
	{ key: 's', label: 'Under 10,000 km²', min: 0, max: 1e4, keys: [1e4, 5e3, 1e3], ring: 1e3 }
];

/** Changes smaller than this (percentage points) count as stable */
export const STABLE = 0.5;
/** The 30x30 target: 30% of the ocean protected by 2030 (Kunming-Montreal framework) */
export const TARGET = 30;

/** Continents, for the filter (territories go with their own region: Greenland and the
 * Caribbean with North America, Pacific islands with Oceania; Russia with Europe, Turkey,
 * the Caucasus and Kazakhstan with Asia, as Our World in Data does) */
export const CONTINENTS = {
	Africa:
		'DZA AGO BEN CMR CPV COM COG CIV COD DJI EGY GNQ ERI GAB GMB GHA GIN GNB KEN LBR LBY MDG MRT MUS MAR MOZ NAM NGA STP SEN SYC SLE SOM ZAF SDN TZA TGO TUN',
	Asia: 'AZE BHR BGD BRN KHM CHN GEO HKG IND IDN IRN IRQ ISR JPN JOR KAZ KWT LBN MYS MDV MMR PRK OMN PAK PSE PHL QAT SAU SGP KOR LKA SYR THA TLS TUR TKM ARE VNM YEM',
	Europe:
		'ALB BEL BIH BGR HRV CYP DNK EST FRO FIN FRA DEU GIB GRC ISL IRL IMN ITA LVA LTU MLT MCO MNE NLD NOR POL PRT ROU RUS SVN ESP SWE UKR GBR',
	'North America':
		'ATG ABW BHS BRB BLZ BMU VGB CAN CYM CRI CUB CUW DMA DOM SLV GRL GRD GTM HTI HND JAM MEX NIC PAN PRI KNA LCA MAF VCT SXM TTO TCA USA VIR',
	Oceania: 'ASM AUS FJI PYF GUM KIR MHL FSM NRU NCL NZL MNP PLW PNG WSM SLB TON TUV VUT',
	'South America': 'ARG BRA CHL COL ECU GUY PER SUR URY VEN'
};
const CONTINENT_OF = Object.fromEntries(
	Object.entries(CONTINENTS).flatMap(([name, codes]) => codes.split(' ').map((c) => [c, name]))
);

/** Data names shortened for labels */
const SHORT = {
	'Democratic Republic of Congo': 'DR Congo',
	'Micronesia (country)': 'Micronesia',
	'Saint Martin (French part)': 'Saint Martin',
	'Sint Maarten (Dutch part)': 'Sint Maarten',
	'Saint Vincent and the Grenadines': 'St Vincent & Grenadines',
	'United States Virgin Islands': 'US Virgin Islands',
	'Bosnia and Herzegovina': 'Bosnia & Herzegovina',
	'Sao Tome and Principe': 'São Tomé & Príncipe',
	'Turks and Caicos Islands': 'Turks & Caicos',
	'Northern Mariana Islands': 'N. Mariana Islands',
	'British Virgin Islands': 'British Virgin Is.',
	'Saint Kitts and Nevis': 'St Kitts & Nevis',
	'Antigua and Barbuda': 'Antigua & Barbuda',
	'Trinidad and Tobago': 'Trinidad & Tobago',
	"Cote d'Ivoire": "Côte d'Ivoire",
	Curacao: 'Curaçao'
};

/**
 * @typedef {{
 *   code: string, name: string, area: number,
 *   series: [number, number][], first: [number, number], last: [number, number],
 *   change: number, trend: 'up' | 'down' | 'stable', continent: string
 * }} Country
 */

/**
 * @param {string} protectedCsv marine-protected-areas.csv
 * @param {string} areaCsv waters-area.csv
 * @returns {{countries: Country[], world: Country}}
 */
export function parse(protectedCsv, areaCsv) {
	const area = Object.fromEntries(
		csvParse(areaCsv).map((r) => [r.Code, Number(r['Marine area (km2)'])])
	);
	/** @type {Record<string, {name: string, series: [number, number][]}>} */
	const by = {};
	for (const r of csvParse(protectedCsv)) {
		const v = r['Marine protected areas (% of territorial waters)'];
		if (v === '') continue;
		(by[r.Code] ??= { name: r.Entity, series: [] }).series.push([+r.Year, +v]);
	}
	const world = by.OWID_WRL.series.sort((a, b) => a[0] - b[0]);
	/** @type {Country[]} */
	const countries = [];
	for (const [code, { name, series }] of Object.entries(by)) {
		if (/^(OWID|WB)_/.test(code) || !(area[code] > 0)) continue; // only countries with waters
		series.sort((a, b) => a[0] - b[0]);
		const first = series[0];
		const last = series.at(-1);
		const change = last[1] - first[1];
		countries.push({
			code,
			name: SHORT[name] ?? name,
			area: area[code],
			series,
			first,
			last,
			change,
			trend: Math.abs(change) < STABLE ? 'stable' : change > 0 ? 'up' : 'down',
			continent: CONTINENT_OF[code] ?? 'Other'
		});
	}
	// the world, as a country of its own: the reference glyph above the grid
	const wFirst = world[0];
	const wLast = world.at(-1);
	const wChange = wLast[1] - wFirst[1];
	/** @type {Country} */
	const worldCountry = {
		code: 'WLD',
		name: 'World',
		area: countries.reduce((sum, c) => sum + c.area, 0),
		series: world,
		first: wFirst,
		last: wLast,
		change: wChange,
		trend: Math.abs(wChange) < STABLE ? 'stable' : wChange > 0 ? 'up' : 'down',
		continent: 'World'
	};
	return { countries, world: worldCountry };
}

/**
 * Countries in their size group, largest waters first.
 * @param {Country[]} countries
 */
export function grouped(countries) {
	const sorted = [...countries].sort((a, b) => b.area - a.area);
	return GROUPS.map((g) => {
		const items = sorted.filter((c) => c.area >= g.min && (g.max === null || c.area < g.max));
		return { ...g, max: g.max ?? items[0]?.area ?? 1, items };
	}).filter((g) => g.items.length);
}

const nf = new Intl.NumberFormat('en-US');
/** @param {number} km2 */
export const formatArea = (km2) =>
	km2 >= 1e6
		? `${(km2 / 1e6).toFixed(1).replace(/\.0$/, '')} million km²`
		: `${nf.format(Math.round(km2))} km²`;

/** @param {number} v */
export const pct = (v) => `${v >= 10 || v === 0 ? Math.round(v) : v.toFixed(1)}%`;
