// Dec 20 · The ten countries that made the most electricity from fossil fuels in 2000, then and in
// 2025 (Ember, yearly electricity data).
import { csvParse } from 'd3-dsv';

export const FILE = 'data/20/Top Fossil Power Generators 2000 vs 2025 (Ember) - 2000 vs 2025.csv';
export const GEN_FILE =
	'data/20/Top Fossil Power Generators 2000 vs 2025 (Ember) - Generation (TWh).csv';
export const YEARS = /** @type {const} */ ([2000, 2025]);

/**
 * The three groups, in this order inside each country. Colours as on Dec 9 and 16: fossil fuels
 * grey (coal's), renewables green (solar's), nuclear a hatch (it's neither).
 */
export const GROUPS = [
	{ key: 'fossil', name: 'Fossil', color: '#75726d' },
	{ key: 'nuclear', name: 'Nuclear', color: null },
	{ key: 'renewables', name: 'Renewables', color: '#b4d47a' }
];
/** the sources inside each group, in Dec 9's shades: renewables greens, fossil fuels greys */
export const SOURCES = [
	{ key: 'Coal', group: 'fossil', color: '#75726d' },
	{ key: 'Gas', group: 'fossil', color: '#d8d5cf' },
	{ key: 'Other fossil', group: 'fossil', color: '#a5a29c' },
	{ key: 'Nuclear', group: 'nuclear', color: null },
	{ key: 'Hydro', group: 'renewables', color: '#7fb06a' },
	{ key: 'Wind', group: 'renewables', color: '#dcebaa' },
	{ key: 'Solar', group: 'renewables', color: '#b4d47a' },
	{ key: 'Bioenergy', group: 'renewables', color: '#5b8f5f' },
	{ key: 'Other renewables', group: 'renewables', color: '#3f6e52' }
];
export const HATCH = 'day20-hatch';
/** a group's or a source's fill */
export const fillOf = (/** @type {string} */ key) =>
	(GROUPS.find((g) => g.key === key) ?? SOURCES.find((g) => g.key === key))?.color ??
	`url(#${HATCH})`;

/** short names, for cells too small for the full one */
export const SHORT = /** @type {Record<string, string>} */ ({
	'United States': 'US',
	China: 'CN',
	Japan: 'JP',
	Russia: 'RU',
	India: 'IN',
	Germany: 'DE',
	'United Kingdom': 'UK',
	Italy: 'IT',
	Australia: 'AU',
	'South Africa': 'ZA'
});

/**
 * @typedef {{demand: number, fossil: number, nuclear: number, renewables: number, fossilTwh: number}} Mix
 *   demand: TWh; the three shares: % of generation
 * @typedef {{name: string, y2000: Mix, y2025: Mix}} Country
 */

const num = (/** @type {string | undefined} */ s) => +(s ?? '').replace(/,/g, '');

/** @returns {{countries: Country[], world: Country | null}} */
export function parse(/** @type {string} */ text) {
	/** @type {Country[]} */
	const all = csvParse(text.replace(/^\uFEFF/, ''))
		.filter((r) => r.Country && r['Electricity demand 2000 (TWh)'])
		.map((r) => {
			/** @param {number} y @returns {Mix} */
			const mix = (y) => ({
				demand: num(r[`Electricity demand ${y} (TWh)`]),
				fossil: num(r[`Fossil ${y} (%)`]),
				nuclear: num(r[`Nuclear ${y} (%)`]),
				renewables: num(r[`Renewables ${y} (%)`]),
				fossilTwh: num(r[`Fossil TWh ${y}`])
			});
			return { name: r.Country, y2000: mix(2000), y2025: mix(2025) };
		});
	return {
		countries: all.filter((c) => c.name !== 'World'),
		world: all.find((c) => c.name === 'World') ?? null
	};
}

export const mixOf = (/** @type {Country} */ c, /** @type {number} */ year) =>
	year === 2000 ? c.y2000 : c.y2025;

export const fmt = (/** @type {number} */ v, d = 0) =>
	v
		.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })
		.replace('-', '−');

/**
 * each country's generation by source, TWh, in the years shown
 * @returns {Map<string, Record<number, Record<string, number>>>}
 */
export function parseGen(/** @type {string} */ text) {
	/** @type {Map<string, Record<number, Record<string, number>>>} */
	const out = new Map();
	for (const r of csvParse(text.replace(/^\uFEFF/, ''))) {
		const year = +r.Year;
		if (!(/** @type {readonly number[]} */ (YEARS).includes(year))) continue;
		const by = out.get(r.Country) ?? {};
		by[year] = Object.fromEntries(SOURCES.map((src) => [src.key, num(r[`${src.key} (TWh)`])]));
		out.set(r.Country, by);
	}
	return out;
}
