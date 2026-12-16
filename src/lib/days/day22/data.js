// Dec 22 · A record year for battery storage: capacity added each year by region (IEA).
import { csvParse } from 'd3-dsv';

export const FILE = 'data/22/Battery Storage Additions by Region (IEA 2026) - By region.csv';

/** regions, biggest first; each keeps its colour everywhere */
export const REGIONS = [
	{ key: 'China', short: 'China', color: 'var(--color-teal)' },
	{ key: 'United States', short: 'US', color: 'var(--color-yellow)' },
	{ key: 'Europe', short: 'Europe', color: 'var(--color-grapefruit)' },
	{ key: 'Rest of world', short: 'Rest', color: 'var(--color-cream)' }
];

/**
 * @typedef {{region: string, year: number, utility: number, btm: number, total: number,
 *   change: number | null}} Row
 *   GW added that year: utility-scale (on the grid), behind-the-meter (homes and businesses);
 *   change = % vs the year before
 */

/** @returns {Row[]} */
export function parse(/** @type {string} */ text) {
	return csvParse(text.replace(/^\uFEFF/, ''))
		.filter((r) => /^\d{4}$/.test(r.Year ?? ''))
		.map((r) => {
			const c = (r['Total change vs previous year'] ?? '').replace('%', '').trim();
			return {
				region: r.Region,
				year: +r.Year,
				utility: +r['Utility-scale (GW)'],
				btm: +r['Behind-the-meter (GW)'],
				total: +r['Total (GW)'],
				change: c === '' ? null : +c
			};
		});
}

export const fmt = (/** @type {number} */ v, d = 0) =>
	v
		.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })
		.replace('-', '−');
/** GW, one decimal */
export const gw = (/** @type {number} */ v) => fmt(v, 1);
/** a signed percentage */
export const pct = (/** @type {number} */ v) => `${v > 0 ? '+' : ''}${fmt(v)}%`;
