// Dec 21 · Tuberculosis deaths are falling: WHO estimates for the world, by World Bank income
// group (via Our World in Data), and the deaths that treatment averted (WHO Global TB Report 2026).
import { csvParse } from 'd3-dsv';

export const FILE = 'data/21/tuberculosis-deaths-who.csv';

/** income groups, poorest first: bottom to top of the stack */
export const GROUPS = [
	{ key: 'Low-income countries', name: 'Low income', color: 'var(--color-caramel)' },
	{ key: 'Lower-middle-income countries', name: 'Lower-middle income', color: 'var(--color-teal)' },
	{
		key: 'Upper-middle-income countries',
		name: 'Upper-middle income',
		color: 'var(--color-yellow)'
	},
	{ key: 'High-income countries', name: 'High income', color: 'var(--color-pistachio)' }
];

/** deaths averted by TB treatment, 2000–2025 (WHO Global TB Report 2026, information sheet) */
export const AVERTED = 86e6;
/** End TB Strategy: deaths down 35% from 2015 by 2020 (first milestone) */
export const BASE_YEAR = 2015;
export const MILESTONE = 0.35;

/** @typedef {{year: number, world: number, values: Record<string, number>}} Year */

/** @returns {Year[]} */
export function parse(/** @type {string} */ text) {
	const rows = csvParse(text.replace(/^\uFEFF/, ''));
	const col = rows.columns[3];
	/** @type {Map<number, Year>} */
	const by = new Map();
	for (const r of rows) {
		const year = +(r.Year ?? 0);
		const v = +(r[col] ?? 0);
		if (!year) continue;
		if (r.Entity !== 'World' && !GROUPS.some((g) => g.key === r.Entity)) continue;
		const y = by.get(year) ?? { year, world: 0, values: {} };
		if (r.Entity === 'World') y.world = v;
		else y.values[/** @type {string} */ (r.Entity)] = v;
		by.set(year, y);
	}
	return [...by.values()].sort((a, b) => a.year - b.year);
}

export const fmt = (/** @type {number} */ v, d = 0) =>
	v
		.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })
		.replace('-', '−');
/** a count of people, in words */
export const people = (/** @type {number} */ v) =>
	v >= 1e6 ? `${fmt(v / 1e6, v >= 1e7 ? 0 : 2)} million` : fmt(Math.round(v / 1e3) * 1e3);
/** a signed percentage */
export const pct = (/** @type {number} */ v) => `${v > 0 ? '+' : ''}${fmt(v)}%`;
