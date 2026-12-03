// Dec 5 · Electric car sales, by country and year: a matrix, countries down (grouped by
// continent), years across, each cell coloured by that year's sales.
// Data: static/data/5/ev-sales.csv, made from the IEA Global EV Data Explorer export by
// scripts/build-day5.mjs (electric cars: battery electric and plug-in hybrid).
//
// Choices made here:
// - Two measures, toggled: cars sold (a log scale: from a handful to 13 million) and the
//   share of new cars that are electric (0–100%, Our World in Data from the IEA:
//   static/data/5/electric-car-sales-share.csv).
// - A blank cell in the export is "no data", not zero: it's drawn as an empty outline.
// - Continents follow Our World in Data, as on Dec 4: Turkey, Israel, Jordan and the UAE
//   with Asia, Russia with Europe. Continents are ordered by their 2025 sales, countries
//   within them alphabetically (the page's sort and filters can list them otherwise).
import { csvParse } from 'd3-dsv';
import { scaleSequential, scaleSequentialLog } from 'd3-scale';
import { interpolateLab, piecewise } from 'd3-interpolate';

export const FIRST_YEAR = 2010;
export const LAST_YEAR = 2025;
export const YEARS = Array.from({ length: LAST_YEAR - FIRST_YEAR + 1 }, (_, i) => FIRST_YEAR + i);

const CONTINENT = {
	Africa: ['Seychelles', 'South Africa'],
	Asia: [
		'Cambodia',
		'China',
		'India',
		'Indonesia',
		'Israel',
		'Japan',
		'Jordan',
		'Korea',
		'Lao PDR',
		'Malaysia',
		'Nepal',
		'Philippines',
		'Singapore',
		'Thailand',
		'Turkiye',
		'United Arab Emirates',
		'Uzbekistan',
		'Viet Nam'
	],
	Europe: [
		'Austria',
		'Belgium',
		'Bulgaria',
		'Croatia',
		'Cyprus',
		'Czech Republic',
		'Denmark',
		'Estonia',
		'Finland',
		'France',
		'Germany',
		'Greece',
		'Hungary',
		'Iceland',
		'Ireland',
		'Italy',
		'Latvia',
		'Lithuania',
		'Luxembourg',
		'Netherlands',
		'Norway',
		'Poland',
		'Portugal',
		'Romania',
		'Russia',
		'Slovakia',
		'Slovenia',
		'Spain',
		'Sweden',
		'Switzerland',
		'United Kingdom'
	],
	'North America': ['Canada', 'Costa Rica', 'Mexico', 'USA'],
	'South America': ['Brazil', 'Chile', 'Colombia', 'Uruguay'],
	Oceania: ['Australia', 'New Zealand']
};
/** The continents, for the filter */
export const CONTINENTS = Object.keys(CONTINENT);
const CONTINENT_OF = Object.fromEntries(
	Object.entries(CONTINENT).flatMap(([name, list]) => list.map((c) => [c, name]))
);

/** IEA names, as shown */
const NAME = {
	Korea: 'South Korea',
	'Lao PDR': 'Laos',
	Turkiye: 'Türkiye',
	USA: 'United States',
	'Viet Nam': 'Vietnam',
	'United Arab Emirates': 'UAE',
	'Czech Republic': 'Czechia'
};

/** Our World in Data's names (the share file), as the IEA spells them (the sales file) */
const OWID_KEY = {
	Czechia: 'Czech Republic',
	Laos: 'Lao PDR',
	'South Korea': 'Korea',
	Turkey: 'Turkiye',
	'United States': 'USA',
	Vietnam: 'Viet Nam'
};

/**
 * @typedef {{
 *   key: string, name: string, continent: string,
 *   sales: (number | null)[], share: (number | null)[], latest: number
 * }} Row
 * sales: cars sold, share: % of new cars that are electric; one value per year in YEARS,
 * null where there's no data
 */

/** @typedef {'sales' | 'share'} Metric */

/**
 * @param {string} key
 * @param {Record<number, number>} sales
 * @param {Record<number, number>} [share]
 * @returns {Row}
 */
function row(key, sales, share = {}) {
	const s = YEARS.map((y) => sales[y] ?? null);
	return {
		key,
		name: NAME[key] ?? key,
		continent: CONTINENT_OF[key] ?? 'World',
		sales: s,
		share: YEARS.map((y) => share[y] ?? null),
		latest: s.findLast((v) => v !== null) ?? 0
	};
}

