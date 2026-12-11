// Dec 16 · China's CO2 emissions plateau. Two files:
// - CO2: China's fossil and cement CO2, a rolling 12-month total, month by month from 2016 to
//   September 2026, read off Carbon Brief's chart of CREA's analysis.
// - Power: Ember's yearly electricity data for China, 2014 to 2025: demand and generation by
//   source, in TWh.
import { csvParse } from 'd3-dsv';

export const FILES = {
	co2: 'data/16/China CO2 Plateau and Clean Power - CO2 monthly.csv',
	power: 'data/16/China CO2 Plateau and Clean Power - Power yearly (Ember).csv'
};

export const COVID = [2020, 2023]; // shaded on Carbon Brief's chart: 2020 to the end of 2022

const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
export const MONTH_NAMES = [
	'January',
	'February',
	'March',
	'April',
	'May',
	'June',
	'July',
	'August',
	'September',
	'October',
	'November',
	'December'
];

/**
 * @typedef {{date: number, year: number, month: number, mt: number, vsPeak: number,
 *   vsYear: number | null}} Month  date: a decimal year (the month's middle); mt: the CO2
 *   emitted in the 12 months to it, Mt; vsPeak, vsYear: changes, %
 */

/** @param {string} csv @returns {Month[]} */
export function parseCO2(csv) {
	return csvParse(csv.replace(/^\uFEFF/, '')).map((r) => {
		const [m, y] = r.Month.split(' ');
		const month = MONTHS.indexOf(m);
		const pct = (/** @type {string} */ v) => (v ? parseFloat(v) : null);
		return {
			date: +y + (month + 0.5) / 12,
			year: +y,
			month,
			mt: +r['CO2, rolling 12-month total (Mt)'],
			vsPeak: pct(r['Change vs 2024 peak']) ?? 0,
			vsYear: pct(r['Change vs 12 months earlier'])
		};
	});
}

/** the sources in Ember's yearly figures, for the data table: fossil first, then clean */
export const SOURCES = [
	{ key: 'coal', name: 'Coal', color: '#75726d', clean: false },
	{ key: 'gas', name: 'Gas and other fossil', color: '#d8d5cf', clean: false },
	{ key: 'nuclear', name: 'Nuclear', color: null, clean: true },
	{ key: 'bio', name: 'Bioenergy and other', color: '#5b8f5f', clean: true },
	{ key: 'hydro', name: 'Hydro', color: '#7fb06a', clean: true },
	{ key: 'solar', name: 'Solar', color: '#b4d47a', clean: true },
	{ key: 'wind', name: 'Wind', color: '#dcebaa', clean: true }
];
/** the year-on-year growth, split: what met each year's new demand (Dec 9's greens, coal's grey) */
export const GROWTH = [
	{ key: 'solar', name: 'Solar', color: '#b4d47a' },
	{ key: 'wind', name: 'Wind', color: '#dcebaa' },
	{ key: 'otherClean', name: 'Other clean', color: '#5b8f5f' },
	{ key: 'fossil', name: 'Fossil', color: '#75726d' }
];

/**
 * @typedef {{year: number, demand: number, generation: number, clean: number, fossil: number,
 *   co2: number, demandGrowth: number | null, cleanGrowth: number | null,
 *   windSolarGrowth: number | null,
 *   fossilChange: number | null, twh: Record<string, number>}} Year  TWh; co2: the power
 *   sector's, Mt CO2e
 */

/** @param {string} csv @returns {Year[]} */
export function parsePower(csv) {
	return csvParse(csv.replace(/^\uFEFF/, '')).map((r) => {
		const n = (/** @type {string} */ k) => +r[k];
		const opt = (/** @type {string} */ k) => (r[k] ? +r[k] : null);
		const clean = n('Clean generation (TWh)');
		const fossil = n('Fossil generation (TWh)');
		const solar = n('Solar (TWh)');
		const wind = n('Wind (TWh)');
		const hydro = n('Hydro (TWh)');
		const coal = n('Coal generation (TWh)');
		const nuclear = n('Nuclear (TWh)');
		return {
			year: n('Year'),
			demand: n('Demand (TWh)'),
			generation: clean + fossil,
			clean,
			fossil,

			co2: n('Power-sector CO2 (MtCO2e)'),
			demandGrowth: opt('Demand growth (TWh)'),
			cleanGrowth: opt('Clean growth (TWh)'),
			windSolarGrowth: opt('Wind + solar growth (TWh)'),
			fossilChange: opt('Fossil generation change (TWh)'),
			// bioenergy and the other renewables: the clean total less sun, wind, water and nuclear
			twh: {
				coal,
				gas: fossil - coal,
				nuclear,
				bio: clean - solar - wind - hydro - nuclear,
				hydro,
				solar,
				wind
			}
		};
	});
}

const nf = new Intl.NumberFormat('en-US');
/** @param {number} v @param {number} [d] */
export const fmt = (v, d = 0) => nf.format(Math.round(v * 10 ** d) / 10 ** d).replace(/^-/, '−');