/**
 * @param {string} csv ev-sales.csv
 * @param {string} shareCsv electric-car-sales-share.csv
 * @returns {{world: Row, groups: {name: string, total: number, rows: Row[]}[], max: number}}
 */
export function parse(csv, shareCsv) {
	/** @type {Record<string, Record<number, number>>} */
	const by = {};
	for (const r of csvParse(csv)) (by[r.Country] ??= {})[+r.Year] = +r.Sales;
	/** @type {Record<string, Record<number, number>>} */
	const shareBy = {};
	for (const r of csvParse(shareCsv)) {
		const v = r['Share of new cars that are electric'];
		if (v === '') continue;
		(shareBy[OWID_KEY[r.Entity] ?? r.Entity] ??= {})[+r.Year] = +v;
	}

	const world = row('World', by.World, shareBy.World);
	const rows = Object.keys(by)
		.filter((k) => k !== 'World')
		.map((k) => row(k, by[k], shareBy[k]));
	const missing = rows.filter((r) => r.continent === 'World').map((r) => r.key);
	if (missing.length) console.warn('Day 5: no continent for', missing);
	// (Uruguay has no share of new cars in Our World in Data's file: its row is left empty)

	const groups = Object.keys(CONTINENT)
		.map((name) => {
			const list = rows
				.filter((r) => r.continent === name)
				.sort((a, b) => a.name.localeCompare(b.name));
			const total = list.reduce((s, r) => s + (r.sales.at(-1) ?? 0), 0);
			return { name, total, rows: list };
		})
		.filter((g) => g.rows.length)
		.sort((a, b) => b.total - a.total);

	const max = Math.max(...world.sales.map((v) => v ?? 0));
	return { world, groups, max };
}

/** The ramp, dark to light: a dim green barely off the night sky for a few cars, through
 * the theme's pistachio, to a pale cream for the most (the world's 21.2 million in 2025;
 * --color-cream in app.css, for the headline's pill: keep the two the same) */
const RAMP = ['#2f5446', '#587856', '#8fa064', '#cacf85', '#f1f3cf'];
const ramp = piecewise(interpolateLab, RAMP);

/** Cars sold: a log scale, pistachio around a million (sales run from a handful of cars to
 * 13 million; on a linear scale every country but China would be the same dark shade) */
export const salesColor = (/** @type {number} */ max) =>
	scaleSequentialLog(ramp).domain([1, max]).clamp(true);
/** Share of new cars: a plain 0–100% scale */
export const shareColor = scaleSequential(ramp).domain([0, 100]).clamp(true);

/** The legend's ticks */
export const SALES_TICKS = [10, 100, 1e3, 1e4, 1e5, 1e6, 1e7];
export const SHARE_TICKS = [0, 25, 50, 75, 100];

/** A year counts as a drop when the value fell by more than 1% on the year before (smaller
 * dips are rounding in the source) */
export const fell = (/** @type {(number | null)[]} */ values, /** @type {number} */ i) => {
	const v = values[i];
	const prev = i > 0 ? values[i - 1] : null;
	return v !== null && prev !== null && prev > 0 && v < prev * 0.99;
};

const nf = new Intl.NumberFormat('en-US');
/** 13 300 000 → "13.3M", 450 000 → "450k", 2 970 → "3k", 49 → "49" */
export function short(/** @type {number} */ v) {
	if (v >= 1e6) return `${(v / 1e6).toFixed(v >= 1e7 ? 1 : 2).replace(/\.?0+$/, '')}M`;
	if (v >= 1e3) return `${(v / 1e3).toFixed(v >= 1e4 ? 0 : 1).replace(/\.0$/, '')}k`;
	return String(v);
}
/** 53 → "53%", 2.9 → "2.9%", 0.059 → "0.06%" */
export function percent(/** @type {number} */ v) {
	if (v >= 10 || v === 0) return `${Math.round(v)}%`;
	if (v >= 1) return `${v.toFixed(1).replace(/\.0$/, '')}%`;
	return `${Number(v.toPrecision(1))}%`;
}
/** @param {number} v */
export const full = (v) => nf.format(v);
